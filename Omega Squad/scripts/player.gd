extends Node2D

const PLAYER_SPEED := 320.0
const PLAYER_MARGIN_X := 20.0
const PLAYER_MARGIN_TOP := 112.0
const PLAYER_MARGIN_BOTTOM := 120.0
const SHIP_PIXEL_SCALE := 4.0

@export var input_prefix: StringName = &"p1"
@export var thruster_left_anchor := Vector2(-4.0, 8.0)
@export var thruster_right_anchor := Vector2(0.0, 8.0)
@export var thruster_idle_offset := Vector2.ZERO
@export var thruster_moving_offset := Vector2.ZERO
@export var thruster_left_turn_offset := Vector2(-4.0, 0.0)
@export var thruster_right_turn_offset := Vector2(4.0, 0.0)
@export var invert_turn_frames: bool = true

@onready var ship_sprite: Sprite2D = $ShipSprite
@onready var left_thruster: AnimatedSprite2D = $ThrusterLeft
@onready var right_thruster: AnimatedSprite2D = $ThrusterRight

func _ready() -> void:
	_set_thruster_offset(0.0, thruster_idle_offset.y)
	left_thruster.play("default")
	right_thruster.play("default")

func move_from_input(delta: float, viewport_size: Vector2) -> void:
	var direction := Input.get_vector("%s_move_left" % input_prefix, "%s_move_right" % input_prefix, "%s_move_up" % input_prefix, "%s_move_down" % input_prefix)
	position += direction * PLAYER_SPEED * delta
	position.x = clampf(position.x, PLAYER_MARGIN_X, viewport_size.x - PLAYER_MARGIN_X)
	position.y = clampf(position.y, PLAYER_MARGIN_TOP, viewport_size.y - PLAYER_MARGIN_BOTTOM)

	if direction.x < -0.05:
		ship_sprite.frame = 0 if invert_turn_frames else 2
		_set_thruster_offset(thruster_left_turn_offset.x + thruster_moving_offset.x, thruster_left_turn_offset.y + thruster_moving_offset.y)
		left_thruster.scale.y = 2.0
		right_thruster.scale.y = 4.0
	elif direction.x > 0.05:
		ship_sprite.frame = 2 if invert_turn_frames else 0
		_set_thruster_offset(thruster_right_turn_offset.x + thruster_moving_offset.x, thruster_right_turn_offset.y + thruster_moving_offset.y)
		left_thruster.scale.y = 4.0
		right_thruster.scale.y = 2.0
	else:
		ship_sprite.frame = 1
		_set_thruster_offset(0.0, thruster_idle_offset.y)
		left_thruster.scale.y = 4.0
		right_thruster.scale.y = 4.0

func _set_thruster_offset(offset_x: float, idle_offset_y: float = 0.0) -> void:
	var position_offset := Vector2(offset_x, idle_offset_y)
	left_thruster.position = thruster_left_anchor + position_offset
	right_thruster.position = thruster_right_anchor + position_offset
