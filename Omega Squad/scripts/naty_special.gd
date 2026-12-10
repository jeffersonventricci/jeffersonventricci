extends Node2D

enum State { FLYING, ATTACHED, EXPLODING, DONE }

const CLICK_SFX := preload("res://Assets/Audio/SFX/special_click_16bit.wav")
const EXPLOSION_SFX := preload("res://Assets/Audio/SFX/special_explosion_16bit.wav")


@export var speed: float = 340.0
@export var rotation_speed: float = 18.0
@export var fuse_duration: float = 1.0
@export var explosion_radius: float = 150.0
@export var owner_player_index: int = 0
@export var damage: int = 4

var hit_enemy_ids: Array[int] = []
var _state: int = State.FLYING
var _stuck_enemy: Node2D = null
var _fuse_timer: float = 0.0
var _pulse_elapsed: float = 0.0

@onready var anim_sprite: AnimatedSprite2D = $AnimatedSprite2D
var _trail_particles: CPUParticles2D
var _add_mat: CanvasItemMaterial


func _ready() -> void:
	_add_mat = CanvasItemMaterial.new()
	_add_mat.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD

	if anim_sprite != null:
		anim_sprite.material = _add_mat
		anim_sprite.play("default")
		anim_sprite.animation_finished.connect(_on_animation_finished)

	_trail_particles = CPUParticles2D.new()
	_trail_particles.material = _add_mat
	_trail_particles.amount = 20
	_trail_particles.lifetime = 0.35
	_trail_particles.local_coords = false
	_trail_particles.emission_shape = CPUParticles2D.EMISSION_SHAPE_SPHERE
	_trail_particles.emission_sphere_radius = 12.0
	_trail_particles.spread = 180.0
	_trail_particles.initial_velocity_min = 20.0
	_trail_particles.initial_velocity_max = 60.0
	_trail_particles.gravity = Vector2.ZERO
	_trail_particles.scale_amount_min = 2.5
	_trail_particles.scale_amount_max = 4.5
	_trail_particles.color = Color(1.0, 0.55, 0.15, 0.95)
	add_child(_trail_particles)
	_play_sfx(CLICK_SFX, -2.0)


func _process(delta: float) -> void:
	if get_tree().paused:
		return
	_pulse_elapsed += delta

	match _state:
		State.FLYING:
			position.y -= speed * delta
			if anim_sprite != null:
				anim_sprite.rotation += rotation_speed * delta
			var pulse := 0.78 + 0.22 * absf(sin(_pulse_elapsed * 20.0))
			modulate = Color(1.0, 0.78, 0.45, pulse)
			if position.y < -32.0:
				_state = State.DONE
		State.ATTACHED:
			if is_instance_valid(_stuck_enemy):
				position = _stuck_enemy.position
			else:
				_trigger_explosion()
				return
			_fuse_timer -= delta
			var blink := 0.7 + 0.3 * absf(sin(_pulse_elapsed * 28.0))
			modulate = Color(1.0, 0.75 + 0.25 * blink, 0.65, 1.0)
			if _fuse_timer <= 0.0:
				_trigger_explosion()
		State.EXPLODING:
			if is_instance_valid(_stuck_enemy):
				position = _stuck_enemy.position
			modulate = Color(1.0, 1.0, 1.0, 1.0)


func is_sticky_flying() -> bool:
	return _state == State.FLYING


func can_deal_explosion_damage() -> bool:
	return _state == State.EXPLODING


func get_explosion_radius() -> float:
	return explosion_radius


func attach_to_enemy(enemy: Node2D) -> void:
	if _state != State.FLYING:
		return
	_state = State.ATTACHED
	_stuck_enemy = enemy
	_fuse_timer = fuse_duration
	if anim_sprite != null:
		anim_sprite.rotation = 0.0


func _trigger_explosion() -> void:
	if _state == State.EXPLODING or _state == State.DONE:
		return
	_state = State.EXPLODING
	if _trail_particles != null:
		_trail_particles.emitting = false
	if anim_sprite != null:
		anim_sprite.rotation = 0.0
		anim_sprite.scale = Vector2(6.5, 6.5)
		anim_sprite.play("explosao")
	_spawn_explosion_burst()
	_play_sfx(EXPLOSION_SFX, -1.5)


func _spawn_explosion_burst() -> void:
	var burst := CPUParticles2D.new()
	burst.material = _add_mat
	burst.one_shot = true
	burst.explosiveness = 0.95
	burst.amount = 42
	burst.lifetime = 0.55
	burst.emission_shape = CPUParticles2D.EMISSION_SHAPE_SPHERE
	burst.emission_sphere_radius = 16.0
	burst.spread = 180.0
	burst.initial_velocity_min = 60.0
	burst.initial_velocity_max = 180.0
	burst.gravity = Vector2.ZERO
	burst.scale_amount_min = 3.5
	burst.scale_amount_max = 7.0
	burst.color = Color(1.0, 0.5, 0.1, 0.95)
	add_child(burst)
	burst.emitting = true




func _on_animation_finished() -> void:
	if _state == State.EXPLODING:
		_state = State.DONE


func is_expired() -> bool:
	return _state == State.DONE


func has_hit_enemy(enemy_id: int) -> bool:
	return hit_enemy_ids.has(enemy_id)


func register_enemy_hit(enemy_id: int) -> void:
	if not hit_enemy_ids.has(enemy_id):
		hit_enemy_ids.append(enemy_id)


func _play_sfx(stream: AudioStream, vol_db: float = -2.0) -> void:
	var player := AudioStreamPlayer.new()
	player.stream = stream
	player.bus = &"SFX"
	player.volume_db = vol_db
	add_child(player)
	player.finished.connect(player.queue_free)
	player.play()
