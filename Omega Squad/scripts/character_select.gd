extends Control

const BACKGROUND_PATH := "res://Assets/Backgrounds/General/stage1.png"
const CHAR_SELECT_BGM := preload("res://Assets/Audio/Music/char_select_bgm_16bit.wav")
const CHARACTER_IDS: Array[String] = ["jeff", "lola", "naty", "zeu"]
const CHARACTER_NAMES: Array[String] = ["Jeff", "Lola", "Nat", "Zeu"]
const SHIP_IDS: Array[String] = ["gray", "green", "orange", "purple", "red"]
const SHIP_NAMES: Array[String] = ["Gray", "Green", "Yellow", "Purple", "Red"]
const CHARACTER_FRAME_PATH := "res://Assets/Sprites/CharacterAndShipSheets/personagem/%s%d.png"
const SHIP_PATH := "res://Assets/Sprites/CharacterAndShipSheets/ship%s.png"
const SELECTOR_PATHS: Array[String] = [
	"res://Assets/Sprites/AnimationFrames/Selecionador1/Default/000.png",
	"res://Assets/Sprites/AnimationFrames/Selecionador2/Default/000.png"
]

var selected_characters: Array[int] = [0, 3]
var selected_ships: Array[int] = [2, 0]
var player_enabled: Array[bool] = [true, false]
var player_phase: Array[int] = [0, 0] # 0: piloto, 1: nave, 2: aguardando início
var player_ready: Array[bool] = [false, false]
var portrait_nodes: Array[AnimatedSprite2D] = []
var displayed_character_ids: Array[String] = ["", ""]
var portrait_is_animating: Array[bool] = [false, false]
var ship_nodes: Array[Sprite2D] = []
var selector_nodes: Array = [[], []]
var panel_nodes: Array[Panel] = []
var player_status_labels: Array[Label] = []
var character_name_labels: Array[Label] = []
var ship_name_labels: Array[Label] = []
var warning_labels: Array[Label] = []
var center_prompt_panel: Panel
var center_prompt_label: Label
var _launching := false
var bgm_player: AudioStreamPlayer

func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	SelectionState.apply_audio_settings()
	bgm_player = AudioStreamPlayer.new()
	bgm_player.stream = CHAR_SELECT_BGM
	bgm_player.bus = &"Music"
	bgm_player.volume_db = -5.0
	add_child(bgm_player)
	bgm_player.finished.connect(func() -> void:
		if is_inside_tree() and not _launching:
			bgm_player.play()
	)
	bgm_player.play()
	_build_background()
	_build_interface()
	_refresh_display()

func _process(_delta: float) -> void:
	if player_enabled[0]:
		if player_phase[0] < 2:
			_handle_player_navigation(0, "p1")
		if Input.is_action_just_pressed("p1_special"):
			_back_selection(0)
		if player_phase[0] < 2 and Input.is_action_just_pressed("p1_fire"):
			_confirm_selection(0)
	if player_enabled[1]:
		if player_phase[1] < 2:
			_handle_player_navigation(1, "p2")
		if Input.is_action_just_pressed("p2_special"):
			_back_selection(1)
	if player_enabled[0] and player_phase[0] == 2 and Input.is_action_just_pressed("p1_pause"):
		if player_enabled[1]:
			_ready_player(0)
		else:
			_launch_game()

func _input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo and (event.keycode == KEY_ENTER or event.keycode == KEY_KP_ENTER):
		# Consume Enter before a possible scene change removes this Control from
		# the tree; after changing scenes get_viewport() on this node can be null.
		var input_viewport := get_viewport()
		if is_instance_valid(input_viewport):
			input_viewport.set_input_as_handled()
		if not player_enabled[1]:
			player_enabled[1] = true
			_refresh_display()
		else:
			if player_phase[1] < 2:
				_confirm_selection(1)
			else:
				_ready_player(1)

func _build_background() -> void:
	var texture := load(BACKGROUND_PATH) as Texture2D
	var tile_scale := 0.45
	for y in [72.0, 648.0]:
		for x in [180.0, 540.0, 900.0]:
			var star_tile := Sprite2D.new()
			star_tile.texture = texture
			star_tile.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			star_tile.scale = Vector2.ONE * tile_scale
			star_tile.position = Vector2(x, y)
			star_tile.z_index = -20
			add_child(star_tile)
	var tint := ColorRect.new()
	tint.color = Color(0.01, 0.02, 0.06, 0.28)
	tint.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	tint.z_index = -10
	add_child(tint)

func _build_interface() -> void:
	_add_label(SelectionState.tr_text("cs_title"), Vector2(0, 24), Vector2(960, 46), 30, Color("bdeaff"), HORIZONTAL_ALIGNMENT_CENTER)
	_add_label(SelectionState.tr_text("cs_subtitle"), Vector2(0, 68), Vector2(960, 26), 14, Color("8aaacb"), HORIZONTAL_ALIGNMENT_CENTER)
	for player_index in range(2):
		var center_x: float = 245.0 if player_index == 0 else 715.0
		var panel := Panel.new()
		panel.position = Vector2(center_x - 195, 112)
		panel.size = Vector2(390, 520)
		var style := StyleBoxFlat.new()
		style.bg_color = Color(0.015, 0.035, 0.09, 0.82)
		style.border_color = Color("3ecbff") if player_index == 0 else Color("e35bff")
		style.set_border_width_all(2)
		style.set_corner_radius_all(12)
		panel.add_theme_stylebox_override("panel", style)
		add_child(panel)
		panel_nodes.append(panel)
		var player_title: String = SelectionState.tr_text("cs_p1_title") if player_index == 0 else SelectionState.tr_text("cs_p2_title")
		_add_label(player_title, Vector2(center_x - 180, 122), Vector2(360, 32), 18, Color("ffffff"), HORIZONTAL_ALIGNMENT_CENTER)
		var status := _add_label(SelectionState.tr_text("cs_active") if player_index == 0 else SelectionState.tr_text("cs_press_enter"), Vector2(center_x - 180, 386), Vector2(360, 24), 13, Color("9cebdc"), HORIZONTAL_ALIGNMENT_CENTER)
		player_status_labels.append(status)
		var character_name := _add_label("", Vector2(center_x - 170, 302), Vector2(340, 28), 17, Color("ffffff"), HORIZONTAL_ALIGNMENT_CENTER)
		character_name_labels.append(character_name)
		var ship_name := _add_label("", Vector2(center_x - 170, 520), Vector2(340, 28), 17, Color("ffffff"), HORIZONTAL_ALIGNMENT_CENTER)
		ship_name_labels.append(ship_name)
		var warning := _add_label("", Vector2(center_x - 180, 573), Vector2(360, 30), 12, Color("ff7288"), HORIZONTAL_ALIGNMENT_CENTER)
		warning_labels.append(warning)
		var instructions: String = SelectionState.tr_text("cs_p1_inst") if player_index == 0 else SelectionState.tr_text("cs_p2_inst")
		_add_label(instructions, Vector2(center_x - 180, 602), Vector2(360, 22), 11, Color("a4b8ce"), HORIZONTAL_ALIGNMENT_CENTER)
		var portrait := _create_portrait(CHARACTER_IDS[selected_characters[player_index]], false)
		portrait.position = Vector2(center_x - 3.0, 245)
		portrait_nodes.append(portrait)
		displayed_character_ids[player_index] = CHARACTER_IDS[selected_characters[player_index]]
		add_child(portrait)
		var ship := Sprite2D.new()
		ship.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		ship.position = Vector2(center_x, 480)
		ship.scale = Vector2(6, 6)
		ship.hframes = 3
		ship.frame = 1
		ship_nodes.append(ship)
		add_child(ship)
		var selector_positions: Array[Vector2] = [Vector2(center_x, 245), Vector2(center_x, 480)]
		for selector_index in range(selector_positions.size()):
			var selector := Sprite2D.new()
			selector.texture = load(SELECTOR_PATHS[player_index]) as Texture2D
			selector.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			selector.scale = Vector2(6, 6) if selector_index == 0 else Vector2(4, 4)
			selector.position = selector_positions[selector_index]
			selector.z_index = 2
			add_child(selector)
			selector_nodes[player_index].append(selector)
	center_prompt_panel = Panel.new()
	center_prompt_panel.position = Vector2(180, 348)
	center_prompt_panel.size = Vector2(600, 42)
	var prompt_style := StyleBoxFlat.new()
	prompt_style.bg_color = Color(0.015, 0.025, 0.06, 0.96)
	prompt_style.border_color = Color("70cfff")
	prompt_style.set_border_width_all(2)
	prompt_style.set_corner_radius_all(8)
	center_prompt_panel.add_theme_stylebox_override("panel", prompt_style)
	center_prompt_panel.z_index = 4
	center_prompt_panel.visible = false
	add_child(center_prompt_panel)
	center_prompt_label = _add_label("", Vector2(190, 351), Vector2(580, 36), 16, Color("ffffff"), HORIZONTAL_ALIGNMENT_CENTER)
	center_prompt_label.z_index = 5
	center_prompt_label.visible = false
	_add_label(SelectionState.tr_text("cs_footer"), Vector2(0, 664), Vector2(960, 24), 10, Color("8ea7c6"), HORIZONTAL_ALIGNMENT_CENTER)

func _create_portrait(character_id: String, animate: bool) -> AnimatedSprite2D:
	var frames := SpriteFrames.new()
	frames.add_animation("idle")
	frames.set_animation_loop("idle", true)
	frames.set_animation_speed("idle", 7.0)
	for frame_number in range(1, 6):
		var frame_texture := load(CHARACTER_FRAME_PATH % [character_id, frame_number]) as Texture2D
		frames.add_frame("idle", frame_texture)
	var portrait := AnimatedSprite2D.new()
	portrait.sprite_frames = frames
	portrait.animation = "idle"
	portrait.scale = Vector2(8, 8)
	portrait.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	if animate:
		portrait.play("idle")
	else:
		portrait.frame = 0
	return portrait

func _add_label(text: String, position: Vector2, size: Vector2, font_size: int, color: Color, alignment: HorizontalAlignment) -> Label:
	var label := Label.new()
	label.text = text
	label.position = position
	label.size = size
	label.horizontal_alignment = alignment
	label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	label.add_theme_font_size_override("font_size", font_size)
	label.add_theme_color_override("font_color", color)
	label.z_index = 5
	add_child(label)
	return label

func _handle_player_navigation(player_index: int, action_prefix: String) -> void:
	if Input.is_action_just_pressed("%s_move_left" % action_prefix):
		_change_selection(player_index, -1)
	elif Input.is_action_just_pressed("%s_move_right" % action_prefix):
		_change_selection(player_index, 1)

func _change_selection(player_index: int, direction: int) -> void:
	if player_phase[player_index] == 1:
		selected_ships[player_index] = posmod(selected_ships[player_index] + direction, SHIP_IDS.size())
	elif player_phase[player_index] == 0:
		selected_characters[player_index] = posmod(selected_characters[player_index] + direction, CHARACTER_IDS.size())
	_refresh_display()

func _is_character_duplicate(player_index: int) -> bool:
	var other := 1 - player_index
	return player_enabled[other] and selected_characters[player_index] == selected_characters[other]

func _is_ship_duplicate(player_index: int) -> bool:
	var other := 1 - player_index
	return player_enabled[other] and selected_ships[player_index] == selected_ships[other]

func _confirm_selection(player_index: int) -> void:
	if not player_enabled[player_index] or player_phase[player_index] >= 2:
		return
	if player_phase[player_index] == 0:
		if _is_character_duplicate(player_index):
			warning_labels[player_index].text = SelectionState.tr_text("cs_dup_char")
			return
		player_phase[player_index] = 1
	else:
		if _is_ship_duplicate(player_index):
			warning_labels[player_index].text = SelectionState.tr_text("cs_dup_ship")
			return
		player_phase[player_index] = 2
	_refresh_display()

func _back_selection(player_index: int) -> void:
	if player_phase[player_index] <= 0:
		return
	player_phase[player_index] -= 1
	player_ready[player_index] = false
	_refresh_display()

func _ready_player(player_index: int) -> void:
	if not player_enabled[player_index] or player_phase[player_index] < 2 or player_ready[player_index]:
		return
	player_ready[player_index] = true
	_refresh_display()
	if player_ready[0] and player_enabled[1] and player_ready[1]:
		_launch_game()

func _refresh_display() -> void:
	for player_index in range(2):
		var character_id: String = CHARACTER_IDS[selected_characters[player_index]]
		var ship_id: String = SHIP_IDS[selected_ships[player_index]]
		var animate_portrait: bool = player_phase[player_index] >= 1
		if displayed_character_ids[player_index] != character_id or portrait_is_animating[player_index] != animate_portrait:
			var old_portrait: AnimatedSprite2D = portrait_nodes[player_index]
			var new_portrait: AnimatedSprite2D = _create_portrait(character_id, animate_portrait)
			new_portrait.position = old_portrait.position
			add_child(new_portrait)
			portrait_nodes[player_index] = new_portrait
			displayed_character_ids[player_index] = character_id
			portrait_is_animating[player_index] = animate_portrait
			old_portrait.queue_free()
		ship_nodes[player_index].texture = load(SHIP_PATH % ship_id) as Texture2D
		ship_nodes[player_index].frame = 1
		character_name_labels[player_index].text = CHARACTER_NAMES[selected_characters[player_index]]
		ship_name_labels[player_index].text = SelectionState.tr_text("ship_%s" % ship_id)
		var status: String = SelectionState.tr_text("cs_press_enter")
		if player_enabled[player_index]:
			if player_ready[player_index]:
				status = SelectionState.tr_text("cs_ready")
			elif player_phase[player_index] == 0:
				status = SelectionState.tr_text("cs_choose_pilot")
			elif player_phase[player_index] == 1:
				status = SelectionState.tr_text("cs_choose_ship")
			else:
				status = SelectionState.tr_text("cs_done")
		player_status_labels[player_index].text = status
		player_status_labels[player_index].add_theme_color_override("font_color", Color("9cebdc") if player_enabled[player_index] else Color("8b95a8"))
		warning_labels[player_index].text = _duplicate_message(player_index) if player_enabled[player_index] else ""
		for selector_index in range(selector_nodes[player_index].size()):
			var selector: Sprite2D = selector_nodes[player_index][selector_index] as Sprite2D
			selector.visible = player_enabled[player_index] and selector_index == mini(player_phase[player_index], 1)
			selector.modulate.a = 0.45 if player_ready[player_index] else 1.0
		portrait_nodes[player_index].modulate.a = 1.0 if player_enabled[player_index] else 0.45
		ship_nodes[player_index].modulate.a = 1.0 if player_enabled[player_index] else 0.45
		character_name_labels[player_index].modulate.a = 1.0 if player_enabled[player_index] else 0.55
		ship_name_labels[player_index].modulate.a = 1.0 if player_enabled[player_index] else 0.55
		panel_nodes[player_index].modulate.a = 1.0 if player_enabled[player_index] else 0.58
	_update_center_prompt()

func _duplicate_message(player_index: int) -> String:
	if _is_character_duplicate(player_index):
		return SelectionState.tr_text("cs_dup_char")
	if _is_ship_duplicate(player_index):
		return SelectionState.tr_text("cs_dup_ship")
	return ""

func _update_center_prompt() -> void:
	var selections_complete: bool = player_phase[0] >= 2 and (not player_enabled[1] or player_phase[1] >= 2)
	center_prompt_panel.visible = selections_complete
	center_prompt_label.visible = selections_complete
	if not selections_complete:
		return
	if player_enabled[1]:
		center_prompt_label.text = SelectionState.tr_text("cs_start_both")
	else:
		center_prompt_label.text = SelectionState.tr_text("cs_start_p1")

func _launch_game() -> void:
	if _launching:
		return
	_launching = true
	SelectionState.player1_character = CHARACTER_IDS[selected_characters[0]]
	SelectionState.player1_ship = SHIP_IDS[selected_ships[0]]
	SelectionState.player2_character = CHARACTER_IDS[selected_characters[1]]
	SelectionState.player2_ship = SHIP_IDS[selected_ships[1]]
	SelectionState.player2_enabled = player_enabled[1]
	get_tree().change_scene_to_file("res://scenes/gameplay.tscn")
