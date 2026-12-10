extends Control

const CHARACTER_SELECT_SCENE := "res://scenes/character_select.tscn"
const BG_SPACE_PATH := "res://Assets/Backgrounds/Cutscene/backgroundcena.jpg"
const BG_COCKPIT_PATH := "res://Assets/Backgrounds/Cutscene/backgroundcena2.jpg"
const PORTRAIT_FRAME_PATH := "res://Assets/Sprites/CharacterAndShipSheets/personagem/%s%d.png"
const CUTSCENE_BGM := preload("res://Assets/Audio/Music/cutscene_bgm_16bit.wav")

const SKIP_HOLD_DURATION := 2.0
const TYPEWRITER_CHARS_PER_SEC := 42.0
const PORTRAIT_FPS := 9.0

const SPEAKER_META := {
	"cap": {"name": "CAPITÃO", "color": Color("6ef3ff")},
	"zeu": {"name": "ZEU", "color": Color("ffd46b")},
	"lola": {"name": "LOLA", "color": Color("8dffb5")},
	"naty": {"name": "NAT", "color": Color("ff9be8")},
	"jeff": {"name": "JEFF", "color": Color("9cc8ff")}
}

const DIALOGUE_STEPS: Array[Dictionary] = [
	{
		"scene": 1,
		"speaker": "cap",
		"text": "Atenção, Esquadrão Ômega. Tenho uma notícia grave: perdemos todo o contato com o Esquadrão Gama no setor externo."
	},
	{
		"scene": 1,
		"speaker": "cap",
		"text": "Os últimos registros confirmam que eles foram derrotados pela frota invasora. Esses inimigos são muito mais perigosos do que qualquer ameaça que já enfrentamos."
	},
	{
		"scene": 1,
		"speaker": "zeu",
		"text": "Se o Esquadrão Gama caiu, não podemos subestimar a formação deles. A partir de agora, foco total na missão."
	},
	{
		"scene": 1,
		"speaker": "lola",
		"text": "Pelos dados da caixa-preta, eles atacam em padrões coordenados e usam armaduras reforçadas. Precisaremos mirar nos pontos fracos e economizar energia."
	},
	{
		"scene": 1,
		"speaker": "naty",
		"text": "D-derrotados...? O Esquadrão Gama era um dos melhores... Será que a gente tem mesmo alguma chance contra eles?"
	},
	{
		"scene": 1,
		"speaker": "jeff",
		"text": "Relaxa, Nat! Na pior das hipóteses, a gente vira poeira espacial com estilo. Pelo menos não vai ter que pagar aluguel mês que vem."
	},
	{
		"scene": 2,
		"speaker": "zeu",
		"text": "Sem brincadeiras agora, Jeff. A Terra está logo atrás de nós. Se essa frota passar, não sobra ninguém para segurar o avanço."
	},
	{
		"scene": 2,
		"speaker": "lola",
		"text": "Nat, seus escudos e armas estão calibrados. Se mantivermos a disciplina tática, conseguimos quebrar o bloqueio deles."
	},
	{
		"scene": 2,
		"speaker": "naty",
		"text": "T-tá bom... Se formos todos juntos, eu... eu dou o meu melhor para cobrir vocês."
	},
	{
		"scene": 2,
		"speaker": "jeff",
		"text": "É isso aí! Eu cuido das piadas, a Lola cuida da estratégia e o Zeu fica com a cara séria. Combinação invencível."
	},
	{
		"scene": 2,
		"speaker": "cap",
		"text": "O destino do planeta está em suas mãos, Esquadrão Ômega. Preparem as naves e tragam a vitória para casa!"
	}
]

var bgm_player: AudioStreamPlayer
var bg_rect: TextureRect
var bg_space_tex: Texture2D
var bg_cockpit_tex: Texture2D
var fade_overlay: ColorRect

var dialog_root: Control
var portrait_sprite: AnimatedSprite2D
var speaker_label: Label
var dialogue_label: Label
var advance_badge: Control
var advance_arrow_label: Label

var skip_panel: Panel
var skip_fill_bar: ColorRect
var skip_status_label: Label

var launch_layer: Node2D
var player_star_node: Node2D
var star_trail_particles: CPUParticles2D

var current_step_index := 0
var current_scene_id := 0
var visible_chars := 0.0
var is_typing := false
var in_launch_sequence := false
var launch_elapsed := 0.0
var skip_hold_time := 0.0
var _transitioning := false
var _pulse_time := 0.0

func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	SelectionState.apply_audio_settings()
	bgm_player = AudioStreamPlayer.new()
	bgm_player.stream = CUTSCENE_BGM
	bgm_player.bus = &"Music"
	bgm_player.volume_db = -5.0
	add_child(bgm_player)
	bgm_player.finished.connect(func() -> void:
		if is_inside_tree() and not _transitioning:
			bgm_player.play()
	)
	bgm_player.play()
	bg_space_tex = load(BG_SPACE_PATH) as Texture2D
	bg_cockpit_tex = load(BG_COCKPIT_PATH) as Texture2D

	_build_background()
	_build_launch_ship()
	_build_dialogue_box()
	_build_skip_hud()
	_build_fade_overlay()

	_show_step(0)
	_play_fade_in()

func _process(delta: float) -> void:
	if _transitioning:
		return

	_pulse_time += delta
	_update_skip_hold(delta)

	if in_launch_sequence:
		_update_launch_sequence(delta)
		return

	if is_typing:
		var full_len := dialogue_label.text.length()
		visible_chars = min(float(full_len), visible_chars + TYPEWRITER_CHARS_PER_SEC * delta)
		dialogue_label.visible_characters = int(visible_chars)
		if int(visible_chars) >= full_len:
			is_typing = false
			dialogue_label.visible_characters = -1
			advance_badge.visible = true
			if portrait_sprite.is_playing():
				portrait_sprite.stop()
				portrait_sprite.frame = 0
	else:
		advance_badge.visible = true
		advance_arrow_label.position.x = 96.0 + sin(_pulse_time * 7.0) * 3.0

func _input(event: InputEvent) -> void:
	if _transitioning or in_launch_sequence:
		return

	var advance_pressed := false
	if event.is_action_pressed("p1_fire") or event.is_action_pressed("p2_fire"):
		advance_pressed = true
	elif event is InputEventKey and event.pressed and not event.echo:
		if event.keycode in [KEY_ENTER, KEY_KP_ENTER, KEY_SPACE]:
			advance_pressed = true
	elif event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:
		advance_pressed = true

	if advance_pressed:
		var vp := get_viewport()
		if is_instance_valid(vp):
			vp.set_input_as_handled()
		_advance_dialogue()

func _build_background() -> void:
	bg_rect = TextureRect.new()
	bg_rect.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	bg_rect.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	bg_rect.stretch_mode = TextureRect.STRETCH_SCALE
	bg_rect.texture = bg_space_tex
	bg_rect.z_index = -20
	add_child(bg_rect)

func _build_launch_ship() -> void:
	launch_layer = Node2D.new()
	launch_layer.z_index = -5
	launch_layer.visible = false
	add_child(launch_layer)

	player_star_node = Node2D.new()
	launch_layer.add_child(player_star_node)

	star_trail_particles = CPUParticles2D.new()
	star_trail_particles.amount = 28
	star_trail_particles.lifetime = 0.45
	star_trail_particles.local_coords = false
	star_trail_particles.direction = Vector2(-1, 0.25)
	star_trail_particles.spread = 18.0
	star_trail_particles.gravity = Vector2.ZERO
	star_trail_particles.initial_velocity_min = 40.0
	star_trail_particles.initial_velocity_max = 95.0
	star_trail_particles.scale_amount_min = 2.0
	star_trail_particles.scale_amount_max = 5.0
	star_trail_particles.color = Color(0.55, 0.92, 1.0, 0.95)
	player_star_node.add_child(star_trail_particles)

	var outer_glow := Polygon2D.new()
	outer_glow.polygon = PackedVector2Array([
		Vector2(0, -14), Vector2(4, -4), Vector2(14, 0), Vector2(4, 4),
		Vector2(0, 14), Vector2(-4, 4), Vector2(-14, 0), Vector2(-4, -4)
	])
	outer_glow.color = Color(0.35, 0.88, 1.0, 0.55)
	player_star_node.add_child(outer_glow)

	var core_star := Polygon2D.new()
	core_star.polygon = PackedVector2Array([
		Vector2(0, -8), Vector2(2.5, -2.5), Vector2(9, 0), Vector2(2.5, 2.5),
		Vector2(0, 8), Vector2(-2.5, 2.5), Vector2(-9, 0), Vector2(-2.5, -2.5)
	])
	core_star.color = Color(1.0, 1.0, 1.0, 1.0)
	player_star_node.add_child(core_star)

func _build_dialogue_box() -> void:
	dialog_root = Panel.new()
	dialog_root.position = Vector2(40, 514)
	dialog_root.size = Vector2(880, 182)
	dialog_root.z_index = 10
	var modal_style := StyleBoxFlat.new()
	modal_style.bg_color = Color(0.015, 0.035, 0.09, 0.86)
	modal_style.border_color = Color("3ecbff")
	modal_style.set_border_width_all(2)
	modal_style.set_corner_radius_all(12)
	dialog_root.add_theme_stylebox_override("panel", modal_style)
	add_child(dialog_root)

	# Moldura para o retrato do personagem
	var portrait_box := Panel.new()
	portrait_box.position = Vector2(22, 21)
	portrait_box.size = Vector2(134, 140)
	var p_style := StyleBoxFlat.new()
	p_style.bg_color = Color(0.015, 0.035, 0.09, 0.82)
	p_style.border_color = Color("3ecbff")
	p_style.set_border_width_all(2)
	p_style.set_corner_radius_all(10)
	portrait_box.add_theme_stylebox_override("panel", p_style)
	dialog_root.add_child(portrait_box)

	portrait_sprite = AnimatedSprite2D.new()
	portrait_sprite.position = Vector2(67, 56)
	portrait_sprite.scale = Vector2(10.5, 10.5)
	portrait_sprite.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	portrait_sprite.sprite_frames = _build_all_portrait_frames()
	portrait_box.add_child(portrait_sprite)

	speaker_label = Label.new()
	speaker_label.position = Vector2(4, 110)
	speaker_label.size = Vector2(126, 24)
	speaker_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	speaker_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	speaker_label.add_theme_font_size_override("font_size", 15)
	speaker_label.add_theme_color_override("font_color", Color("ffffff"))
	speaker_label.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.85))
	speaker_label.add_theme_constant_override("shadow_offset_x", 1)
	speaker_label.add_theme_constant_override("shadow_offset_y", 1)
	portrait_box.add_child(speaker_label)

	# Container delimitado e estendido para o texto com quebra de linha
	var text_container := Control.new()
	text_container.position = Vector2(174, 21)
	text_container.size = Vector2(684, 140)
	text_container.clip_contents = true
	dialog_root.add_child(text_container)

	dialogue_label = Label.new()
	dialogue_label.position = Vector2(6, 6)
	dialogue_label.size = Vector2(672, 104)
	dialogue_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	dialogue_label.vertical_alignment = VERTICAL_ALIGNMENT_TOP
	dialogue_label.add_theme_font_size_override("font_size", 20)
	dialogue_label.add_theme_color_override("font_color", Color("eef9ff"))
	dialogue_label.add_theme_color_override("font_shadow_color", Color(0.0, 0.04, 0.12, 0.9))
	dialogue_label.add_theme_constant_override("shadow_offset_x", 1)
	dialogue_label.add_theme_constant_override("shadow_offset_y", 2)
	text_container.add_child(dialogue_label)

	# Indicador de avanço no canto inferior direito (foto 5)
	advance_badge = Control.new()
	advance_badge.position = Vector2(556, 112)
	advance_badge.size = Vector2(124, 26)
	advance_badge.visible = false
	text_container.add_child(advance_badge)

	var hint_lbl := Label.new()
	hint_lbl.text = "A / ENTER"
	hint_lbl.position = Vector2(0, 0)
	hint_lbl.size = Vector2(88, 24)
	hint_lbl.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	hint_lbl.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	hint_lbl.add_theme_font_size_override("font_size", 11)
	hint_lbl.add_theme_color_override("font_color", Color("7dff9c"))
	advance_badge.add_child(hint_lbl)

	advance_arrow_label = Label.new()
	advance_arrow_label.text = "▶"
	advance_arrow_label.position = Vector2(96, 0)
	advance_arrow_label.size = Vector2(24, 24)
	advance_arrow_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	advance_arrow_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	advance_arrow_label.add_theme_font_size_override("font_size", 16)
	advance_arrow_label.add_theme_color_override("font_color", Color("7dff9c"))
	advance_badge.add_child(advance_arrow_label)

func _build_skip_hud() -> void:
	skip_panel = Panel.new()
	skip_panel.position = Vector2(616, 16)
	skip_panel.size = Vector2(328, 46)
	skip_panel.z_index = 20
	var s_style := StyleBoxFlat.new()
	s_style.bg_color = Color(0.02, 0.05, 0.12, 0.78)
	s_style.border_color = Color(0.3, 0.85, 1.0, 0.7)
	s_style.set_border_width_all(1)
	s_style.set_corner_radius_all(8)
	skip_panel.add_theme_stylebox_override("panel", s_style)
	add_child(skip_panel)

	skip_status_label = Label.new()
	skip_status_label.text = SelectionState.tr_text("skip_prompt")
	skip_status_label.position = Vector2(8, 4)
	skip_status_label.size = Vector2(312, 22)
	skip_status_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	skip_status_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	skip_status_label.add_theme_font_size_override("font_size", 12)
	skip_status_label.add_theme_color_override("font_color", Color("d8f3ff"))
	skip_panel.add_child(skip_status_label)

	var bar_bg := ColorRect.new()
	bar_bg.position = Vector2(14, 30)
	bar_bg.size = Vector2(300, 8)
	bar_bg.color = Color(0.08, 0.16, 0.28, 0.9)
	skip_panel.add_child(bar_bg)

	skip_fill_bar = ColorRect.new()
	skip_fill_bar.position = Vector2(14, 30)
	skip_fill_bar.size = Vector2(0, 8)
	skip_fill_bar.color = Color("5cf2ff")
	skip_panel.add_child(skip_fill_bar)

func _build_fade_overlay() -> void:
	fade_overlay = ColorRect.new()
	fade_overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	fade_overlay.color = Color(0, 0, 0, 1)
	fade_overlay.mouse_filter = Control.MOUSE_FILTER_IGNORE
	fade_overlay.z_index = 50
	add_child(fade_overlay)

func _play_fade_in() -> void:
	var tween := create_tween()
	tween.tween_property(fade_overlay, "color:a", 0.0, 0.45)

func _build_all_portrait_frames() -> SpriteFrames:
	var frames := SpriteFrames.new()
	if frames.has_animation("default"):
		frames.remove_animation("default")
	for speaker_id in SPEAKER_META.keys():
		frames.add_animation(speaker_id)
		frames.set_animation_loop(speaker_id, true)
		frames.set_animation_speed(speaker_id, PORTRAIT_FPS)
		for i in range(1, 6):
			var tex := load(PORTRAIT_FRAME_PATH % [speaker_id, i]) as Texture2D
			if tex:
				frames.add_frame(speaker_id, tex)
	return frames

func _show_step(index: int) -> void:
	current_step_index = index
	var step := DIALOGUE_STEPS[index]
	var scene_id: int = step["scene"]
	if scene_id != current_scene_id:
		current_scene_id = scene_id
		bg_rect.texture = bg_space_tex if scene_id == 1 else bg_cockpit_tex
		_flash_scene_cut()

	var speaker_id: String = step["speaker"]
	var meta: Dictionary = SPEAKER_META[speaker_id]
	speaker_label.text = SelectionState.tr_text("speaker_cap") if speaker_id == "cap" else str(meta["name"])
	speaker_label.add_theme_color_override("font_color", meta["color"])

	# Toca a animação do personagem toda vez que ele aparece na fala
	portrait_sprite.stop()
	portrait_sprite.frame = 0
	portrait_sprite.play(speaker_id)

	dialogue_label.text = SelectionState.tr_text("cutscene_%d" % (index + 1))
	dialogue_label.visible_characters = 0
	visible_chars = 0.0
	is_typing = true
	advance_badge.visible = false

func _flash_scene_cut() -> void:
	fade_overlay.color = Color(0, 0, 0, 0.65)
	var tween := create_tween()
	tween.tween_property(fade_overlay, "color:a", 0.0, 0.25)

func _advance_dialogue() -> void:
	if is_typing:
		is_typing = false
		visible_chars = float(dialogue_label.text.length())
		dialogue_label.visible_characters = -1
		advance_badge.visible = true
		if portrait_sprite.is_playing():
			portrait_sprite.stop()
			portrait_sprite.frame = 0
		return

	var next_index := current_step_index + 1
	if next_index < DIALOGUE_STEPS.size():
		_show_step(next_index)
	else:
		_start_launch_sequence()

func _start_launch_sequence() -> void:
	in_launch_sequence = true
	launch_elapsed = 0.0
	dialog_root.visible = false
	bg_rect.texture = bg_space_tex
	_flash_scene_cut()

	launch_layer.visible = true
	player_star_node.position = Vector2(455, 485)
	player_star_node.scale = Vector2.ONE * 0.2
	star_trail_particles.emitting = true

func _update_launch_sequence(delta: float) -> void:
	launch_elapsed += delta
	var total_duration := 2.2
	var t: float = clamp(launch_elapsed / total_duration, 0.0, 1.0)

	# Sai por baixo da nave maior, faz manobra em curva e sai pelo lado direito
	var p0 := Vector2(455, 485)
	var p1 := Vector2(545, 585)
	var p2 := Vector2(735, 470)
	var p3 := Vector2(1040, 295)

	var u := 1.0 - t
	var pos := (u * u * u) * p0 + 3.0 * (u * u) * t * p1 + 3.0 * u * (t * t) * p2 + (t * t * t) * p3
	player_star_node.position = pos

	var s: float = lerp(0.25, 1.2, min(t * 2.2, 1.0))
	player_star_node.scale = Vector2(s, s)
	player_star_node.rotation = t * 3.5

	if t >= 1.0:
		_go_to_character_select()

func _update_skip_hold(delta: float) -> void:
	var holding := Input.is_action_pressed("p1_pause") or Input.is_action_pressed("p2_pause") or Input.is_key_pressed(KEY_ENTER) or Input.is_key_pressed(KEY_KP_ENTER)
	if holding:
		skip_hold_time = min(SKIP_HOLD_DURATION, skip_hold_time + delta)
	else:
		skip_hold_time = max(0.0, skip_hold_time - delta * 2.5)

	var ratio := skip_hold_time / SKIP_HOLD_DURATION
	skip_fill_bar.size.x = 300.0 * ratio
	if skip_hold_time >= SKIP_HOLD_DURATION:
		_go_to_character_select()

func _go_to_character_select() -> void:
	if _transitioning:
		return
	_transitioning = true
	var tween := create_tween()
	tween.tween_property(fade_overlay, "color:a", 1.0, 0.25)
	tween.tween_callback(func() -> void:
		get_tree().change_scene_to_file(CHARACTER_SELECT_SCENE)
	)
