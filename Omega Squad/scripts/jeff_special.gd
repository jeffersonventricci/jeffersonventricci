extends Node2D

@export var speed: float = 380.0
@export var rotation_speed: float = 18.0
@export var owner_player_index: int = 0
@export var damage: int = 4

var hit_enemy_ids: Array[int] = []
var pulse_elapsed := 0.0
const JEFF_SFX := preload("res://Assets/Audio/SFX/jeff_special_16bit.wav")
var particles: CPUParticles2D
var sfx_player: AudioStreamPlayer

func _ready() -> void:
	var add_mat := CanvasItemMaterial.new()
	add_mat.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD

	for child in get_children():
		if child is Sprite2D:
			child.material = add_mat

	particles = CPUParticles2D.new()
	particles.material = add_mat
	particles.amount = 24
	particles.lifetime = 0.35
	particles.local_coords = false
	particles.emission_shape = CPUParticles2D.EMISSION_SHAPE_SPHERE
	particles.emission_sphere_radius = 18.0
	particles.direction = Vector2(0.0, 1.0)
	particles.spread = 180.0
	particles.initial_velocity_min = 25.0
	particles.initial_velocity_max = 75.0
	particles.gravity = Vector2.ZERO
	particles.scale_amount_min = 3.0
	particles.scale_amount_max = 5.0
	particles.color = Color(1.0, 0.85, 0.3, 0.95)
	add_child(particles)

	sfx_player = AudioStreamPlayer.new()
	sfx_player.stream = JEFF_SFX
	sfx_player.bus = &"SFX"
	sfx_player.volume_db = -8.0
	add_child(sfx_player)
	sfx_player.finished.connect(sfx_player.queue_free)
	sfx_player.play()

func _process(delta: float) -> void:
	if get_tree().paused:
		return

	pulse_elapsed += delta
	position.y -= speed * delta
	rotation += rotation_speed * delta

	var pulse := 0.75 + 0.25 * absf(sin(pulse_elapsed * 22.0))
	modulate = Color(1.0, 0.95, 0.85, pulse)

func has_hit_enemy(enemy_id: int) -> bool:
	return hit_enemy_ids.has(enemy_id)

func register_enemy_hit(enemy_id: int) -> void:
	if not hit_enemy_ids.has(enemy_id):
		hit_enemy_ids.append(enemy_id)