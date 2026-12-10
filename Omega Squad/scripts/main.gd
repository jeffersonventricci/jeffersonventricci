extends Node2D

const VIEW_SIZE := Vector2(960.0, 720.0)
const ENEMY_SPEED := 100.0
const ENEMY_SPAWN_Y := -24.0
const ENEMY_SPAWN_INTERVAL := 1.25
const ENEMY_MIN_SPAWN_INTERVAL := 0.75
const PLAYER_BULLET_SCENE := preload("res://scenes/projectiles/player_bullet.tscn")
const JEFF_SPECIAL_SCENE := preload("res://scenes/projectiles/jeff_special.tscn")
const LOLA_SPECIAL_SCENE := preload("res://scenes/projectiles/lola_special.tscn")
const NATY_SPECIAL_SCENE := preload("res://scenes/projectiles/naty_special.tscn")
const ZEU_SPECIAL_SCENE := preload("res://scenes/projectiles/zeu_special.tscn")
const ENEMY_1_SCENE := preload("res://scenes/enemies/enemy_1.tscn")
const ENEMY_2_SCENE := preload("res://scenes/enemies/enemy_2.tscn")
const ENEMY_3_SCENE := preload("res://scenes/enemies/enemy_3.tscn")
const ENEMY_3_SPAWN_INTERVAL := 5.0
const ENEMY_3_QUEUE_COUNT := 5
const ENEMY_3_SPACING_Y := 24.0
const ENEMY_4_SCENE := preload("res://scenes/enemies/enemy_4.tscn")
const ENEMY_4_SPAWN_INTERVAL := 8.0
const ENEMY_4_SPACING_X := 42.0
const ENEMY_4_SPACING_Y := 36.0
const ENEMY_5_SCENE := preload("res://scenes/enemies/enemy_5.tscn")
const ENEMY_5_SPAWN_INTERVAL := 5.5
const ENERGY_POWERUP_SCENE := preload("res://scenes/objects/energy_powerup.tscn")
const HEALTH_POWERUP_SCENE := preload("res://scenes/objects/health_powerup.tscn")
const WEAPON_POWERUP_SCENE := preload("res://scenes/objects/weapon_powerup.tscn")
const WEAPON_DURABILITY := {2: 200, 3: 180, 4: 150}
const POWERUP_SPAWN_INTERVAL := 50.0
const HEALTH_POWERUP_INTERVAL := 40.0
const WEAPON_POWERUP_MIN_INTERVAL := 30.0
const WEAPON_POWERUP_MAX_INTERVAL := 45.0
const ENEMY_DAMAGE_TO_PLAYER := 2
const ENEMY_EXPLOSION_SCENE := preload("res://scenes/effects/enemy_explosion.tscn")
const STAGE1_BGM := preload("res://Assets/Audio/Music/stage1_bgm_16bit.wav")
const PLAYER_SHOT_SFX := preload("res://Assets/Audio/SFX/player_shot_16bit.wav")
const PLAYER_SHOT_2_SFX := preload("res://Assets/Audio/SFX/player_shot2_16bit.wav")
const PLAYER_SHOT_3_SFX := preload("res://Assets/Audio/SFX/player_shot3_16bit.wav")
const PLAYER_SHOT_4_SFX := preload("res://Assets/Audio/SFX/player_shot4_16bit.wav")
const ENEMY_SHOT_1_SFX := preload("res://Assets/Audio/SFX/enemy_shot_1_16bit.wav")
const ENEMY_SHOT_2_SFX := preload("res://Assets/Audio/SFX/enemy_shot_2_16bit.wav")
const ENEMY_EXPLOSION_SFX := preload("res://Assets/Audio/SFX/enemy_explosion_16bit.wav")
const PLAYER_DEATH_SFX := preload("res://Assets/Audio/SFX/player_death_16bit.wav")
const POWERUP_ENERGY_SFX := preload("res://Assets/Audio/SFX/powerup_energy_16bit.wav")
const POWERUP_HEALTH_SFX := preload("res://Assets/Audio/SFX/powerup_health_16bit.wav")
const POWERUP_WEAPON_SFX := preload("res://Assets/Audio/SFX/powerup_weapon_16bit.wav")
const HIT_BULLET_SFX := preload("res://Assets/Audio/SFX/hit_enemy_bullet_16bit.wav")
const HIT_COLLISION_SFX := preload("res://Assets/Audio/SFX/hit_ship_collision_16bit.wav")
const HEALTH_FRAME := preload("res://Assets/Sprites/ImportedAtlases/BarraVida.png")
const HEALTH_P1 := preload("res://Assets/Sprites/ImportedAtlases/VidaP1.png")
const HEALTH_P2 := preload("res://Assets/Sprites/ImportedAtlases/VidaP2.png")
const HEALTH_DELAY_P1 := preload("res://Assets/Sprites/ImportedAtlases/VidaBrancaP1.png")
const HEALTH_DELAY_P2 := preload("res://Assets/Sprites/ImportedAtlases/VidaBrancaP2.png")
const SPECIAL_P1 := preload("res://Assets/Sprites/ImportedAtlases/EspecialP1.png")
const SPECIAL_P2 := preload("res://Assets/Sprites/ImportedAtlases/EspecialP2.png")
const HUD_PORTRAIT_FRAME := preload("res://Assets/UI/HUD/HudPersonagem.png")
const PORTRAIT_FRAME_PATH := "res://Assets/Sprites/AnimationFrames/PersonagemP%d/%s/%03d.png"
const HUD_SHOT_FRAME_PATH := "res://Assets/Sprites/AnimationFrames/TiroHud1P%d/Animation2/%03d.png"
const MAX_PLAYER_HEALTH := 7
const MAX_SPECIAL_CHARGES := 10
const MAX_VISIBLE_STOCK_LIVES := 9
const STOCK_LIFE_ICON_SCALE := 2.0
const HEALTH_TRAIL_DELAY := 1.0
const HEALTH_TRAIL_SPEED := 3.5

var player_positions := [Vector2(360.0, 600.0), Vector2(600.0, 600.0)]
var player_lives := [MAX_PLAYER_HEALTH, MAX_PLAYER_HEALTH]
var vida_p1 := 5
var vida_p2 := 5
var delayed_player_lives := [float(MAX_PLAYER_HEALTH), float(MAX_PLAYER_HEALTH)]
var health_trail_timers := [0.0, 0.0]
var player_invulnerability := [0.0, 0.0]
var special_charges := [MAX_SPECIAL_CHARGES, MAX_SPECIAL_CHARGES]
var player_special_movement_locked := [false, false]
var player_scores := [0, 0]
var fire_cooldowns := [0.0, 0.0]
var enemy_timer := 0.0
var enemy_3_timer := 0.0
var enemy_4_timer := 0.0
var enemy_5_timer := 0.0
var stage_elapsed_time := 0.0
var powerup_timer := POWERUP_SPAWN_INTERVAL
var health_powerup_timer := HEALTH_POWERUP_INTERVAL
var weapon_powerup_timer := randf_range(WEAPON_POWERUP_MIN_INTERVAL, WEAPON_POWERUP_MAX_INTERVAL)
var player_weapon_tiers := [1, 1]
var player_weapon_ammo := [0, 0]
var game_over := false
var bullets: Array[Node2D] = []
var enemy_bullets: Array[Node2D] = []
var powerups: Array[Node2D] = []
var health_powerups: Array[Node2D] = []
var weapon_powerups: Array[Node2D] = []
var special_projectiles: Array[Node2D] = []
var enemies: Array[Node2D] = []
var effects: Array[Dictionary] = []
var portrait_sprites: Array[AnimatedSprite2D] = []
var shot_sprites: Array[AnimatedSprite2D] = []
var hud_ship_sprites: Array[Sprite2D] = []
var hud_ship_base_positions: Array[Vector2] = []
var hud_ship_shake_timers := [0.0, 0.0]
var player2_hud_sprites: Array[CanvasItem] = []
var stock_life_icons: Array[Array] = [[], []]
var hud_layer: CanvasLayer
var hud_draw_node: Node2D
var bgm_player: AudioStreamPlayer

@onready var players: Array[Node2D] = [$Player1, $Player2]

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	randomize()
	_apply_selected_ships()
	_build_bottom_hud()
	_update_stock_life_icons()
	_update_window_title()
	SelectionState.apply_audio_settings()
	bgm_player = AudioStreamPlayer.new()
	bgm_player.stream = STAGE1_BGM
	bgm_player.bus = &"Music"
	bgm_player.volume_db = -6.0
	add_child(bgm_player)
	bgm_player.finished.connect(func() -> void:
		if is_inside_tree():
			bgm_player.play()
	)
	bgm_player.play()

func _process(delta: float) -> void:
	if Input.is_action_just_pressed("p1_pause") or Input.is_action_just_pressed("p2_pause"):
		get_tree().paused = not get_tree().paused
		if is_instance_valid(bgm_player):
			bgm_player.volume_db = -14.0 if get_tree().paused else -6.0
		_update_window_title()
	if get_tree().paused:
		queue_redraw()
		if is_instance_valid(hud_draw_node):
			hud_draw_node.queue_redraw()
		return
	_update_health_trails(delta)
	_update_hud_ship_shake(delta)
	if not game_over:
		stage_elapsed_time += delta
		_update_player(delta)
		_update_powerups()
		_update_bullets(delta)
		_update_enemy_bullets()
		_update_special_projectiles(delta)
		_update_enemies(delta)
		_update_collisions()
		_update_spawning(delta)
	_update_effects(delta)
	queue_redraw()
	if is_instance_valid(hud_draw_node):
		hud_draw_node.queue_redraw()

func _update_player(delta: float) -> void:
	for i in range(players.size()):
		if i == 1 and not SelectionState.player2_enabled:
			continue
		if player_lives[i] <= 0:
			players[i].visible = false
			continue
		var current_player := players[i]
		if not player_special_movement_locked[i]:
			current_player.call("move_from_input", delta, VIEW_SIZE)
		player_positions[i] = current_player.position
		fire_cooldowns[i] -= delta
		var fire_action := "p%d_fire" % (i + 1)
		if Input.is_action_pressed(fire_action) and fire_cooldowns[i] <= 0.0:
			var bullet := PLAYER_BULLET_SCENE.instantiate() as Node2D
			bullet.position = player_positions[i] + Vector2(0, -22)
			bullet.set("owner_player_index", i)
			bullet.call("set_weapon_tier", player_weapon_tiers[i])
			add_child(bullet)
			bullets.append(bullet)
			_play_player_shot_sfx(player_weapon_tiers[i])
			if player_weapon_tiers[i] > 1:
				player_weapon_ammo[i] -= 1
				if player_weapon_ammo[i] <= 0:
					player_weapon_tiers[i] -= 1
					player_weapon_ammo[i] = int(WEAPON_DURABILITY.get(player_weapon_tiers[i], 0))
					_update_hud_shot_visual(i)
			fire_cooldowns[i] = 0.16
		var special_action := "p%d_special" % (i + 1)
		if Input.is_action_just_pressed(special_action):
			_use_character_special(i)
	for player_index in range(players.size()):
		if player_index == 1 and not SelectionState.player2_enabled:
			continue
		player_invulnerability[player_index] = maxf(0.0, player_invulnerability[player_index] - delta)
		var current_player := players[player_index]
		current_player.visible = player_lives[player_index] > 0 and (player_invulnerability[player_index] <= 0.0 or int(Time.get_ticks_msec() / 100) % 2 == 0)

func _use_character_special(player_index: int) -> void:
	var character_id := SelectionState.get_player_character(player_index)
	var special_scene: PackedScene
	var special_cost := 1
	if character_id == "jeff":
		special_scene = JEFF_SPECIAL_SCENE
	elif character_id == "lola":
		special_scene = LOLA_SPECIAL_SCENE
		special_cost = 5
	elif character_id == "naty":
		special_scene = NATY_SPECIAL_SCENE
		special_cost = 2
	elif character_id == "zeu":
		for active_proj in special_projectiles:
			if is_instance_valid(active_proj) and int(active_proj.get("owner_player_index")) == player_index and active_proj.has_method("can_manual_detonate") and bool(active_proj.call("can_manual_detonate")):
				active_proj.call("trigger_detonation")
				return
		special_scene = ZEU_SPECIAL_SCENE
		special_cost = 2
	else:
		return
	if special_charges[player_index] < special_cost:
		return
	var projectile := special_scene.instantiate() as Node2D
	projectile.position = player_positions[player_index] + Vector2(0.0, -20.0)
	projectile.set("owner_player_index", player_index)
	if character_id == "lola":
		player_special_movement_locked[player_index] = true
		projectile.connect("beam_started", _on_lola_beam_started.bind(player_index))
	add_child(projectile)
	special_projectiles.append(projectile)
	special_charges[player_index] -= special_cost

func _on_lola_beam_started(player_index: int) -> void:
	player_special_movement_locked[player_index] = false

func _update_health_trails(delta: float) -> void:
	for player_index in range(player_lives.size()):
		if health_trail_timers[player_index] > 0.0:
			health_trail_timers[player_index] = maxf(0.0, health_trail_timers[player_index] - delta)
		else:
			delayed_player_lives[player_index] = move_toward(
				delayed_player_lives[player_index],
				float(player_lives[player_index]),
				HEALTH_TRAIL_SPEED * delta
			)

func _update_bullets(_delta: float) -> void:
	for i in range(bullets.size() - 1, -1, -1):
		var bullet: Node2D = bullets[i]
		if not is_instance_valid(bullet):
			bullets.remove_at(i)
		elif bullet.position.y < -24.0 or bullet.position.y > VIEW_SIZE.y + 24.0:
			bullet.queue_free()
			bullets.remove_at(i)

func _update_special_projectiles(_delta: float) -> void:
	for i in range(special_projectiles.size() - 1, -1, -1):
		var projectile: Node2D = special_projectiles[i]
		if not is_instance_valid(projectile):
			special_projectiles.remove_at(i)
		elif projectile.has_method("is_expired") and bool(projectile.call("is_expired")):
			projectile.queue_free()
			special_projectiles.remove_at(i)
		elif not projectile.has_method("is_expired") and projectile.position.y < -32.0:
			projectile.queue_free()
			special_projectiles.remove_at(i)

func _update_enemies(_delta: float) -> void:
	for i in range(enemies.size() - 1, -1, -1):
		var enemy: Node2D = enemies[i]
		if not is_instance_valid(enemy):
			enemies.remove_at(i)
		elif enemy.call("is_destroyed"):
			var scoring_player: int = clampi(int(enemy.get("last_hit_player_index")), 0, player_scores.size() - 1)
			player_scores[scoring_player] += 100
			var explosion := ENEMY_EXPLOSION_SCENE.instantiate() as Node2D
			explosion.position = enemy.position
			add_child(explosion)
			_play_sfx(ENEMY_EXPLOSION_SFX, -4.0)
			enemy.queue_free()
			enemies.remove_at(i)
		elif enemy.position.y > VIEW_SIZE.y + 30.0:
			enemy.queue_free()
			enemies.remove_at(i)

func _update_collisions() -> void:
	for bullet_i in range(bullets.size() - 1, -1, -1):
		var bullet: Node2D = bullets[bullet_i]
		if not is_instance_valid(bullet):
			bullets.remove_at(bullet_i)
			continue
		for enemy in enemies:
			if is_instance_valid(enemy) and bullet.position.distance_to(enemy.position) < 25.0:
				enemy.call("take_damage", int(bullet.get("damage")), int(bullet.get("owner_player_index")))
				bullet.queue_free()
				bullets.remove_at(bullet_i)
				break
	for projectile_i in range(special_projectiles.size() - 1, -1, -1):
		var projectile: Node2D = special_projectiles[projectile_i]
		if not is_instance_valid(projectile):
			special_projectiles.remove_at(projectile_i)
			continue
		if projectile.has_method("is_sticky_flying") and bool(projectile.call("is_sticky_flying")):
			for enemy in enemies:
				if is_instance_valid(enemy) and projectile.position.distance_to(enemy.position) < 30.0:
					projectile.call("attach_to_enemy", enemy)
					break
			continue
		if projectile.has_method("can_deal_explosion_damage") and not bool(projectile.call("can_deal_explosion_damage")):
			continue
		for enemy in enemies:
			if is_instance_valid(enemy) and not bool(projectile.call("has_hit_enemy", enemy.get_instance_id())) and _special_hits_enemy(projectile, enemy):
				enemy.call("take_damage", int(projectile.get("damage")), int(projectile.get("owner_player_index")))
				projectile.call("register_enemy_hit", enemy.get_instance_id())
	for player_index in range(player_positions.size()):
		if player_index == 1 and not SelectionState.player2_enabled:
			continue
		if player_lives[player_index] <= 0:
			continue
		if player_invulnerability[player_index] > 0.0:
			continue
		var player_position: Vector2 = player_positions[player_index]
		for enemy in enemies:
			if is_instance_valid(enemy) and player_position.distance_to(enemy.position) < 30.0:
				var dmg_val = enemy.get("contact_damage")
				var dmg: int = int(dmg_val) if dmg_val != null else ENEMY_DAMAGE_TO_PLAYER
				_play_sfx(HIT_COLLISION_SFX, -2.0)
				_apply_player_damage(player_index, dmg)
				return
		for pu in powerups:
			if is_instance_valid(pu) and pu.call("can_collect") and special_charges[player_index] != MAX_SPECIAL_CHARGES and player_position.distance_to(pu.position) < 34.0:
				special_charges[player_index] = MAX_SPECIAL_CHARGES
				pu.call("collect")
				_play_sfx(POWERUP_ENERGY_SFX, -3.0)
		for hpu in health_powerups:
			if is_instance_valid(hpu) and hpu.call("can_collect") and player_lives[player_index] < MAX_PLAYER_HEALTH and player_position.distance_to(hpu.position) < 34.0:
				player_lives[player_index] = MAX_PLAYER_HEALTH
				delayed_player_lives[player_index] = float(MAX_PLAYER_HEALTH)
				health_trail_timers[player_index] = 0.0
				hpu.call("collect")
				_play_sfx(POWERUP_HEALTH_SFX, -3.0)
		for wpu in weapon_powerups:
			if is_instance_valid(wpu) and wpu.call("can_collect") and player_position.distance_to(wpu.position) < 34.0:
				_upgrade_player_weapon(player_index)
				wpu.call("collect")
				_play_sfx(POWERUP_WEAPON_SFX, -3.0)
		for eb_i in range(enemy_bullets.size() - 1, -1, -1):
			var eb: Node2D = enemy_bullets[eb_i]
			if is_instance_valid(eb) and player_position.distance_to(eb.position) < 22.0:
				var b_dmg_val = eb.get("damage")
				var b_dmg: int = int(b_dmg_val) if b_dmg_val != null else ENEMY_DAMAGE_TO_PLAYER
				eb.queue_free()
				enemy_bullets.remove_at(eb_i)
				_play_sfx(HIT_BULLET_SFX, -3.0)
				_apply_player_damage(player_index, b_dmg)
				return

func _special_hits_enemy(projectile: Node2D, enemy: Node2D) -> bool:
	if projectile.has_method("is_beam") and bool(projectile.call("is_beam")):
		var distance := enemy.position - projectile.position
		return absf(distance.x) <= 24.0 and absf(distance.y) <= 375.0
	if projectile.has_method("get_explosion_radius"):
		return projectile.position.distance_to(enemy.position) < float(projectile.call("get_explosion_radius"))
	return projectile.position.distance_to(enemy.position) < 30.0

func _spawn_initial_enemies() -> void:
	for y_pos in [30.0, 95.0, 160.0]:
		_spawn_single_enemy(randf_range(60.0, VIEW_SIZE.x - 60.0), y_pos)


func _spawn_single_enemy(spawn_x: float, spawn_y: float = ENEMY_SPAWN_Y) -> void:
	var allow_enemy_2 := stage_elapsed_time >= 30.0
	var spawn_enemy_2 := allow_enemy_2 and randf() < 0.45
	var enemy := (ENEMY_2_SCENE if spawn_enemy_2 else ENEMY_1_SCENE).instantiate() as Node2D
	enemy.position = Vector2(spawn_x, spawn_y)
	enemy.set("speed", ENEMY_SPEED)
	if enemy.has_signal("fired_bullet"):
		enemy.connect("fired_bullet", _on_enemy_fired_bullet)
	add_child(enemy)
	enemies.append(enemy)


func _spawn_energy_powerup() -> void:
	var pu := ENERGY_POWERUP_SCENE.instantiate() as Node2D
	var from_left := randf() < 0.5
	pu.position = Vector2(-24.0 if from_left else VIEW_SIZE.x + 24.0, randf_range(80.0, 600.0))
	pu.set("move_dir", 1 if from_left else -1)
	add_child(pu)
	powerups.append(pu)


func _upgrade_player_weapon(player_index: int) -> void:
	var current_tier: int = player_weapon_tiers[player_index]
	var next_tier: int = mini(4, current_tier + 1)
	player_weapon_tiers[player_index] = next_tier
	player_weapon_ammo[player_index] = int(WEAPON_DURABILITY.get(next_tier, 0))
	_update_hud_shot_visual(player_index)


func _spawn_side_powerup(scene: PackedScene, target_list: Array[Node2D]) -> void:
	var pu := scene.instantiate() as Node2D
	var from_left := randf() < 0.5
	pu.position = Vector2(-24.0 if from_left else VIEW_SIZE.x + 24.0, randf_range(80.0, 600.0))
	pu.set("move_dir", 1 if from_left else -1)
	add_child(pu)
	target_list.append(pu)


func _cleanup_powerup_list(target_list: Array[Node2D]) -> void:
	for i in range(target_list.size() - 1, -1, -1):
		var pu: Node2D = target_list[i]
		if not is_instance_valid(pu):
			target_list.remove_at(i)
		elif pu.has_method("is_expired") and bool(pu.call("is_expired")):
			pu.queue_free()
			target_list.remove_at(i)


func _update_powerups() -> void:
	_cleanup_powerup_list(powerups)
	_cleanup_powerup_list(health_powerups)
	_cleanup_powerup_list(weapon_powerups)


func _update_spawning(delta: float) -> void:
	powerup_timer -= delta
	if powerup_timer <= 0.0:
		powerup_timer = POWERUP_SPAWN_INTERVAL
		_spawn_energy_powerup()

	health_powerup_timer -= delta
	if health_powerup_timer <= 0.0:
		health_powerup_timer = HEALTH_POWERUP_INTERVAL
		_spawn_side_powerup(HEALTH_POWERUP_SCENE, health_powerups)

	weapon_powerup_timer -= delta
	if weapon_powerup_timer <= 0.0:
		weapon_powerup_timer = randf_range(WEAPON_POWERUP_MIN_INTERVAL, WEAPON_POWERUP_MAX_INTERVAL)
		_spawn_side_powerup(WEAPON_POWERUP_SCENE, weapon_powerups)

	if stage_elapsed_time >= 40.0:
		enemy_3_timer -= delta
		if enemy_3_timer <= 0.0:
			enemy_3_timer = ENEMY_3_SPAWN_INTERVAL
			_spawn_enemy_3_line()

	if stage_elapsed_time >= 50.0:
		enemy_4_timer -= delta
		if enemy_4_timer <= 0.0:
			enemy_4_timer = ENEMY_4_SPAWN_INTERVAL
			_spawn_enemy_4_squad()

	if stage_elapsed_time >= 55.0:
		enemy_5_timer -= delta
		if enemy_5_timer <= 0.0:
			enemy_5_timer = ENEMY_5_SPAWN_INTERVAL
			_spawn_enemy_5()

	if stage_elapsed_time < 3.0:
		return

	enemy_timer -= delta
	if enemy_timer <= 0.0:
		var x := randf_range(40.0, VIEW_SIZE.x - 40.0)
		_spawn_single_enemy(x, ENEMY_SPAWN_Y)
		if randf() < 0.4:
			var x2 := clampf(x + (140.0 if x < VIEW_SIZE.x * 0.5 else -140.0), 40.0, VIEW_SIZE.x - 40.0)
			_spawn_single_enemy(x2, ENEMY_SPAWN_Y - 28.0)
		var total_score: int = player_scores[0] + player_scores[1]
		enemy_timer = maxf(ENEMY_MIN_SPAWN_INTERVAL, ENEMY_SPAWN_INTERVAL - float(total_score) / 10000.0)

func _update_effects(delta: float) -> void:
	for i in range(effects.size() - 1, -1, -1):
		effects[i]["time"] -= delta
		if effects[i]["time"] <= 0.0:
			effects.remove_at(i)

func _check_game_over() -> void:
	var player_1_down: bool = player_lives[0] <= 0
	var player_2_down: bool = not SelectionState.player2_enabled or player_lives[1] <= 0
	if player_1_down and player_2_down:
		game_over = true

func _draw() -> void:
	for effect in effects:
		var radius: float = effect["radius"] * (1.0 + (0.45 - effect["time"]) * 2.0)
		draw_arc(effect["position"], radius, 0.0, TAU, 36, Color(0.35, 1.0, 0.86, 0.7), 2.0)

func _on_hud_draw() -> void:
	_draw_bottom_hud()
	if game_over:
		_draw_message(SelectionState.tr_text("hud_gameover"), SelectionState.tr_text("hud_gameover_sub"))
	elif get_tree().paused:
		_draw_message(SelectionState.tr_text("hud_paused"), SelectionState.tr_text("hud_pause_sub"))
	
func _draw_bottom_hud() -> void:
	hud_draw_node.draw_rect(Rect2(0.0, 622.0, VIEW_SIZE.x, VIEW_SIZE.y - 622.0), Color(0.01, 0.02, 0.055, 1.0), true)
	hud_draw_node.draw_rect(Rect2(0.0, 622.0, VIEW_SIZE.x, 2.0), Color(0.18, 0.55, 0.85, 0.65), true)
	_draw_hud_panel(Rect2(16.0, 628.0, 424.0, 80.0), Color("42c9ff"))
	hud_draw_node.draw_string(ThemeDB.fallback_font, Vector2(86.0, 653.0), SelectionState.tr_text("hud_energy"), HORIZONTAL_ALIGNMENT_CENTER, 64.0, 10, Color("b9eaff"))
	hud_draw_node.draw_string(ThemeDB.fallback_font, Vector2(86.0, 685.0), SelectionState.tr_text("hud_special"), HORIZONTAL_ALIGNMENT_CENTER, 64.0, 10, Color("b9eaff"))
	_draw_bottom_player_bars(86.0, 655.0, 0, HEALTH_P1, HEALTH_DELAY_P1, SPECIAL_P1)
	hud_draw_node.draw_string(ThemeDB.fallback_font, Vector2(218.0, 652.0), "P1  %06d" % player_scores[0], HORIZONTAL_ALIGNMENT_CENTER, 150.0, 10, Color("b9eaff"))
	hud_draw_node.draw_string(ThemeDB.fallback_font, Vector2(370.0, 696.0), SelectionState.tr_text("hud_laser"), HORIZONTAL_ALIGNMENT_CENTER, 60.0, 10, Color("b9eaff"))
	if SelectionState.player2_enabled:
		_draw_hud_panel(Rect2(520.0, 628.0, 424.0, 80.0), Color("dc69ff"))
		hud_draw_node.draw_string(ThemeDB.fallback_font, Vector2(810.0, 653.0), SelectionState.tr_text("hud_energy"), HORIZONTAL_ALIGNMENT_CENTER, 64.0, 10, Color("f2c4ff"))
		hud_draw_node.draw_string(ThemeDB.fallback_font, Vector2(810.0, 685.0), SelectionState.tr_text("hud_special"), HORIZONTAL_ALIGNMENT_CENTER, 64.0, 10, Color("f2c4ff"))
		_draw_bottom_player_bars(810.0, 655.0, 1, HEALTH_P2, HEALTH_DELAY_P2, SPECIAL_P2)
		hud_draw_node.draw_string(ThemeDB.fallback_font, Vector2(592.0, 652.0), "P2  %06d" % player_scores[1], HORIZONTAL_ALIGNMENT_CENTER, 150.0, 10, Color("f2c4ff"))
		hud_draw_node.draw_string(ThemeDB.fallback_font, Vector2(531.0, 696.0), SelectionState.tr_text("hud_laser"), HORIZONTAL_ALIGNMENT_CENTER, 60.0, 10, Color("f2c4ff"))

func _draw_hud_panel(rect: Rect2, accent: Color) -> void:
	hud_draw_node.draw_rect(rect, Color(0.015, 0.035, 0.09, 1.0), true)
	hud_draw_node.draw_rect(Rect2(rect.position, Vector2(rect.size.x, 2.0)), accent, true)
	hud_draw_node.draw_rect(Rect2(rect.position + Vector2(0.0, rect.size.y - 2.0), Vector2(rect.size.x, 2.0)), accent, true)
	hud_draw_node.draw_rect(Rect2(rect.position, Vector2(2.0, rect.size.y)), accent, true)
	hud_draw_node.draw_rect(Rect2(rect.position + Vector2(rect.size.x - 2.0, 0.0), Vector2(2.0, rect.size.y)), accent, true)

func _draw_bottom_player_bars(x: float, health_y: float, player_index: int, current_texture: Texture2D, delayed_texture: Texture2D, special_texture: Texture2D) -> void:
	var health_frame_rect := Rect2(x, health_y, 64.0, 6.0)
	hud_draw_node.draw_texture_rect_region(HEALTH_FRAME, health_frame_rect, Rect2(0.0, 6.0, 16.0, 4.0))
	var health_fill_rect := Rect2(x + 4.0, health_y + 1.5, 56.0, 3.0)
	_draw_health_fill(delayed_texture, health_fill_rect, float(delayed_player_lives[player_index]) / float(MAX_PLAYER_HEALTH))
	_draw_health_fill(current_texture, health_fill_rect, float(player_lives[player_index]) / float(MAX_PLAYER_HEALTH))
	var special_y := health_y + 32.0
	hud_draw_node.draw_texture_rect_region(HEALTH_FRAME, Rect2(x, special_y, 64.0, 6.0), Rect2(0.0, 6.0, 16.0, 4.0))
	var special_ratio := float(special_charges[player_index]) / float(MAX_SPECIAL_CHARGES)
	_draw_health_fill(special_texture, Rect2(x + 4.0, special_y + 1.5, 56.0, 3.0), special_ratio)

func _build_bottom_hud() -> void:
	hud_layer = CanvasLayer.new()
	hud_layer.layer = 10
	add_child(hud_layer)

	hud_draw_node = Node2D.new()
	hud_draw_node.z_index = 0
	hud_draw_node.draw.connect(_on_hud_draw)
	hud_layer.add_child(hud_draw_node)

	for player_index in range(2):
		var is_player_two: bool = player_index == 1
		var portrait_frame := Sprite2D.new()
		portrait_frame.texture = HUD_PORTRAIT_FRAME
		portrait_frame.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		portrait_frame.scale = Vector2(3.0, 3.0)
		portrait_frame.position = Vector2(48.0, 668.0) if not is_player_two else Vector2(912.0, 668.0)
		portrait_frame.z_index = 1
		hud_layer.add_child(portrait_frame)
		if is_player_two:
			player2_hud_sprites.append(portrait_frame)

		var portrait := _create_hud_portrait(player_index)
		portrait.position = portrait_frame.position
		portrait.z_index = 1
		hud_layer.add_child(portrait)
		portrait_sprites.append(portrait)
		if is_player_two:
			player2_hud_sprites.append(portrait)

		_build_stock_life_icons(player_index)

		var selected_ship := players[player_index].get_node("ShipSprite") as Sprite2D
		var hud_ship := Sprite2D.new()
		hud_ship.texture = selected_ship.texture
		hud_ship.hframes = 3
		hud_ship.frame = 1
		hud_ship.scale = Vector2(4.0, 4.0)
		hud_ship.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		hud_ship.position = Vector2(293.0, 676.0) if not is_player_two else Vector2(667.0, 676.0)
		hud_ship.z_index = 1
		hud_layer.add_child(hud_ship)
		hud_ship_sprites.append(hud_ship)
		hud_ship_base_positions.append(hud_ship.position)
		if is_player_two:
			player2_hud_sprites.append(hud_ship)

		var shot := _create_hud_shot(player_index)
		shot.position = Vector2(400.0, 668.0) if not is_player_two else Vector2(560.0, 668.0)
		shot.z_index = 1
		hud_layer.add_child(shot)
		shot_sprites.append(shot)
		if is_player_two:
			player2_hud_sprites.append(shot)
	for sprite in player2_hud_sprites:
		sprite.visible = SelectionState.player2_enabled

func _build_stock_life_icons(player_index: int) -> void:
	var is_player_two: bool = player_index == 1
	var selected_ship := players[player_index].get_node("ShipSprite") as Sprite2D
	for icon_index in range(MAX_VISIBLE_STOCK_LIVES):
		var row: int = icon_index / 3
		var column: int = icon_index % 3
		var icon := Sprite2D.new()
		icon.texture = selected_ship.texture
		icon.hframes = 3
		icon.frame = 1
		icon.scale = Vector2(STOCK_LIFE_ICON_SCALE, STOCK_LIFE_ICON_SCALE)
		icon.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		# The icons occupy the red-marked middle slot; the pilot portrait stays at the panel edge.
		var x := 176.0 + float(column) * 20.0
		if is_player_two:
			x = VIEW_SIZE.x - x
		icon.position = Vector2(x, 646.0 + float(row) * 22.0)
		icon.z_index = 1
		hud_layer.add_child(icon)
		stock_life_icons[player_index].append(icon)
		if is_player_two:
			player2_hud_sprites.append(icon)

func _update_stock_life_icons() -> void:
	for player_index in range(stock_life_icons.size()):
		var count: int = vida_p1 if player_index == 0 else vida_p2
		for icon_index in range(stock_life_icons[player_index].size()):
			var icon: Sprite2D = stock_life_icons[player_index][icon_index]
			icon.visible = icon_index < clampi(count, 0, MAX_VISIBLE_STOCK_LIVES) and (player_index == 0 or SelectionState.player2_enabled)

func set_stock_lives(player_index: int, amount: int) -> void:
	if player_index < 0 or player_index > 1:
		return
	if player_index == 0:
		vida_p1 = maxi(0, amount)
	else:
		vida_p2 = maxi(0, amount)
	_update_stock_life_icons()

func _create_hud_portrait(player_index: int) -> AnimatedSprite2D:
	var frames := SpriteFrames.new()
	frames.add_animation("idle")
	frames.set_animation_loop("idle", true)
	frames.set_animation_speed("idle", 1.0)
	frames.add_animation("damage")
	frames.set_animation_loop("damage", false)
	frames.set_animation_speed("damage", 8.0)
	var folder := SelectionState.get_player_character(player_index).capitalize()
	for frame_index in range(5):
		var texture_path := PORTRAIT_FRAME_PATH % [player_index + 1, folder, frame_index]
		var portrait_texture := load(texture_path) as Texture2D
		if frame_index == 0:
			frames.add_frame("idle", portrait_texture)
		frames.add_frame("damage", portrait_texture)
	var portrait := AnimatedSprite2D.new()
	portrait.sprite_frames = frames
	portrait.animation = "idle"
	portrait.frame = 0
	portrait.scale = Vector2(3.0, 3.0)
	portrait.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	portrait.animation_finished.connect(_on_hud_portrait_animation_finished.bind(player_index))
	return portrait

func _create_hud_shot(_player_index: int) -> AnimatedSprite2D:
	var frames := SpriteFrames.new()
	frames.remove_animation("default")
	for tier in range(1, 5):
		var anim_name := "tiro%d" % tier
		frames.add_animation(anim_name)
		frames.set_animation_loop(anim_name, true)
		frames.set_animation_speed(anim_name, 10.0)
		for frame_index in range(8):
			var texture_path := "res://Assets/Sprites/AnimationFrames/Tiro%d/Animation2/%03d.png" % [tier, frame_index]
			frames.add_frame(anim_name, load(texture_path) as Texture2D)
	var shot := AnimatedSprite2D.new()
	shot.sprite_frames = frames
	shot.animation = "tiro1"
	shot.scale = Vector2(3.0, 3.0)
	shot.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	shot.play("tiro1")
	return shot


func _update_hud_shot_visual(player_index: int) -> void:
	if player_index < 0 or player_index >= shot_sprites.size():
		return
	var shot := shot_sprites[player_index]
	if not is_instance_valid(shot):
		return
	var tier: int = clampi(player_weapon_tiers[player_index], 1, 4)
	var anim_name := "tiro%d" % tier
	shot.scale = Vector2(1.8, 1.8) if tier == 4 else Vector2(3.0, 3.0)
	shot.play(anim_name)

func _on_hud_portrait_animation_finished(player_index: int) -> void:
	var portrait := portrait_sprites[player_index]
	if portrait.animation == "damage":
		portrait.play("idle")
		portrait.frame = 0

func _play_portrait_damage(player_index: int) -> void:
	if player_index >= 0 and player_index < portrait_sprites.size():
		portrait_sprites[player_index].play("damage")
		hud_ship_shake_timers[player_index] = 0.38

func _update_hud_ship_shake(delta: float) -> void:
	for player_index in range(hud_ship_sprites.size()):
		hud_ship_shake_timers[player_index] = maxf(0.0, hud_ship_shake_timers[player_index] - delta)
		if hud_ship_shake_timers[player_index] > 0.0:
			var elapsed: float = 0.38 - float(hud_ship_shake_timers[player_index])
			var shake := Vector2(sin(elapsed * 95.0) * 3.0, cos(elapsed * 73.0) * 1.5)
			hud_ship_sprites[player_index].position = hud_ship_base_positions[player_index] + shake
		else:
			hud_ship_sprites[player_index].position = hud_ship_base_positions[player_index]

func _draw_health_fill(texture: Texture2D, inner_rect: Rect2, ratio: float) -> void:
	var clamped_ratio := clampf(ratio, 0.0, 1.0)
	if clamped_ratio <= 0.0:
		return
	var fill_width := 14.0 * clamped_ratio
	var destination := Rect2(inner_rect.position, Vector2(inner_rect.size.x * clamped_ratio, inner_rect.size.y))
	hud_draw_node.draw_texture_rect_region(texture, destination, Rect2(1.0, 7.0, fill_width, 2.0))

func _draw_message(title: String, subtitle: String) -> void:
	hud_draw_node.draw_rect(Rect2(0, 0, VIEW_SIZE.x, VIEW_SIZE.y), Color(0.01, 0.03, 0.08, 0.72))
	hud_draw_node.draw_string(ThemeDB.fallback_font, Vector2(0, 330), title, HORIZONTAL_ALIGNMENT_CENTER, int(VIEW_SIZE.x), 30, Color("ffffff"))
	hud_draw_node.draw_string(ThemeDB.fallback_font, Vector2(36, 365), subtitle, HORIZONTAL_ALIGNMENT_CENTER, 408, 13, Color("b8e6ff"))

func _update_window_title() -> void:
	get_window().title = "Omega Squad - Vertical Shooter%s" % (SelectionState.tr_text("hud_window_paused") if get_tree().paused else "")

func _apply_selected_ships() -> void:
	for player_index in range(players.size()):
		var ship_id := SelectionState.get_player_ship(player_index)
		var player := players[player_index]
		var ship_sprite := player.get_node("ShipSprite") as Sprite2D
		ship_sprite.texture = load("res://Assets/Sprites/CharacterAndShipSheets/ship%s.png" % ship_id) as Texture2D
		ship_sprite.frame = 1
		# Fire sprites are aligned to the red engine markers on each ship sheet.
		# These are top-left positions in the ship frame's local pixel grid,
		# converted to the game's 4x pixel scale.
		var anchor_y := 8.0
		match ship_id:
			"green": anchor_y = 12.0
			"gray": anchor_y = 8.0
			"purple": anchor_y = 8.0
			"orange": anchor_y = 6.0
			"red": anchor_y = 10.0
		player.set("thruster_left_anchor", Vector2(-4.0, anchor_y))
		player.set("thruster_right_anchor", Vector2(0.0, anchor_y))
		player.set("thruster_idle_offset", Vector2.ZERO)
		player.set("thruster_moving_offset", Vector2.ZERO)
		# Red's two red engine pixels stay centered in all three frames; the
		# other ships move their marker pair one source pixel when tilting.
		var turn_offset := Vector2.ZERO if ship_id == "red" else Vector2(-4.0, 0.0)
		player.set("invert_turn_frames", true)
		player.set("thruster_left_turn_offset", turn_offset)
		player.set("thruster_right_turn_offset", -turn_offset)
		if player_index == 1 and not SelectionState.player2_enabled:
			player.visible = false
			player_positions[player_index] = Vector2(-1000.0, -1000.0)

func _on_enemy_fired_bullet(bullet: Node2D) -> void:
	enemy_bullets.append(bullet)

func _update_enemy_bullets() -> void:
	for i in range(enemy_bullets.size() - 1, -1, -1):
		var eb: Node2D = enemy_bullets[i]
		if not is_instance_valid(eb):
			enemy_bullets.remove_at(i)
		elif eb.position.y < -24.0 or eb.position.y > VIEW_SIZE.y + 24.0:
			eb.queue_free()
			enemy_bullets.remove_at(i)

func _apply_player_damage(player_index: int, damage_amount: int = ENEMY_DAMAGE_TO_PLAYER) -> void:
	var hit_pos: Vector2 = player_positions[player_index]
	player_lives[player_index] = maxi(0, player_lives[player_index] - damage_amount)
	health_trail_timers[player_index] = HEALTH_TRAIL_DELAY
	_play_portrait_damage(player_index)
	effects.append({"position": hit_pos, "time": 0.35, "radius": 24.0})

	if player_lives[player_index] <= 0:
		_play_sfx(PLAYER_DEATH_SFX, -1.5)
		var current_stock: int = vida_p1 if player_index == 0 else vida_p2
		if current_stock > 0:
			set_stock_lives(player_index, current_stock - 1)
			player_lives[player_index] = MAX_PLAYER_HEALTH
			delayed_player_lives[player_index] = float(MAX_PLAYER_HEALTH)
			health_trail_timers[player_index] = 0.0
			var spawn_pos := Vector2(360.0, 600.0) if player_index == 0 else Vector2(600.0, 600.0)
			players[player_index].position = spawn_pos
			player_positions[player_index] = spawn_pos
			players[player_index].visible = true
			player_invulnerability[player_index] = 4.0
			return
	else:
		player_invulnerability[player_index] = 1.2
		return

	_check_game_over()

func _spawn_enemy_3_line() -> void:
	var line_x := randf_range(40.0, VIEW_SIZE.x - 40.0)
	for idx in range(ENEMY_3_QUEUE_COUNT):
		var e3 := ENEMY_3_SCENE.instantiate() as Node2D
		e3.position = Vector2(line_x, ENEMY_SPAWN_Y - float(idx) * ENEMY_3_SPACING_Y)
		add_child(e3)
		enemies.append(e3)

func _spawn_enemy_4_squad() -> void:
	var base_x := randf_range(85.0, VIEW_SIZE.x - 45.0)
	var offsets := [
		Vector2(0.0, 0.0),
		Vector2(-ENEMY_4_SPACING_X, 0.0),
		Vector2(0.0, -ENEMY_4_SPACING_Y),
		Vector2(-ENEMY_4_SPACING_X, -ENEMY_4_SPACING_Y),
	]
	for off in offsets:
		var e4 := ENEMY_4_SCENE.instantiate() as Node2D
		e4.position = Vector2(base_x + off.x, ENEMY_SPAWN_Y + off.y)
		add_child(e4)
		enemies.append(e4)

func _spawn_enemy_5() -> void:
	var e5 := ENEMY_5_SCENE.instantiate() as Node2D
	e5.position = Vector2(randf_range(185.0, VIEW_SIZE.x - 185.0), ENEMY_SPAWN_Y)
	if e5.has_signal("fired_bullet"):
		e5.connect("fired_bullet", _on_enemy_fired_bullet)
	add_child(e5)
	enemies.append(e5)


func _play_player_shot_sfx(tier: int) -> void:
	var stream: AudioStream = PLAYER_SHOT_SFX
	match tier:
		2:
			stream = PLAYER_SHOT_2_SFX
		3:
			stream = PLAYER_SHOT_3_SFX
		4:
			stream = PLAYER_SHOT_4_SFX
	_play_sfx(stream, -10.0)

func _play_sfx(stream: AudioStream, vol_db: float = -4.0, pitch: float = 1.0) -> void:
	var player := AudioStreamPlayer.new()
	player.stream = stream
	player.bus = &"SFX"
	player.volume_db = vol_db
	player.pitch_scale = pitch
	add_child(player)
	player.finished.connect(player.queue_free)
	player.play()
