extends Node2D

signal beam_started

const CHARGE_SFX := preload("res://Assets/Audio/SFX/lola_charge_16bit.wav")
const BEAM_SFX := preload("res://Assets/Audio/SFX/lola_beam_16bit.wav")

enum Phase { CHARGE, PROJECTILE, DONE }

@export var charge_duration: float = 0.35
@export var speed: float = 380.0
@export var owner_player_index: int = 0
@export var damage: int = 10

var hit_enemy_ids: Array[int] = []
var _phase: int = Phase.CHARGE
var _timer: float = 0.0
var _elapsed: float = 0.0

@onready var charge_orb: Sprite2D = $ChargeOrb
@onready var beam_sprite: AnimatedSprite2D = $BeamSprite


func _ready() -> void:
	_timer = charge_duration
	var add_mat := CanvasItemMaterial.new()
	add_mat.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD

	if charge_orb != null:
		charge_orb.material = add_mat
		charge_orb.visible = true
	if beam_sprite != null:
		beam_sprite.material = add_mat
		beam_sprite.visible = false

	var particles := CPUParticles2D.new()
	particles.material = add_mat
	particles.amount = 22
	particles.lifetime = 0.35
	particles.local_coords = false
	particles.emission_shape = CPUParticles2D.EMISSION_SHAPE_SPHERE
	particles.emission_sphere_radius = 14.0
	particles.spread = 180.0
	particles.initial_velocity_min = 25.0
	particles.initial_velocity_max = 70.0
	particles.gravity = Vector2.ZERO
	particles.scale_amount_min = 2.5
	particles.scale_amount_max = 4.5
	particles.color = Color(0.25, 0.95, 1.0, 0.95)
	add_child(particles)
	_play_sfx(CHARGE_SFX, -3.0)


func _process(delta: float) -> void:
	if get_tree().paused:
		return
	_elapsed += delta

	if _phase == Phase.CHARGE:
		_timer -= delta
		if charge_orb != null:
			charge_orb.rotation += 14.0 * delta
			var s := 3.0 + 0.6 * absf(sin(_elapsed * 18.0))
			charge_orb.scale = Vector2(s, s)
		if _timer <= 0.0:
			_launch_projectile()
	elif _phase == Phase.PROJECTILE:
		position.y -= speed * delta
		var pulse := 0.8 + 0.2 * absf(sin(_elapsed * 26.0))
		modulate = Color(0.65, 1.0, 1.0, pulse)
		if position.y < -140.0:
			_phase = Phase.DONE


func _launch_projectile() -> void:
	_phase = Phase.PROJECTILE
	if charge_orb != null:
		charge_orb.visible = false
	if beam_sprite != null:
		beam_sprite.visible = true
		beam_sprite.play("default")
	_play_sfx(BEAM_SFX, -2.0)
	beam_started.emit()


func is_beam() -> bool:
	return false


func is_expired() -> bool:
	return _phase == Phase.DONE


func has_hit_enemy(enemy_id: int) -> bool:
	return hit_enemy_ids.has(enemy_id)


func register_enemy_hit(enemy_id: int) -> void:
	if not hit_enemy_ids.has(enemy_id):
		hit_enemy_ids.append(enemy_id)


func _play_sfx(stream: AudioStream, vol_db: float = -3.0) -> void:
	var player := AudioStreamPlayer.new()
	player.stream = stream
	player.bus = &"SFX"
	player.volume_db = vol_db
	add_child(player)
	player.finished.connect(player.queue_free)
	player.play()
