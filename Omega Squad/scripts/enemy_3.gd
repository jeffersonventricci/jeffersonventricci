extends Node2D

@export var speed: float = 255.0
@export var hp: int = 3
var last_hit_player_index: int = 0

func _process(delta: float) -> void:
	if get_tree().paused:
		return
	position.y += speed * delta

func take_hit(player_index: int = 0) -> void:
	take_damage(1, player_index)

func take_damage(amount: int, player_index: int = 0) -> void:
	last_hit_player_index = player_index
	hp = maxi(0, hp - amount)

func destroy(player_index: int = 0) -> void:
	last_hit_player_index = player_index
	hp = 0

func is_destroyed() -> bool:
	return hp <= 0
