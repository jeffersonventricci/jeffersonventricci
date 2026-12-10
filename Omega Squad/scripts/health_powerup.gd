extends Node2D

@export var horizontal_speed: float = 110.0
@export var vertical_amplitude: float = 110.0
@export var vertical_frequency: float = 3.2
@export var min_y: float = 60.0
@export var max_y: float = 620.0

var move_dir: int = 1
var _base_y: float = 380.0
var _time: float = 0.0
var _collected: bool = false
var _expired: bool = false

@onready var anim_sprite: AnimatedSprite2D = $AnimatedSprite2D


func _ready() -> void:
	_base_y = clampf(position.y, min_y + 40.0, max_y - 40.0)
	if anim_sprite != null:
		anim_sprite.play("default")
		anim_sprite.animation_finished.connect(_on_animation_finished)


func _process(delta: float) -> void:
	if get_tree().paused or _expired:
		return
	_time += delta
	if _collected:
		return

	# Movimento fluido com onda senoidal ampla para cima e para baixo
	position.x += float(move_dir) * horizontal_speed * delta
	position.y = clampf(_base_y + sin(_time * vertical_frequency) * vertical_amplitude, min_y, max_y)

	if (move_dir > 0 and position.x > 1010.0) or (move_dir < 0 and position.x < -50.0):
		_expired = true


func can_collect() -> bool:
	return not _collected and not _expired


func collect() -> void:
	if _collected:
		return
	_collected = true
	if anim_sprite != null:
		anim_sprite.play("explosao")
	else:
		_expired = true


func _on_animation_finished() -> void:
	if _collected:
		_expired = true


func is_expired() -> bool:
	return _expired
