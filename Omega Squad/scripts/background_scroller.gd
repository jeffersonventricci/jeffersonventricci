extends Node2D

const SEGMENT_OVERLAP := 1.0
const STARS_PER_SEGMENT := 112
const SCREEN_WIDTH := 960.0

@export_range(1.0, 300.0, 1.0) var scroll_speed: float = 72.0

@onready var segments: Array[Node2D] = [$SegmentA, $SegmentB, $SegmentC]
@onready var background_sprite: Sprite2D = $SegmentA/Background

var segment_height: float
var stars: Array[Dictionary] = []
var twinkle_elapsed := 0.0

func _ready() -> void:
	z_index = -100
	segment_height = background_sprite.texture.get_height() * background_sprite.scale.y
	for idx in range(segments.size()):
		segments[idx].position.y = -float(idx) * (segment_height - SEGMENT_OVERLAP)
	_generate_stars()

func _generate_stars() -> void:
	var rng := RandomNumberGenerator.new()
	rng.randomize()

	var star_textures := [
		_create_dot_texture(),
		_create_plus_texture(),
		_create_asterisk_texture(),
	]

	var add_mat := CanvasItemMaterial.new()
	add_mat.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD

	for segment in segments:
		# Garante que TANTO o fundo esquerdo quanto o direito fiquem atrás das estrelas
		var bg_left := segment.get_node_or_null("Background") as Sprite2D
		if bg_left != null:
			bg_left.z_index = -10

		var bg_right := segment.get_node_or_null("BackgroundRight") as Sprite2D
		if bg_right != null:
			bg_right.z_index = -10

		for i in range(STARS_PER_SEGMENT):
			var star := Sprite2D.new()
			var tex_index := rng.randi_range(0, star_textures.size() - 1)
			star.texture = star_textures[tex_index]
			star.material = add_mat
			star.z_index = -5

			# Espalha de ponta a ponta nos 960px de largura e nos 768px de altura do segmento
			var local_x := rng.randf_range(8.0, SCREEN_WIDTH - 8.0)
			var local_y := rng.randf_range(6.0, segment_height - 6.0)
			star.position = Vector2(local_x, local_y)

			var star_scale := rng.randf_range(1.2, 2.2)
			star.scale = Vector2(star_scale, star_scale)

			var tint_choice := rng.randi_range(0, 2)
			var base_color := Color(1.0, 1.0, 1.0, 1.0)
			if tint_choice == 1:
				base_color = Color(0.75, 0.9, 1.0, 1.0)
			elif tint_choice == 2:
				base_color = Color(1.0, 0.95, 0.78, 1.0)

			segment.add_child(star)
			stars.append({
				"sprite": star,
				"color": base_color,
				"speed": rng.randf_range(1.8, 4.5),
				"phase": rng.randf_range(0.0, TAU),
			})

func _create_dot_texture() -> ImageTexture:
	var img := Image.create(2, 2, false, Image.FORMAT_RGBA8)
	img.fill(Color.WHITE)
	return ImageTexture.create_from_image(img)

func _create_plus_texture() -> ImageTexture:
	var img := Image.create(5, 5, false, Image.FORMAT_RGBA8)
	img.fill(Color(0, 0, 0, 0))
	var tip := Color(1, 1, 1, 0.45)
	var mid := Color(1, 1, 1, 0.85)
	var core := Color(1, 1, 1, 1.0)

	img.set_pixel(2, 0, tip)
	img.set_pixel(2, 1, mid)
	img.set_pixel(2, 2, core)
	img.set_pixel(2, 3, mid)
	img.set_pixel(2, 4, tip)

	img.set_pixel(0, 2, tip)
	img.set_pixel(1, 2, mid)
	img.set_pixel(3, 2, mid)
	img.set_pixel(4, 2, tip)

	return ImageTexture.create_from_image(img)

func _create_asterisk_texture() -> ImageTexture:
	var img := Image.create(5, 5, false, Image.FORMAT_RGBA8)
	img.fill(Color(0, 0, 0, 0))
	var diag := Color(1, 1, 1, 0.5)
	var axis := Color(1, 1, 1, 0.85)
	var core := Color(1, 1, 1, 1.0)

	img.set_pixel(2, 0, axis)
	img.set_pixel(2, 1, axis)
	img.set_pixel(2, 2, core)
	img.set_pixel(2, 3, axis)
	img.set_pixel(2, 4, axis)
	img.set_pixel(0, 2, axis)
	img.set_pixel(1, 2, axis)
	img.set_pixel(3, 2, axis)
	img.set_pixel(4, 2, axis)

	img.set_pixel(1, 1, diag)
	img.set_pixel(3, 1, diag)
	img.set_pixel(1, 3, diag)
	img.set_pixel(3, 3, diag)

	return ImageTexture.create_from_image(img)

func _process(delta: float) -> void:
	if get_tree().paused:
		return

	twinkle_elapsed += delta
	_update_stars_twinkle()

	var viewport_height := get_viewport_rect().size.y
	for segment in segments:
		segment.position.y += scroll_speed * delta
	for segment in segments:
		if segment.position.y >= viewport_height:
			var top_y := segment.position.y
			for other in segments:
				if other != segment and other.position.y < top_y:
					top_y = other.position.y
			segment.position.y = top_y - segment_height + SEGMENT_OVERLAP

func _update_stars_twinkle() -> void:
	for star_data in stars:
		var star: Sprite2D = star_data["sprite"]
		if not is_instance_valid(star):
			continue
		var wave := 0.5 + 0.5 * sin(twinkle_elapsed * star_data["speed"] + star_data["phase"])
		var alpha := lerpf(0.15, 0.98, wave)
		var brightness := lerpf(0.65, 1.4, wave)
		var c: Color = star_data["color"]
		star.modulate = Color(c.r * brightness, c.g * brightness, c.b * brightness, alpha)