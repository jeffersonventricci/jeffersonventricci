extends Node2D

enum Phase { FLYING, EXPLODING, DONE }

const CLICK_SFX := preload("res://Assets/Audio/SFX/special_click_16bit.wav")
const EXPLOSION_SFX := preload("res://Assets/Audio/SFX/special_explosion_16bit.wav")

@export var speed: float = 190.0
@export var explosion_radius: float = 155.0
@export var owner_player_index: int = 0
@export var damage: int = 6

var hit_enemy_ids: Array[int] = []
var _phase: int = Phase.FLYING
var _elapsed: float = 0.0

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
	_trail_particles.amount = 22
	_trail_particles.lifetime = 0.38
	_trail_particles.local_coords = false
	_trail_particles.emission_shape = CPUParticles2D.EMISSION_SHAPE_SPHERE
	_trail_particles.emission_sphere_radius = 14.0
	_trail_particles.spread = 180.0
	_trail_particles.initial_velocity_min = 20.0
	_trail_particles.initial_velocity_max = 65.0
	_trail_particles.gravity = Vector2.ZERO
	_trail_particles.scale_amount_min = 3.0
	_trail_particles.scale_amount_max = 5.0
	_trail_particles.color = Color(1.0, 0.55, 0.15, 0.95)
	add_child(_trail_particles)
	_play_sfx(CLICK_SFX, -2.0)


func _process(delta: float) -> void:
	if get_tree().paused:
		return
	_elapsed += delta

	if _phase == Phase.FLYING:
		position.y -= speed * delta
		var pulse := 0.78 + 0.22 * absf(sin(_elapsed * 20.0))
		modulate = Color(1.0, 0.78, 0.45, pulse)
		if position.y < -32.0:
			_phase = Phase.DONE
	elif _phase == Phase.EXPLODING:
		modulate = Color(1.0, 1.0, 1.0, 1.0)


func can_manual_detonate() -> bool:
	return _phase == Phase.FLYING


func trigger_detonation() -> void:
	if _phase != Phase.FLYING:
		return
	_phase = Phase.EXPLODING
	if _trail_particles != null:
		_trail_particles.emitting = false
	if anim_sprite != null:
		anim_sprite.scale = Vector2(7.0, 7.0)
		anim_sprite.play("explosao")
	_spawn_explosion_burst()
	_play_sfx(EXPLOSION_SFX, -1.5)


func _spawn_explosion_burst() -> void:
	var burst := CPUParticles2D.new()
	burst.material = _add_mat
	burst.one_shot = true
	burst.explosiveness = 0.95
	burst.amount = 46
	burst.lifetime = 0.6
	burst.emission_shape = CPUParticles2D.EMISSION_SHAPE_SPHERE
	burst.emission_sphere_radius = 20.0
	burst.spread = 180.0
	burst.initial_velocity_min = 70.0
	burst.initial_velocity_max = 200.0
	burst.gravity = Vector2.ZERO
	burst.scale_amount_min = 4.0
	burst.scale_amount_max = 7.5
	burst.color = Color(1.0, 0.5, 0.1, 0.95)
	add_child(burst)
	burst.emitting = true


func can_deal_explosion_damage() -> bool:
	return _phase == Phase.EXPLODING


func get_explosion_radius() -> float:
	return explosion_radius


func _on_animation_finished() -> void:
	if _phase == Phase.EXPLODING:
		_phase = Phase.DONE


func is_expired() -> bool:
	return _phase == Phase.DONE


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
