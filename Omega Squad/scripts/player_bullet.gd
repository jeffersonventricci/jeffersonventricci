extends Node2D

@export var speed: float = 520.0
@export var owner_player_index: int = 0
@export var tier: int = 1
@export var damage: int = 1

@onready var anim_sprite: AnimatedSprite2D = $AnimatedSprite2D


func _ready() -> void:
	_apply_tier_visuals()


func set_weapon_tier(new_tier: int) -> void:
	tier = clampi(new_tier, 1, 4)
	damage = 5 if tier == 4 else tier
	if is_inside_tree():
		_apply_tier_visuals()


func _apply_tier_visuals() -> void:
	if anim_sprite == null:
		return
	var anim_name := "tiro%d" % clampi(tier, 1, 4)
	if anim_sprite.sprite_frames != null and anim_sprite.sprite_frames.has_animation(anim_name):
		anim_sprite.play(anim_name)
	match tier:
		2:
			anim_sprite.scale = Vector2(2.8, 2.8)
		3:
			anim_sprite.scale = Vector2(3.1, 3.1)
		4:
			anim_sprite.scale = Vector2(2.7, 2.7)
		_:
			anim_sprite.scale = Vector2(2.0, 2.0)


func _process(delta: float) -> void:
	if get_tree().paused:
		return
	position.y -= speed * delta
