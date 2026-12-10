extends Control

const CUTSCENE_SCENE := "res://scenes/intro_cutscene.tscn"
const BG_TEXTURE_PATH := "res://Assets/Backgrounds/General/stage1.png"
const LOGO_TEXTURE_PATH := "res://Assets/UI/Title/omega_squad_logo.png"
const MENU_MOVE_SFX := preload("res://Assets/Audio/SFX/menu_move_16bit.wav")
const MENU_ADJUST_SFX := preload("res://Assets/Audio/SFX/menu_adjust_16bit.wav")
const TITLE_BGM := preload("res://Assets/Audio/Music/title_bgm_16bit.wav")
const BG_SCROLL_SPEED_X := -8.0
const SEGMENT_WIDTH := 960.0
const SEGMENT_OVERLAP := 1.0

const HOLD_INITIAL_DELAY := 0.30
const HOLD_REPEAT_INTERVAL := 0.085

const MODAL_POS := Vector2(250.0, 304.0)
const MODAL_SIZE := Vector2(460.0, 290.0)
const LOGO_TOP_POS := Vector2(480.0, 140.0)
const LOGO_TOP_SCALE := 0.41

var bg_segments: Array[Sprite2D] = []
var bg_stars: Array[Dictionary] = []

var logo_sprite: Sprite2D
var flash_overlay: ColorRect
var modal_panel: Panel
var hint_label: Label

var main_menu_container: Control
var main_menu_labels: Array[Label] = []

var options_container: Control
var options_title_label: Label
var option_name_labels: Array[Label] = []
var music_bars: Array[ColorRect] = []
var sfx_bars: Array[ColorRect] = []
var music_val_label: Label
var sfx_val_label: Label
var lang_val_label: Label
var confirm_label: Label

var bgm_player: AudioStreamPlayer
var orb_cursor: Node2D
var orb_outer: Polygon2D
var orb_mid: Polygon2D
var orb_core: Polygon2D
var orb_satellite: Polygon2D
var orb_target_pos := Vector2(392.0, 375.0)

var in_options := false
var main_index := 0
var options_index := 0

var backup_music := 10
var backup_sfx := 10
var backup_language := "pt"

var _anim_time := 0.0
var _intro_active := true
var _intro_tween: Tween
var _v_hold_dir := 0
var _v_hold_timer := 0.0
var _v_repeating := false

var _h_hold_dir := 0
var _h_hold_timer := 0.0
var _h_repeating := false
var _transitioning := false

func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	SelectionState.apply_audio_settings()
	bgm_player = AudioStreamPlayer.new()
	bgm_player.stream = TITLE_BGM
	bgm_player.bus = &"Music"
	bgm_player.volume_db = -5.0
	add_child(bgm_player)
	bgm_player.finished.connect(func() -> void:
		if is_inside_tree() and not _transitioning:
			bgm_player.play()
	)
	bgm_player.play()
	_build_background()
	_build_logo_and_flash()
	_build_ui()
	_build_orb_cursor()
	_refresh_texts()
	_refresh_selection_visuals(true)
	_play_intro_sequence()

func _process(delta: float) -> void:
	_anim_time += delta
	_update_background(delta)
	_update_orb_cursor(delta)
	if _transitioning or _intro_active:
		return
	_handle_navigation(delta)

func _input(event: InputEvent) -> void:
	if _transitioning:
		return

	if _intro_active:
		var skip_intro := false
		if event.is_action_pressed("p1_fire") or event.is_action_pressed("p1_pause") or event.is_action_pressed("p2_pause"):
			skip_intro = true
		elif event is InputEventKey and event.pressed and not event.echo and event.keycode in [KEY_ENTER, KEY_KP_ENTER, KEY_SPACE, KEY_ESCAPE]:
			skip_intro = true
		if skip_intro:
			_accept_input()
			_finish_intro_immediately()
		return

	if in_options:
		if event.is_action_pressed("p1_pause") or event.is_action_pressed("p2_pause"):
			_accept_input()
			_save_and_close_options()
			return
		if event.is_action_pressed("p1_special") or event.is_action_pressed("p2_special") or (event is InputEventKey and event.pressed and not event.echo and event.keycode == KEY_ESCAPE):
			_accept_input()
			_cancel_and_close_options()
			return
		if event.is_action_pressed("p1_fire") or (event is InputEventKey and event.pressed and not event.echo and event.keycode in [KEY_ENTER, KEY_KP_ENTER, KEY_SPACE]):
			_accept_input()
			_save_and_close_options()
			return
	else:
		if event.is_action_pressed("p1_fire") or event.is_action_pressed("p1_pause") or event.is_action_pressed("p2_pause") or (event is InputEventKey and event.pressed and not event.echo and event.keycode in [KEY_ENTER, KEY_KP_ENTER, KEY_SPACE]):
			_accept_input()
			_activate_main_menu()
			return

func _accept_input() -> void:
	var vp := get_viewport()
	if is_instance_valid(vp):
		vp.set_input_as_handled()

func _build_background() -> void:
	var tex := load(BG_TEXTURE_PATH) as Texture2D
	var step := SEGMENT_WIDTH - SEGMENT_OVERLAP
	for i in range(2):
		var seg := Sprite2D.new()
		seg.texture = tex
		seg.centered = false
		seg.scale = Vector2(1.0, 0.5)
		seg.position = Vector2(float(i) * step, 0.0)
		seg.z_index = -30
		add_child(seg)
		bg_segments.append(seg)

	var star_layer := Node2D.new()
	star_layer.z_index = -20
	add_child(star_layer)
	for i in range(36):
		var star := Polygon2D.new()
		var sz := randf_range(1.2, 2.6)
		star.polygon = PackedVector2Array([
			Vector2(0, -sz), Vector2(sz * 0.4, -sz * 0.4),
			Vector2(sz, 0), Vector2(sz * 0.4, sz * 0.4),
			Vector2(0, sz), Vector2(-sz * 0.4, sz * 0.4),
			Vector2(-sz, 0), Vector2(-sz * 0.4, -sz * 0.4)
		])
		star.position = Vector2(randf_range(0.0, 960.0), randf_range(20.0, 700.0))
		star.color = Color(0.75, 0.92, 1.0, 0.8)
		star_layer.add_child(star)
		bg_stars.append({
			"node": star,
			"phase": randf_range(0.0, TAU),
			"speed": randf_range(1.8, 4.2)
		})

func _update_background(delta: float) -> void:
	var step := SEGMENT_WIDTH - SEGMENT_OVERLAP
	for seg in bg_segments:
		seg.position.x += BG_SCROLL_SPEED_X * delta
	var max_x := bg_segments[0].position.x
	for seg in bg_segments:
		max_x = maxf(max_x, seg.position.x)
	for seg in bg_segments:
		if seg.position.x <= -step:
			seg.position.x = max_x + step
			max_x = seg.position.x

	for s in bg_stars:
		var node: Polygon2D = s["node"]
		node.position.x += (BG_SCROLL_SPEED_X * 1.25) * delta
		if node.position.x < -8.0:
			node.position.x = 968.0
		var alpha := 0.35 + 0.65 * (0.5 + 0.5 * sin(_anim_time * float(s["speed"]) + float(s["phase"])))
		node.color.a = alpha

func _build_logo_and_flash() -> void:
	logo_sprite = Sprite2D.new()
	logo_sprite.texture = load(LOGO_TEXTURE_PATH) as Texture2D
	logo_sprite.position = Vector2(480.0, 360.0)
	logo_sprite.scale = Vector2(0.01, 0.50)
	logo_sprite.modulate.a = 0.0
	logo_sprite.z_index = 10
	add_child(logo_sprite)

	flash_overlay = ColorRect.new()
	flash_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	flash_overlay.color = Color(0.85, 0.97, 1.0, 0.0)
	flash_overlay.mouse_filter = Control.MOUSE_FILTER_IGNORE
	flash_overlay.z_index = 40
	add_child(flash_overlay)

func _play_intro_sequence() -> void:
	_intro_active = true
	modal_panel.modulate.a = 0.0
	hint_label.modulate.a = 0.0
	orb_cursor.modulate.a = 0.0
	modal_panel.position = MODAL_POS + Vector2(0.0, 22.0)

	_intro_tween = create_tween()
	_intro_tween.set_parallel(true)
	_intro_tween.tween_property(flash_overlay, "color:a", 0.85, 0.10)
	_intro_tween.tween_property(logo_sprite, "modulate:a", 1.0, 0.18)
	_intro_tween.tween_property(logo_sprite, "scale", Vector2(0.54, 0.52), 0.38).set_trans(Tween.TRANS_EXPO).set_ease(Tween.EASE_OUT)
	_intro_tween.set_parallel(false)

	_intro_tween.set_parallel(true)
	_intro_tween.tween_property(flash_overlay, "color:a", 0.0, 0.36).set_ease(Tween.EASE_OUT)
	_intro_tween.tween_property(logo_sprite, "scale", Vector2(0.50, 0.50), 0.18)
	_intro_tween.set_parallel(false)

	_intro_tween.tween_interval(0.32)

	_intro_tween.set_parallel(true)
	_intro_tween.tween_property(logo_sprite, "position", LOGO_TOP_POS, 0.52).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	_intro_tween.tween_property(logo_sprite, "scale", Vector2.ONE * LOGO_TOP_SCALE, 0.52).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	_intro_tween.set_parallel(false)

	_intro_tween.set_parallel(true)
	_intro_tween.tween_property(modal_panel, "modulate:a", 1.0, 0.35)
	_intro_tween.tween_property(modal_panel, "position", MODAL_POS, 0.35).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	_intro_tween.tween_property(hint_label, "modulate:a", 1.0, 0.35)
	_intro_tween.tween_property(orb_cursor, "modulate:a", 1.0, 0.35)
	_intro_tween.set_parallel(false)

	_intro_tween.tween_callback(func() -> void:
		_intro_active = false
	)

func _finish_intro_immediately() -> void:
	if _intro_tween and _intro_tween.is_valid():
		_intro_tween.kill()
	flash_overlay.color.a = 0.0
	logo_sprite.position = LOGO_TOP_POS
	logo_sprite.scale = Vector2.ONE * LOGO_TOP_SCALE
	logo_sprite.modulate.a = 1.0
	modal_panel.position = MODAL_POS
	modal_panel.modulate.a = 1.0
	hint_label.modulate.a = 1.0
	orb_cursor.modulate.a = 1.0
	_intro_active = false

func _build_ui() -> void:
	# Modal central compacta com fundo preto e sem borda
	modal_panel = Panel.new()
	modal_panel.position = MODAL_POS
	modal_panel.size = MODAL_SIZE
	var style := StyleBoxFlat.new()
	style.bg_color = Color(0.0, 0.0, 0.0, 0.0)
	style.set_border_width_all(0)
	modal_panel.add_theme_stylebox_override("panel", style)
	add_child(modal_panel)

	# Menu Principal (3 opções)
	main_menu_container = Control.new()
	main_menu_container.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	modal_panel.add_child(main_menu_container)

	for i in range(3):
		var lbl := Label.new()
		lbl.position = Vector2(0, 52 + i * 56)
		lbl.size = Vector2(460, 38)
		lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
		lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		lbl.add_theme_font_size_override("font_size", 24)
		lbl.add_theme_color_override("font_color", Color("ffffff"))
		main_menu_container.add_child(lbl)
		main_menu_labels.append(lbl)

	# Submenu Opções
	options_container = Control.new()
	options_container.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	options_container.visible = false
	modal_panel.add_child(options_container)

	options_title_label = Label.new()
	options_title_label.position = Vector2(0, 14)
	options_title_label.size = Vector2(460, 28)
	options_title_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	options_title_label.add_theme_font_size_override("font_size", 20)
	options_title_label.add_theme_color_override("font_color", Color("72e8ff"))
	options_container.add_child(options_title_label)

	var opt_y := [58, 106, 154, 210]
	for i in range(3):
		var name_lbl := Label.new()
		name_lbl.position = Vector2(46, opt_y[i])
		name_lbl.size = Vector2(176, 30)
		name_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
		name_lbl.add_theme_font_size_override("font_size", 16)
		options_container.add_child(name_lbl)
		option_name_labels.append(name_lbl)

	# Barra 0..10 para Música
	for b in range(10):
		var seg := ColorRect.new()
		seg.position = Vector2(230 + b * 15, opt_y[0] + 6)
		seg.size = Vector2(11, 18)
		options_container.add_child(seg)
		music_bars.append(seg)
	music_val_label = Label.new()
	music_val_label.position = Vector2(384, opt_y[0])
	music_val_label.size = Vector2(42, 30)
	music_val_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	music_val_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	music_val_label.add_theme_font_size_override("font_size", 16)
	music_val_label.add_theme_color_override("font_color", Color("ffffff"))
	options_container.add_child(music_val_label)

	# Barra 0..10 para Efeitos Sonoros
	for b in range(10):
		var seg := ColorRect.new()
		seg.position = Vector2(230 + b * 15, opt_y[1] + 6)
		seg.size = Vector2(11, 18)
		options_container.add_child(seg)
		sfx_bars.append(seg)
	sfx_val_label = Label.new()
	sfx_val_label.position = Vector2(384, opt_y[1])
	sfx_val_label.size = Vector2(42, 30)
	sfx_val_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	sfx_val_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	sfx_val_label.add_theme_font_size_override("font_size", 16)
	sfx_val_label.add_theme_color_override("font_color", Color("ffffff"))
	options_container.add_child(sfx_val_label)

	# Seletor de Idioma
	lang_val_label = Label.new()
	lang_val_label.position = Vector2(230, opt_y[2])
	lang_val_label.size = Vector2(196, 30)
	lang_val_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	lang_val_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	lang_val_label.add_theme_font_size_override("font_size", 16)
	lang_val_label.add_theme_color_override("font_color", Color("8dffb5"))
	options_container.add_child(lang_val_label)

	# Botão Confirmar
	confirm_label = Label.new()
	confirm_label.position = Vector2(0, opt_y[3])
	confirm_label.size = Vector2(460, 32)
	confirm_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	confirm_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	confirm_label.add_theme_font_size_override("font_size", 18)
	options_container.add_child(confirm_label)

	hint_label = Label.new()
	hint_label.position = Vector2(0, 682)
	hint_label.size = Vector2(960, 24)
	hint_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	hint_label.add_theme_font_size_override("font_size", 12)
	hint_label.add_theme_color_override("font_color", Color("89a9c8"))
	add_child(hint_label)

func _make_circle(radius: float, segments: int = 24) -> PackedVector2Array:
	var pts := PackedVector2Array()
	for i in range(segments):
		var ang := (float(i) / float(segments)) * TAU
		pts.append(Vector2(cos(ang), sin(ang)) * radius)
	return pts

func _build_orb_cursor() -> void:
	orb_cursor = Node2D.new()
	orb_cursor.z_index = 25
	add_child(orb_cursor)

	orb_outer = Polygon2D.new()
	orb_outer.polygon = _make_circle(16.0)
	orb_outer.color = Color(0.24, 0.82, 1.0, 0.22)
	orb_cursor.add_child(orb_outer)

	orb_mid = Polygon2D.new()
	orb_mid.polygon = _make_circle(10.0)
	orb_mid.color = Color(0.32, 0.90, 1.0, 0.52)
	orb_cursor.add_child(orb_mid)

	orb_core = Polygon2D.new()
	orb_core.polygon = _make_circle(5.5)
	orb_core.color = Color(0.92, 0.99, 1.0, 1.0)
	orb_cursor.add_child(orb_core)

	orb_satellite = Polygon2D.new()
	orb_satellite.polygon = _make_circle(2.4, 12)
	orb_satellite.color = Color(0.65, 1.0, 0.92, 0.95)
	orb_cursor.add_child(orb_satellite)

func _update_orb_cursor(delta: float) -> void:
	orb_cursor.position = orb_cursor.position.lerp(orb_target_pos, minf(1.0, delta * 18.0))
	var pulse := 1.0 + 0.14 * sin(_anim_time * 5.2)
	orb_outer.scale = Vector2.ONE * pulse
	orb_mid.scale = Vector2.ONE * (1.0 + 0.08 * cos(_anim_time * 6.5))
	orb_satellite.position = Vector2(cos(_anim_time * 4.5), sin(_anim_time * 4.5)) * 12.5

func _handle_navigation(delta: float) -> void:
	var v_dir := 0
	if Input.is_action_pressed("p1_move_up") or Input.is_action_pressed("p2_move_up") or Input.is_key_pressed(KEY_UP):
		v_dir = -1
	elif Input.is_action_pressed("p1_move_down") or Input.is_action_pressed("p2_move_down") or Input.is_key_pressed(KEY_DOWN):
		v_dir = 1

	if v_dir != 0:
		if v_dir != _v_hold_dir:
			_v_hold_dir = v_dir
			_v_hold_timer = 0.0
			_v_repeating = false
			_move_vertical(v_dir)
		else:
			_v_hold_timer += delta
			var threshold := HOLD_REPEAT_INTERVAL if _v_repeating else HOLD_INITIAL_DELAY
			if _v_hold_timer >= threshold:
				_v_hold_timer = 0.0
				_v_repeating = true
				_move_vertical(v_dir)
	else:
		_v_hold_dir = 0
		_v_hold_timer = 0.0
		_v_repeating = false

	if not in_options:
		_h_hold_dir = 0
		return

	var h_dir := 0
	if Input.is_action_pressed("p1_move_left") or Input.is_action_pressed("p2_move_left") or Input.is_key_pressed(KEY_LEFT):
		h_dir = -1
	elif Input.is_action_pressed("p1_move_right") or Input.is_action_pressed("p2_move_right") or Input.is_key_pressed(KEY_RIGHT):
		h_dir = 1

	if h_dir != 0:
		if h_dir != _h_hold_dir:
			_h_hold_dir = h_dir
			_h_hold_timer = 0.0
			_h_repeating = false
			_adjust_option(h_dir)
		else:
			_h_hold_timer += delta
			var threshold := HOLD_REPEAT_INTERVAL if _h_repeating else HOLD_INITIAL_DELAY
			if _h_hold_timer >= threshold:
				_h_hold_timer = 0.0
				_h_repeating = true
				_adjust_option(h_dir)
	else:
		_h_hold_dir = 0
		_h_hold_timer = 0.0
		_h_repeating = false

func _move_vertical(dir: int) -> void:
	if in_options:
		options_index = wrapi(options_index + dir, 0, 4)
	else:
		main_index = wrapi(main_index + dir, 0, 3)
	_play_ui_sfx(MENU_MOVE_SFX, -5.0)
	_refresh_selection_visuals(false)

func _adjust_option(dir: int) -> void:
	if options_index == 0:
		var prev := SelectionState.music_volume
		SelectionState.music_volume = clampi(SelectionState.music_volume + dir, 0, 10)
		SelectionState.apply_audio_settings()
		if SelectionState.music_volume != prev:
			_play_ui_sfx(MENU_ADJUST_SFX, -4.0)
	elif options_index == 1:
		var prev := SelectionState.sfx_volume
		SelectionState.sfx_volume = clampi(SelectionState.sfx_volume + dir, 0, 10)
		SelectionState.apply_audio_settings()
		if SelectionState.sfx_volume != prev:
			_play_ui_sfx(MENU_ADJUST_SFX, -4.0)
	elif options_index == 2:
		var langs := ["pt", "en", "es"]
		var cur := langs.find(SelectionState.language)
		if cur == -1:
			cur = 0
		SelectionState.language = langs[wrapi(cur + dir, 0, langs.size())]
		_refresh_texts()
		_play_ui_sfx(MENU_ADJUST_SFX, -4.0)
	_refresh_selection_visuals(false)

func _activate_main_menu() -> void:
	if main_index == 0:
		_transitioning = true
		get_tree().change_scene_to_file(CUTSCENE_SCENE)
	elif main_index == 1:
		_open_options()
	elif main_index == 2:
		get_tree().quit()

func _open_options() -> void:
	backup_music = SelectionState.music_volume
	backup_sfx = SelectionState.sfx_volume
	backup_language = SelectionState.language
	in_options = true
	options_index = 0
	main_menu_container.visible = false
	options_container.visible = true
	_refresh_texts()
	_refresh_selection_visuals(false)

func _save_and_close_options() -> void:
	SelectionState.apply_audio_settings()
	in_options = false
	options_container.visible = false
	main_menu_container.visible = true
	_refresh_texts()
	_refresh_selection_visuals(false)

func _cancel_and_close_options() -> void:
	SelectionState.music_volume = backup_music
	SelectionState.sfx_volume = backup_sfx
	SelectionState.language = backup_language
	SelectionState.apply_audio_settings()
	in_options = false
	options_container.visible = false
	main_menu_container.visible = true
	_refresh_texts()
	_refresh_selection_visuals(false)

func _refresh_texts() -> void:
	main_menu_labels[0].text = SelectionState.tr_text("menu_start")
	main_menu_labels[1].text = SelectionState.tr_text("menu_options")
	main_menu_labels[2].text = SelectionState.tr_text("menu_exit")

	options_title_label.text = SelectionState.tr_text("opt_title")
	option_name_labels[0].text = SelectionState.tr_text("opt_music")
	option_name_labels[1].text = SelectionState.tr_text("opt_sfx")
	option_name_labels[2].text = SelectionState.tr_text("opt_language")
	confirm_label.text = SelectionState.tr_text("opt_confirm")

	lang_val_label.text = "<  %s  >" % SelectionState.tr_text("lang_%s" % SelectionState.language)
	hint_label.text = SelectionState.tr_text("opt_hint" if in_options else "title_hint")

func _refresh_selection_visuals(snap_orb: bool) -> void:
	for i in range(main_menu_labels.size()):
		var selected := (not in_options) and (i == main_index)
		main_menu_labels[i].add_theme_color_override("font_color", Color("7dff9c") if selected else Color("d8ecff"))

	for i in range(option_name_labels.size()):
		var selected := in_options and (i == options_index)
		option_name_labels[i].add_theme_color_override("font_color", Color("7dff9c") if selected else Color("d8ecff"))

	confirm_label.add_theme_color_override("font_color", Color("7dff9c") if (in_options and options_index == 3) else Color("89b5d6"))

	for b in range(10):
		music_bars[b].color = Color("5cf2ff") if b < SelectionState.music_volume else Color(0.14, 0.22, 0.32, 0.85)
		sfx_bars[b].color = Color("5cf2ff") if b < SelectionState.sfx_volume else Color(0.14, 0.22, 0.32, 0.85)
	music_val_label.text = str(SelectionState.music_volume)
	sfx_val_label.text = str(SelectionState.sfx_volume)

	if in_options:
		var opt_y := [58.0, 106.0, 154.0, 210.0]
		var orb_x := 274.0 if options_index < 3 else 396.0
		orb_target_pos = Vector2(orb_x, MODAL_POS.y + opt_y[options_index] + 15.0)
	else:
		orb_target_pos = Vector2(392.0, MODAL_POS.y + 52.0 + float(main_index) * 56.0 + 19.0)

	if snap_orb:
		orb_cursor.position = orb_target_pos


func _play_ui_sfx(stream: AudioStream, vol_db: float = -4.0) -> void:
	var player := AudioStreamPlayer.new()
	player.stream = stream
	player.bus = &"SFX"
	player.volume_db = vol_db
	add_child(player)
	player.finished.connect(player.queue_free)
	player.play()
