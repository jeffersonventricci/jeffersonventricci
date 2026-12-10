# Omega Squad — protótipo de shoot'em up vertical

Base para um jogo de nave vertical feito em Godot 4. O protótipo abre numa tela de seleção e oferece duas naves jogáveis para teste local.

## Abrir e executar

1. Extraia a pasta do projeto.
2. Na Godot 4, clique em **Importar** e selecione `project.godot`.
3. Abra o projeto e pressione **F6** para a cena ou **F5** para executar o projeto.

O protótipo já usa os assets de nave e cenário selecionados, com dois jogadores ativos para teste local.

## Controles

- Na seleção, P1 usa o analógico horizontal, A para avançar e B/Círculo para voltar à escolha do piloto. P2 pressiona Enter para entrar; depois usa A/D, Enter para avançar e N ou B para voltar.
- Em jogo, P1 usa o analógico esquerdo e A para atirar; P2 usa WASD e Espaço para atirar.
- Depois de escolher piloto e nave, P1 pressiona Start para iniciar sozinho ou para marcar que está pronto. Se P2 entrou, ele também precisa concluir as escolhas e confirmar com Enter; personagem e nave não podem repetir entre jogadores.
- O D-pad não está vinculado às ações de jogo. O controle fica reservado ao Jogador 1 e o teclado ao Jogador 2.

## Estrutura

- `project.godot`: configuração do projeto e ações compartilhadas de entrada.
- `scenes/character_select.tscn`: tela inicial de seleção de personagens e naves.
- `scenes/gameplay.tscn`: fase de jogo carregada após a confirmação.
- `scripts/character_select.gd` e `scripts/selection_state.gd`: navegação da seleção e dados escolhidos para a partida.
- `scenes/background_scroller.tscn`: fundo `stage1.png` em rolagem vertical contínua.
- `scripts/background_scroller.gd`: movimento e reposicionamento das duas seções de fundo.
- `scenes/player.tscn` e `scripts/player.gd`: cena reutilizável de nave, com poses de inclinação, propulsores animados, ações configuráveis e limites de movimento.
- `scenes/player_gray.tscn` e `scenes/player_green.tscn`: variantes preservadas para testes futuros.
- `scenes/player_purple.tscn`: variante roxa preservada para testes futuros.
- `scenes/player_red.tscn`: variante vermelha preservada para testes.
- `scenes/projectiles/player_bullet.tscn` e `scripts/player_bullet.gd`: projétil animado com os frames de `Tiro1/Animation2`.
- `scenes/enemies/enemy_1.tscn` e `scripts/enemy_1.gd`: inimigo do asset `inimigo1`, que se move só para baixo.
- `scenes/effects/enemy_explosion.tscn` e `scripts/enemy_explosion.gd`: explosão de três frames ao destruir um inimigo.
- `docs/MAPA_SPRITES_PERSONAGENS_NAVES.md`: dimensões e frames das naves e retratos de personagens.
- `scripts/main.gd`: fluxo do protótipo, disparo, inimigos e HUD temporária.
- `docs/PRINCIPIOS_INICIAIS.md`: padrões e decisões a preservar ao evoluir o jogo.
- `Assets/Sprites/AnimationFrames`: quadros de animação separados por personagem/efeito, extraídos do projeto antigo.
- `Assets/Sprites/ImportedAtlases`: atlas visuais exportados do projeto antigo.
- `Assets/Sprites/ShooterPack` e `Assets/Sprites/CharacterAndShipSheets`: folhas de sprites de naves, personagens e projéteis.
- `Assets/Backgrounds`, `Assets/UI/HUD` e `Assets/Audio`: fundos, HUD e áudio preservados.
- `docs/INVENTARIO_ORIGINAL.csv`: inventário integral da pasta antes da limpeza, com decisão e motivo por arquivo.
- `docs/INVENTARIO_ATUAL.csv`: mapa dos arquivos preservados e organizados.
- `docs/LIMPEZA_PASTA.md`: resumo do que foi removido e mantido.

O arquivo de princípios será atualizado à medida que definirmos o jogo. Os assets existentes podem substituir as formas provisórias mantendo os controles e padrões definidos.
