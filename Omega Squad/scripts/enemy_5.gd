extends Node2D

signal fired_bullet(bullet: Node2D)

const ENEMY_BULLET_SCENE := preload("res://scenes/projectiles/enemy_bullet.tscn")

@export var speed: float = 130.0
@export var hp: int = 4
@export var contact_damage: int = 3
@export var bullet_damage: int = 3
@export var shoot_interval: float = 1.0
@export var zig_zag_amplitude: float = 135.0
@export var zig_zag_frequency: float = 3.2
@export var min_x: float = 40.0
@export var max_x: float = 920.0
@export var bullet_spawn_offset: Vector2 = Vector2(0.0, 20.0)

var last_hit_player_index: int = 0
var _base_x: float = 480.0
var _elapsed: float = 0.0
var _shoot_timer: float = 0.0


func _ready() -> void:
	_base_x = clampf(position.x, min_x + zig_zag_amplitude, max_x - zig_zag_amplitude)
	_shoot_timer = shoot_interval


func _process(delta: float) -> void:
	if get_tree().paused:
		return
	_elapsed += delta
	position.y += speed * delta
	position.x = clampf(_base_x + sin(_elapsed * zig_zag_frequency) * zig_zag_amplitude, min_x, max_x)

	if position.y > 0.0 and position.y < 680.0:
		_shoot_timer -= delta
		if _shoot_timer <= 0.0:
			_shoot_timer = shoot_interval
			_fire_projectile()


func _fire_projectile() -> void:
	if get_parent() == null:
		return
	var bullet := ENEMY_BULLET_SCENE.instantiate() as Node2D
	if bullet == null:
		return
	bullet.position = position + bullet_spawn_offset
	bullet.set("damage", bullet_damage)
	get_parent().add_child(bullet)
	fired_bullet.emit(bullet)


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
