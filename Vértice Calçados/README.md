# VÉRTICE Calçados — 36 Modelos + Consultor Chinelo

Catálogo completo com **12 modelos Masculinos, 12 Femininos e 12 Infantis**, hero rotativo com zoom-in/zoom-out, cards com brilho neon azul, botões de redes sociais neon no rodapé e o consultor virtual **Chinelo** (`gemini-3.5-flash-lite`).

## Como rodar

1. Copie o seu `backend/.env` atual (com a `GEMINI_API_KEY`) para `vertice-calcados/backend/.env`.
2. Abra o terminal dentro da pasta `vertice-calcados/` e rode:
   ```powershell
   py -m uvicorn backend.server:app --reload --port 8000
   ```
3. Acesse **http://localhost:8000**.
