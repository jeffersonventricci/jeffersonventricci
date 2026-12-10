extends Node

var player1_character := "jeff"
var player1_ship := "orange"
var player2_character := "zeu"
var player2_ship := "gray"
var player2_enabled := false

var language := "pt" # "pt", "en", "es"
var music_volume := 10 # 0..10
var sfx_volume := 10 # 0..10

const TRANSLATIONS := {
	"pt": {
		"title_subtitle": "DEFENSORES DA ÓRBITA",
		"menu_start": "INICIAR",
		"menu_options": "OPÇÕES",
		"menu_exit": "SAIR",
		"title_hint": "Analógico / Setas: navegar   •   A / Enter: confirmar",
		"opt_title": "OPÇÕES",
		"opt_music": "MÚSICA",
		"opt_sfx": "EFEITOS SONOROS",
		"opt_language": "IDIOMA",
		"opt_confirm": "CONFIRMAR",
		"opt_hint": "Esq / Dir: ajustar   •   A / Start: salvar   •   B: voltar sem salvar",
		"lang_pt": "Português",
		"lang_en": "Inglês",
		"lang_es": "Espanhol",
		"skip_prompt": "SEGURE [START] ou [ENTER] • PULAR CENA",
		"speaker_cap": "CAPITÃO",
		"cutscene_1": "Atenção, Esquadrão Ômega. Tenho uma notícia grave: perdemos todo o contato com o Esquadrão Gama no setor externo.",
		"cutscene_2": "Os últimos registros confirmam que eles foram derrotados pela frota invasora. Esses inimigos são muito mais perigosos do que qualquer ameaça que já enfrentamos.",
		"cutscene_3": "Se o Esquadrão Gama caiu, não podemos subestimar a formação deles. A partir de agora, foco total na missão.",
		"cutscene_4": "Pelos dados da caixa-preta, eles atacam em padrões coordenados e usam armaduras reforçadas. Precisaremos mirar nos pontos fracos e economizar energia.",
		"cutscene_5": "D-derrotados...? O Esquadrão Gama era um dos melhores... Será que a gente tem mesmo alguma chance contra eles?",
		"cutscene_6": "Relaxa, Nat! Na pior das hipóteses, a gente vira poeira espacial com estilo. Pelo menos não vai ter que pagar aluguel mês que vem.",
		"cutscene_7": "Sem brincadeiras agora, Jeff. A Terra está logo atrás de nós. Se essa frota passar, não sobra ninguém para segurar o avanço.",
		"cutscene_8": "Nat, seus escudos e armas estão calibrados. Se mantivermos a disciplina tática, conseguimos quebrar o bloqueio deles.",
		"cutscene_9": "T-tá bom... Se formos todos juntos, eu... eu dou o meu melhor para cobrir vocês.",
		"cutscene_10": "É isso aí! Eu cuido das piadas, a Lola cuida da estratégia e o Zeu fica com a cara séria. Combinação invencível.",
		"cutscene_11": "O destino do planeta está em suas mãos, Esquadrão Ômega. Preparem as naves e tragam a vitória para casa!",
		"cs_title": "SELEÇÃO DE ESQUADRÃO",
		"cs_subtitle": "ESCOLHA PERSONAGEM E NAVE",
		"cs_p1_title": "JOGADOR 1   •   CONTROLE",
		"cs_p2_title": "JOGADOR 2   •   TECLADO",
		"cs_active": "SELEÇÃO ATIVA",
		"cs_press_enter": "APERTE ENTER PARA ENTRAR",
		"cs_ready": "PRONTO!",
		"cs_done": "SELEÇÃO CONCLUÍDA",
		"cs_choose_pilot": "ESCOLHA SEU PILOTO",
		"cs_choose_ship": "ESCOLHA SUA NAVE",
		"cs_p1_inst": "Analógico: escolher  |  A: avançar  |  B: voltar",
		"cs_p2_inst": "A/D: escolher  |  Enter: avançar  |  N/B: voltar",
		"cs_footer": "P1: Start confirma e inicia quando estiver pronto   •   P2: Enter entra, confirma e fica pronto",
		"cs_dup_char": "Este piloto já foi escolhido pelo outro jogador.",
		"cs_dup_ship": "Esta nave já foi escolhida pelo outro jogador.",
		"cs_start_both": "APERTE START E ENTER PARA INICIAR O JOGO",
		"cs_start_p1": "APERTE START PARA INICIAR O JOGO",
		"ship_gray": "Cinza",
		"ship_green": "Verde",
		"ship_orange": "Amarela",
		"ship_purple": "Roxa",
		"ship_red": "Vermelha",
		"hud_energy": "ENERGIA",
		"hud_special": "ESPECIAL",
		"hud_laser": "Laser",
		"hud_paused": "PAUSADO",
		"hud_pause_sub": "Pressione Esc ou Start para continuar",
		"hud_gameover": "MISSÃO FRACASSADA",
		"hud_gameover_sub": "Feche e abra o protótipo para jogar novamente",
		"hud_window_paused": " (Pausado)"
	},
	"en": {
		"title_subtitle": "ORBIT DEFENDERS",
		"menu_start": "START",
		"menu_options": "OPTIONS",
		"menu_exit": "EXIT",
		"title_hint": "Stick / Arrows: navigate   •   A / Enter: confirm",
		"opt_title": "OPTIONS",
		"opt_music": "MUSIC",
		"opt_sfx": "SOUND EFFECTS",
		"opt_language": "LANGUAGE",
		"opt_confirm": "CONFIRM",
		"opt_hint": "Left / Right: adjust   •   A / Start: save   •   B: back without saving",
		"lang_pt": "Portuguese",
		"lang_en": "English",
		"lang_es": "Spanish",
		"skip_prompt": "HOLD [START] or [ENTER] • SKIP SCENE",
		"speaker_cap": "CAPTAIN",
		"cutscene_1": "Attention, Omega Squad. I have grave news: we've lost all contact with Gamma Squad in the outer sector.",
		"cutscene_2": "The last logs confirm they were defeated by the invading fleet. These enemies are far more dangerous than anything we have faced before.",
		"cutscene_3": "If Gamma Squad fell, we cannot underestimate their formation. From this moment on, total focus on the mission.",
		"cutscene_4": "According to the black-box data, they attack in coordinated patterns and use reinforced armor. We'll need to target weak points and conserve energy.",
		"cutscene_5": "D-defeated...? Gamma Squad was one of the best... Do we even stand a chance against them?",
		"cutscene_6": "Relax, Nat! Worst-case scenario, we turn into space dust in style. At least we won't have to pay rent next month.",
		"cutscene_7": "No jokes right now, Jeff. Earth is right behind us. If this fleet gets through, nobody is left to stop their advance.",
		"cutscene_8": "Nat, your shields and weapons are calibrated. If we keep tactical discipline, we can break their blockade.",
		"cutscene_9": "A-alright... If we go in together, I'll... I'll do my best to cover you all.",
		"cutscene_10": "That's the spirit! I'll handle the jokes, Lola handles strategy, and Zeu keeps the serious face. Unbeatable combo.",
		"cutscene_11": "The fate of the planet is in your hands, Omega Squad. Prepare your ships and bring victory home!",
		"cs_title": "SQUAD SELECTION",
		"cs_subtitle": "CHOOSE CHARACTER AND SHIP",
		"cs_p1_title": "PLAYER 1   •   CONTROLLER",
		"cs_p2_title": "PLAYER 2   •   KEYBOARD",
		"cs_active": "ACTIVE SELECTION",
		"cs_press_enter": "PRESS ENTER TO JOIN",
		"cs_ready": "READY!",
		"cs_done": "SELECTION COMPLETE",
		"cs_choose_pilot": "CHOOSE YOUR PILOT",
		"cs_choose_ship": "CHOOSE YOUR SHIP",
		"cs_p1_inst": "Stick: choose  |  A: next  |  B: back",
		"cs_p2_inst": "A/D: choose  |  Enter: next  |  N/B: back",
		"cs_footer": "P1: Start confirms and launches when ready   •   P2: Enter joins, confirms and readies",
		"cs_dup_char": "This pilot was already chosen by the other player.",
		"cs_dup_ship": "This ship was already chosen by the other player.",
		"cs_start_both": "PRESS START AND ENTER TO START GAME",
		"cs_start_p1": "PRESS START TO START GAME",
		"ship_gray": "Gray",
		"ship_green": "Green",
		"ship_orange": "Yellow",
		"ship_purple": "Purple",
		"ship_red": "Red",
		"hud_energy": "ENERGY",
		"hud_special": "SPECIAL",
		"hud_laser": "Laser",
		"hud_paused": "PAUSED",
		"hud_pause_sub": "Press Esc or Start to continue",
		"hud_gameover": "MISSION FAILED",
		"hud_gameover_sub": "Close and reopen the prototype to play again",
		"hud_window_paused": " (Paused)"
	},
	"es": {
		"title_subtitle": "DEFENSORES DE LA ÓRBITA",
		"menu_start": "INICIAR",
		"menu_options": "OPCIONES",
		"menu_exit": "SALIR",
		"title_hint": "Stick / Flechas: navegar   •   A / Enter: confirmar",
		"opt_title": "OPCIONES",
		"opt_music": "MÚSICA",
		"opt_sfx": "EFECTOS DE SONIDO",
		"opt_language": "IDIOMA",
		"opt_confirm": "CONFIRMAR",
		"opt_hint": "Izq / Der: ajustar   •   A / Start: guardar   •   B: volver sin guardar",
		"lang_pt": "Portugués",
		"lang_en": "Inglés",
		"lang_es": "Español",
		"skip_prompt": "MANTÉN [START] o [ENTER] • SALTAR ESCENA",
		"speaker_cap": "CAPITÁN",
		"cutscene_1": "Atención, Escuadrón Omega. Tengo una noticia grave: perdimos todo contacto con el Escuadrón Gamma en el sector externo.",
		"cutscene_2": "Los últimos registros confirman que fueron derrotados por la flota invasora. Estos enemigos son mucho más peligrosos que cualquier amenaza que hayamos enfrentado.",
		"cutscene_3": "Si el Escuadrón Gamma cayó, no podemos subestimar su formación. A partir de ahora, enfoque total en la misión.",
		"cutscene_4": "Según los datos de la caja negra, atacan en patrones coordinados y usan blindaje reforzado. Tendremos que apuntar a los puntos débiles y ahorrar energía.",
		"cutscene_5": "¿D-derrotados...? El Escuadrón Gamma era de los mejores... ¿De verdad tenemos alguna oportunidad contra ellos?",
		"cutscene_6": "¡Relájate, Nat! En el peor de los casos, nos volvemos polvo espacial con estilo. Al menos no habrá que pagar el alquiler el mes que viene.",
		"cutscene_7": "Nada de bromas ahora, Jeff. La Tierra está justo detrás de nosotros. Si esta flota pasa, no quedará nadie para detener su avance.",
		"cutscene_8": "Nat, tus escudos y armas están calibrados. Si mantenemos la disciplina táctica, podremos romper su bloqueo.",
		"cutscene_9": "E-está bien... Si vamos todos juntos, yo... yo daré lo mejor para cubrirlos.",
		"cutscene_10": "¡Eso es! Yo me encargo de las bromas, Lola de la estrategia y Zeu de la cara seria. Combinación invencible.",
		"cutscene_11": "El destino del planeta está en sus manos, Escuadrón Omega. ¡Preparen las naves y traigan la victoria a casa!",
		"cs_title": "SELECCIÓN DE ESCUADRÓN",
		"cs_subtitle": "ELIGE PERSONAJE Y NAVE",
		"cs_p1_title": "JUGADOR 1   •   MANDO",
		"cs_p2_title": "JUGADOR 2   •   TECLADO",
		"cs_active": "SELECCIÓN ACTIVA",
		"cs_press_enter": "PULSA ENTER PARA UNIRTE",
		"cs_ready": "¡LISTO!",
		"cs_done": "SELECCIÓN COMPLETA",
		"cs_choose_pilot": "ELIGE TU PILOTO",
		"cs_choose_ship": "ELIGE TU NAVE",
		"cs_p1_inst": "Stick: elegir  |  A: avanzar  |  B: volver",
		"cs_p2_inst": "A/D: elegir  |  Enter: avanzar  |  N/B: volver",
		"cs_footer": "P1: Start confirma e inicia cuando esté listo   •   P2: Enter entra, confirma y queda listo",
		"cs_dup_char": "Este piloto ya fue elegido por el otro jugador.",
		"cs_dup_ship": "Esta nave ya fue elegida por el otro jugador.",
		"cs_start_both": "PULSA START Y ENTER PARA INICIAR EL JUEGO",
		"cs_start_p1": "PULSA START PARA INICIAR EL JUEGO",
		"ship_gray": "Gris",
		"ship_green": "Verde",
		"ship_orange": "Amarilla",
		"ship_purple": "Púrpura",
		"ship_red": "Roja",
		"hud_energy": "ENERGÍA",
		"hud_special": "ESPECIAL",
		"hud_laser": "Láser",
		"hud_paused": "PAUSADO",
		"hud_pause_sub": "Pulsa Esc o Start para continuar",
		"hud_gameover": "MISIÓN FALLIDA",
		"hud_gameover_sub": "Cierra y abre el prototipo para volver a jugar",
		"hud_window_paused": " (Pausado)"
	}
}

func _ready() -> void:
	_ensure_audio_buses()
	apply_audio_settings()

func _ensure_audio_buses() -> void:
	for bus_name in ["Music", "SFX"]:
		if AudioServer.get_bus_index(bus_name) == -1:
			var idx := AudioServer.bus_count
			AudioServer.add_bus(idx)
			AudioServer.set_bus_name(idx, bus_name)
			AudioServer.set_bus_send(idx, "Master")

func apply_audio_settings() -> void:
	_ensure_audio_buses()
	_set_bus_level("Music", music_volume)
	_set_bus_level("SFX", sfx_volume)

func _set_bus_level(bus_name: String, level: int) -> void:
	var idx := AudioServer.get_bus_index(bus_name)
	if idx == -1:
		return
	var clamped := clampi(level, 0, 10)
	AudioServer.set_bus_mute(idx, clamped == 0)
	if clamped > 0:
		AudioServer.set_bus_volume_db(idx, linear_to_db(float(clamped) / 10.0))

func tr_text(key: String) -> String:
	var lang_dict: Dictionary = TRANSLATIONS.get(language, TRANSLATIONS["pt"])
	if lang_dict.has(key):
		return str(lang_dict[key])
	return str(TRANSLATIONS["pt"].get(key, key))

func get_player_character(player_index: int) -> String:
	return player1_character if player_index == 0 else player2_character

func get_player_ship(player_index: int) -> String:
	return player1_ship if player_index == 0 else player2_ship
