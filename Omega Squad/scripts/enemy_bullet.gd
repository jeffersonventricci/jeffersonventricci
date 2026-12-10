extends Node2D

@export var speed: float = 260.0
@export var damage: int = 2

func _process(delta: float) -> void:
	if get_tree().paused:
		return
	position.y += speed * delta
