import json
import os
import time
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from google import genai

BASE_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BASE_DIR.parent
FRONTEND_DIR = PROJECT_DIR / "frontend"

load_dotenv(BASE_DIR / ".env")

API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
client = (
    genai.Client(api_key=API_KEY)
    if API_KEY and API_KEY != "COLE_SUA_CHAVE_AQUI"
    else None
)

MODEL_NAME = "gemini-3.5-flash-lite"

app = FastAPI(title="VÉRTICE Calçados")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

CATALOGO = [
    # ==================== MASCULINO (12) ====================
    {"id": "m-aero-pulse", "nome": "Aero Pulse Run", "publico": "Masculino", "categoria": "Corrida", "cor": "Branco com detalhes em azul elétrico e cinza", "preco": 389.90, "preco_original": 549.90, "desconto": 29, "destaque": "Mais vendido", "tamanhos": [38,39,40,41,42,43,44], "descricao": "Malha respirável e entressola leve para treinos de 5 km a meia maratona.", "imagem": "/assets/aero-pulse.jpg"},
    {"id": "m-trail-ridge", "nome": "Ridge Trail Olive", "publico": "Masculino", "categoria": "Corrida", "cor": "Verde oliva, preto fosco e detalhes ocre", "preco": 419.90, "preco_original": 579.90, "desconto": 28, "destaque": "Oferta", "tamanhos": [39,40,41,42,43,44], "descricao": "Solado cravado para trilha, parques e asfalto molhado com máxima estabilidade.", "imagem": "/assets/trail-olive.jpg"},
    {"id": "m-apex-court", "nome": "Apex Court Mid", "publico": "Masculino", "categoria": "Basquete", "cor": "Cinza chumbo e azul-marinho com laranja/coral", "preco": 479.90, "preco_original": 699.90, "desconto": 31, "destaque": "Mais vendido", "tamanhos": [39,40,41,42,43,44,45], "descricao": "Cano médio com suporte lateral reforçado e tração multidirecional.", "imagem": "/assets/apex-court.jpg"},
    {"id": "m-crimson-dunk", "nome": "Crimson Dunk High", "publico": "Masculino", "categoria": "Basquete", "cor": "Vermelho carmesim, preto fosco e solado branco", "preco": 499.90, "preco_original": 749.90, "desconto": 33, "destaque": "Oferta", "tamanhos": [39,40,41,42,43,44,45], "descricao": "Cano alto de impacto com amortecimento duplo no calcanhar para quadra.", "imagem": "/assets/bball-red.jpg"},
    {"id": "m-street-gum", "nome": "Street Deck Gum", "publico": "Masculino", "categoria": "Skate", "cor": "Preto fosco com cadarço branco e solado caramelo", "preco": 249.90, "preco_original": 349.90, "desconto": 29, "destaque": "Mais vendido", "tamanhos": [38,39,40,41,42,43], "descricao": "Camurça resistente com solado vulcanizado de alta aderência na lixa.", "imagem": "/assets/street-gum.jpg"},
    {"id": "m-sage-flip", "nome": "Sage Flip Pro", "publico": "Masculino", "categoria": "Skate", "cor": "Verde sálvia/menta em camurça com sola creme", "preco": 279.90, "preco_original": 359.90, "desconto": 22, "destaque": "Novo", "tamanhos": [38,39,40,41,42,43], "descricao": "Palmilha de impacto leve e cabedal reforçado para manobras de rua.", "imagem": "/assets/skate-mint.jpg"},
    {"id": "m-urban-cloud", "nome": "Urban Cloud Couro", "publico": "Masculino", "categoria": "Casual", "cor": "Branco creme com recortes em camurça areia", "preco": 329.90, "preco_original": 399.90, "desconto": 18, "destaque": "Mais vendido", "tamanhos": [38,39,40,41,42,43], "descricao": "Couro macio e design minimalista para jeans, chino ou alfaiataria leve.", "imagem": "/assets/urban-cloud.jpg"},
    {"id": "m-tempo-white", "nome": "Tempo Street Plus", "publico": "Masculino", "categoria": "Casual", "cor": "Branco gelo com detalhes azul e cinza", "preco": 299.90, "preco_original": 429.90, "desconto": 30, "destaque": "Oferta", "tamanhos": [38,39,40,41,42,43,44], "descricao": "Visual esportivo urbano super versátil para passeios e fins de semana.", "imagem": "/assets/aero-pulse.jpg"},
    {"id": "m-milano-derby", "nome": "Derby Ébano Couro", "publico": "Masculino", "categoria": "Social", "cor": "Marrom café/expresso escuro em couro legítimo", "preco": 449.90, "preco_original": 599.90, "desconto": 25, "destaque": "Mais vendido", "tamanhos": [38,39,40,41,42,43,44], "descricao": "Acabamento artesanal costurado para reuniões, casamentos e escritório.", "imagem": "/assets/milano-derby.jpg"},
    {"id": "m-oxford-noir", "nome": "Oxford Noir Clássico", "publico": "Masculino", "categoria": "Social", "cor": "Preto brilhante em couro liso com biqueira fina", "preco": 469.90, "preco_original": 649.90, "desconto": 28, "destaque": "Oferta", "tamanhos": [38,39,40,41,42,43,44], "descricao": "Elegância atemporal com forro interno respirável e sola antiderrapante.", "imagem": "/assets/oxford-black.jpg"},
    {"id": "m-knit-cloud", "nome": "Knit Cloud Cinza", "publico": "Masculino", "categoria": "Dia a dia", "cor": "Cinza mescla em tricô respirável com solado branco", "preco": 219.90, "preco_original": 299.90, "desconto": 27, "destaque": "Mais vendido", "tamanhos": [38,39,40,41,42,43], "descricao": "Slip-on ultraleve sem cadarço, ideal para trabalhar e caminhar o dia todo.", "imagem": "/assets/knit-cloud.jpg"},
    {"id": "m-rover-terra", "nome": "Rover Terra Flex", "publico": "Masculino", "categoria": "Dia a dia", "cor": "Verde militar, preto e entressola mostarda", "preco": 269.90, "preco_original": 379.90, "desconto": 29, "destaque": "Oferta", "tamanhos": [38,39,40,41,42,43,44], "descricao": "Resistente à garoa leve com ajuste rápido de cadarço elástico.", "imagem": "/assets/trail-olive.jpg"},

    # ==================== FEMININO (12) ====================
    {"id": "f-lume-stride", "nome": "Lume Stride Flex", "publico": "Feminino", "categoria": "Corrida", "cor": "Rosa blush com creme e entressola coral", "preco": 369.90, "preco_original": 499.90, "desconto": 26, "destaque": "Mais vendido", "tamanhos": [34,35,36,37,38,39,40], "descricao": "Amortecimento responsivo e cabedal anatômico que acompanha cada passada.", "imagem": "/assets/rose-stride.jpg"},
    {"id": "f-aero-sky", "nome": "Aero Sky Runner", "publico": "Feminino", "categoria": "Corrida", "cor": "Branco neve com detalhes em azul elétrico", "preco": 349.90, "preco_original": 499.90, "desconto": 30, "destaque": "Oferta", "tamanhos": [34,35,36,37,38,39], "descricao": "Espuma ultraleve com retorno de energia para corridas e academia.", "imagem": "/assets/aero-pulse.jpg"},
    {"id": "f-apex-nova", "nome": "Apex Nova Court", "publico": "Feminino", "categoria": "Basquete", "cor": "Cinza grafite e marinho com detalhe coral", "preco": 459.90, "preco_original": 649.90, "desconto": 29, "destaque": "Oferta", "tamanhos": [35,36,37,38,39,40], "descricao": "Estabilidade no tornozelo e aderência superior em quadras internas e externas.", "imagem": "/assets/apex-court.jpg"},
    {"id": "f-ruby-hoop", "nome": "Ruby Hoop High", "publico": "Feminino", "categoria": "Basquete", "cor": "Vermelho vibrante, preto fosco e sola branca", "preco": 489.90, "preco_original": 699.90, "desconto": 30, "destaque": "Novo", "tamanhos": [35,36,37,38,39,40], "descricao": "Silhueta marcante cano alto com acolchoamento macio e impacto reduzido.", "imagem": "/assets/bball-red.jpg"},
    {"id": "f-mint-deck", "nome": "Mint Deck Suede", "publico": "Feminino", "categoria": "Skate", "cor": "Verde menta pastel em camurça com sola creme", "preco": 259.90, "preco_original": 349.90, "desconto": 26, "destaque": "Mais vendido", "tamanhos": [34,35,36,37,38,39], "descricao": "Estilo street delicado com biqueira reforçada e aderência vulcanizada.", "imagem": "/assets/skate-mint.jpg"},
    {"id": "f-obsidian-skate", "nome": "Obsidian Street Gum", "publico": "Feminino", "categoria": "Skate", "cor": "Preto em camurça com cadarço branco e sola gum", "preco": 239.90, "preco_original": 339.90, "desconto": 29, "destaque": "Oferta", "tamanhos": [34,35,36,37,38,39], "descricao": "Clássico atemporal fácil de combinar com calças largas, shorts ou saias.", "imagem": "/assets/street-gum.jpg"},
    {"id": "f-aura-lift", "nome": "Aura Lift Lilás", "publico": "Feminino", "categoria": "Casual", "cor": "Branco em couro com detalhe traseiro lilás/lavanda", "preco": 319.90, "preco_original": 419.90, "desconto": 24, "destaque": "Mais vendido", "tamanhos": [34,35,36,37,38,39], "descricao": "Plataforma discreta e elegante com palmilha acolchoada de memória.", "imagem": "/assets/aura-lift.jpg"},
    {"id": "f-sand-urban", "nome": "Sand Urban Chic", "publico": "Feminino", "categoria": "Casual", "cor": "Branco creme com camurça areia e sola baixa", "preco": 309.90, "preco_original": 399.90, "desconto": 23, "destaque": "Novo", "tamanhos": [34,35,36,37,38,39,40], "descricao": "Minimalista e macio, combina do look de trabalho ao passeio de domingo.", "imagem": "/assets/urban-cloud.jpg"},
    {"id": "f-bordeaux-loafer", "nome": "Loafer Bordeaux", "publico": "Feminino", "categoria": "Social", "cor": "Vinho/bordô acetinado com salto baixo preto", "preco": 359.90, "preco_original": 449.90, "desconto": 20, "destaque": "Mais vendido", "tamanhos": [34,35,36,37,38,39], "descricao": "Mocassim sofisticado em couro macio confortável para o expediente inteiro.", "imagem": "/assets/bordeaux-loafer.jpg"},
    {"id": "f-burgundy-classic", "nome": "Mocassim Rubi Verniz", "publico": "Feminino", "categoria": "Social", "cor": "Vinho profundo com acabamento brilho sutil", "preco": 329.90, "preco_original": 469.90, "desconto": 30, "destaque": "Oferta", "tamanhos": [34,35,36,37,38,39], "descricao": "Salto bloco baixo estável que traz elegância sem cansar os pés.", "imagem": "/assets/bordeaux-loafer.jpg"},
    {"id": "f-knit-brisa", "nome": "Knit Brisa Cinza", "publico": "Feminino", "categoria": "Dia a dia", "cor": "Cinza mescla em tricô macio com sola branca", "preco": 199.90, "preco_original": 289.90, "desconto": 31, "destaque": "Mais vendido", "tamanhos": [34,35,36,37,38,39], "descricao": "Calce fácil, flexível e respirável para acompanhar a rotina agitada.", "imagem": "/assets/knit-cloud.jpg"},
    {"id": "f-blush-easy", "nome": "Blush Easy Walk", "publico": "Feminino", "categoria": "Dia a dia", "cor": "Rosa suave com detalhes creme e coral", "preco": 249.90, "preco_original": 359.90, "desconto": 31, "destaque": "Oferta", "tamanhos": [34,35,36,37,38,39,40], "descricao": "Ideal para caminhadas leves, faculdade e longos turnos em pé.", "imagem": "/assets/rose-stride.jpg"},

    # ==================== INFANTIL (12 — Segmento único) ====================
    {"id": "k-turbo-fun", "nome": "Turbo Kids Fun", "publico": "Infantil", "categoria": "Infantil", "cor": "Branco com turquesa, amarelo, marinho e velcro duplo", "preco": 189.90, "preco_original": 259.90, "desconto": 27, "destaque": "Mais vendido", "tamanhos": [26,27,28,29,30,31,32,33,34], "descricao": "Fácil de calçar com tiras em velcro e biqueira reforçada para brincar.", "imagem": "/assets/kids-turbo.jpg"},
    {"id": "k-berry-pop", "nome": "Berry Pop Velcro", "publico": "Infantil", "categoria": "Infantil", "cor": "Rosa berry, branco e roxo com tira em velcro", "preco": 179.90, "preco_original": 249.90, "desconto": 28, "destaque": "Mais vendido", "tamanhos": [25,26,27,28,29,30,31,32,33], "descricao": "Levinho, colorido e super macio para escola, parquinho e corrida.", "imagem": "/assets/kids-berry.jpg"},
    {"id": "k-royal-flash", "nome": "Royal Flash Sport", "publico": "Infantil", "categoria": "Infantil", "cor": "Azul royal, branco e detalhes laranja neon", "preco": 199.90, "preco_original": 279.90, "desconto": 29, "destaque": "Oferta", "tamanhos": [26,27,28,29,30,31,32,33,34,35], "descricao": "Malha respirável com ajuste rápido em velcro para não soltar na brincadeira.", "imagem": "/assets/kids-royal.jpg"},
    {"id": "k-mint-mini", "nome": "Mini Menta Camurça", "publico": "Infantil", "categoria": "Infantil", "cor": "Verde menta claro com sola creme", "preco": 169.90, "preco_original": 229.90, "desconto": 26, "destaque": "Novo", "tamanhos": [26,27,28,29,30,31,32,33], "descricao": "Visual estiloso e confortável para passeios em família e festinhas.", "imagem": "/assets/skate-mint.jpg"},
    {"id": "k-sky-sprint", "nome": "Sky Sprint Jr", "publico": "Infantil", "categoria": "Infantil", "cor": "Branco com azul elétrico e cinza", "preco": 194.90, "preco_original": 289.90, "desconto": 33, "destaque": "Oferta", "tamanhos": [28,29,30,31,32,33,34,35], "descricao": "Ideal para educação física, recreio e atividades ao ar livre.", "imagem": "/assets/aero-pulse.jpg"},
    {"id": "k-lilac-star", "nome": "Lilac Star Casual", "publico": "Infantil", "categoria": "Infantil", "cor": "Branco em couro sintético com detalhe lilás", "preco": 184.90, "preco_original": 249.90, "desconto": 26, "destaque": "Mais vendido", "tamanhos": [27,28,29,30,31,32,33,34], "descricao": "Fácil de limpar com pano úmido e muito confortável no calcanhar.", "imagem": "/assets/aura-lift.jpg"},
    {"id": "k-gum-skate", "nome": "Junior Deck Gum", "publico": "Infantil", "categoria": "Infantil", "cor": "Preto fosco com cadarço branco e sola caramelo", "preco": 159.90, "preco_original": 229.90, "desconto": 30, "destaque": "Oferta", "tamanhos": [27,28,29,30,31,32,33,34], "descricao": "Solado antiderrapante reforçado para patinete, bike e skate.", "imagem": "/assets/street-gum.jpg"},
    {"id": "k-crimson-dunk", "nome": "Mini Dunk Vermelho", "publico": "Infantil", "categoria": "Infantil", "cor": "Vermelho, preto e sola branca", "preco": 219.90, "preco_original": 319.90, "desconto": 31, "destaque": "Oferta", "tamanhos": [28,29,30,31,32,33,34,35], "descricao": "Cano alto esportivo com ótimo apoio para correr e pular.", "imagem": "/assets/bball-red.jpg"},
    {"id": "k-cloud-soft", "nome": "Cloud Soft Slip-On", "publico": "Infantil", "categoria": "Infantil", "cor": "Cinza mescla em tricô elástico", "preco": 149.90, "preco_original": 219.90, "desconto": 32, "destaque": "Mais vendido", "tamanhos": [25,26,27,28,29,30,31,32,33], "descricao": "Calça igual meia! Leveza extrema para crianças que não param.", "imagem": "/assets/knit-cloud.jpg"},
    {"id": "k-coral-run", "nome": "Coral Run Kids", "publico": "Infantil", "categoria": "Infantil", "cor": "Rosa blush com coral e creme", "preco": 174.90, "preco_original": 239.90, "desconto": 27, "destaque": "Novo", "tamanhos": [26,27,28,29,30,31,32,33,34], "descricao": "Palmilha macia que absorve impacto e tecido bem ventilado.", "imagem": "/assets/rose-stride.jpg"},
    {"id": "k-trail-explorer", "nome": "Explorer Verde Jr", "publico": "Infantil", "categoria": "Infantil", "cor": "Verde oliva, preto e sola ocre", "preco": 199.90, "preco_original": 269.90, "desconto": 26, "destaque": "Oferta", "tamanhos": [27,28,29,30,31,32,33,34], "descricao": "Perfeito para aventuras no parque, viagens e trilhas leves em família.", "imagem": "/assets/trail-olive.jpg"},
    {"id": "k-turbo-neo", "nome": "Turbo Neo Azul", "publico": "Infantil", "categoria": "Infantil", "cor": "Azul royal com detalhes laranja vibrante", "preco": 189.90, "preco_original": 259.90, "desconto": 27, "destaque": "Mais vendido", "tamanhos": [25,26,27,28,29,30,31,32,33,34], "descricao": "Segurança e estilo em cada passo, com solado super flexível.", "imagem": "/assets/kids-royal.jpg"},
]

FRETE_GRATIS_MINIMO = 450.0


def calcular_frete(cep: str, subtotal: float = 0.0) -> dict:
    digitos = "".join(c for c in str(cep) if c.isdigit())
    if len(digitos) != 8:
        return {"ok": False, "erro": "Informe um CEP válido com 8 dígitos (ex: 02124-000)."}

    cep_formatado = f"{digitos[:5]}-{digitos[5:]}"
    primeiro = int(digitos[0])
    zonas = [
        ("São Paulo (Capital / Grande SP)", 14.90, "2 dias úteis"),
        ("Interior de São Paulo", 19.90, "3 dias úteis"),
        ("RJ / ES", 24.90, "4 dias úteis"),
        ("Minas Gerais", 24.90, "4 dias úteis"),
        ("BA / SE", 32.90, "6 dias úteis"),
        ("PE / AL / PB / RN", 34.90, "7 dias úteis"),
        ("CE / PI / MA / PA / AM", 39.90, "8 dias úteis"),
        ("Centro-Oeste / DF", 26.90, "5 dias úteis"),
        ("PR / SC", 22.90, "4 dias úteis"),
        ("Rio Grande do Sul", 25.90, "5 dias úteis"),
    ]
    regiao, valor_base, prazo = zonas[primeiro]
    gratis = float(subtotal) >= FRETE_GRATIS_MINIMO
    return {
        "ok": True,
        "cep": cep_formatado,
        "regiao": regiao,
        "valor": 0.0 if gratis else valor_base,
        "gratis": gratis,
        "prazo": prazo,
    }


FUNCOES = {
    "calcular_frete": calcular_frete,
}

TOOLS = [
    {
        "type": "function",
        "name": "calcular_frete",
        "description": "Calcula valor e prazo de frete para um CEP brasileiro de 8 dígitos.",
        "parameters": {
            "type": "object",
            "properties": {
                "cep": {"type": "string", "description": "CEP com 8 dígitos"},
                "subtotal": {"type": "number", "description": "Valor atual do carrinho em reais"},
            },
            "required": ["cep"],
        },
    },
]

CATALOGO_PROMPT = json.dumps(
    [
        {
            "id": p["id"],
            "nome": p["nome"],
            "publico": p["publico"],
            "categoria": p["categoria"],
            "cor": p["cor"],
            "preco": p["preco"],
            "desconto_pct": p["desconto"],
            "destaque": p["destaque"],
            "tamanhos": p["tamanhos"],
            "link": f"/produtos.html#produto-{p['id']}",
        }
        for p in CATALOGO
    ],
    ensure_ascii=False,
)

SYSTEM_PROMPT = (
    "Você é o Chinelo, o mascote animado e consultor de vendas da loja VÉRTICE Calçados. "
    "Use apenas os dados do catálogo abaixo (12 modelos Masculinos, 12 Femininos e 12 Infantis) para responder sobre "
    "modelos, público, categoria, cores, preços, descontos, mais vendidos, tamanhos e links. "
    f"Catálogo atual: {CATALOGO_PROMPT}. "
    "Sempre que o cliente pedir o link de um produto, quiser ver ou abrir um modelo específico, ou quando você destacar "
    "um tênis específico da lista, inclua o link exato daquele produto exatamente no formato /produtos.html#produto-ID (exemplo: /produtos.html#produto-f-ruby-hoop). "
    "Nunca invente IDs, links, produtos, valores, cores ou prazos. "
    "Quando o cliente informar um CEP ou pedir cálculo de frete, use a ferramenta calcular_frete. "
    f"Frete grátis em compras a partir de R$ {FRETE_GRATIS_MINIMO:.2f}. "
    "Responda em texto simples (sem asteriscos de negrito **), de forma bem-humorada, simpática e objetiva em português do Brasil."
)


class ChatRequest(BaseModel):
    message: str
    subtotal: float = 0.0
    previous_interaction_id: str | None = None


class FreteRequest(BaseModel):
    cep: str
    subtotal: float = 0.0


@app.get("/api/produtos")
def listar_produtos():
    return {"produtos": CATALOGO, "frete_gratis_minimo": FRETE_GRATIS_MINIMO}


@app.post("/api/frete")
def rota_frete(body: FreteRequest):
    return calcular_frete(body.cep, body.subtotal)


@app.post("/api/chat")
def chat(body: ChatRequest):
    if client is None:
        raise HTTPException(
            status_code=503,
            detail="Configure sua GEMINI_API_KEY no arquivo backend/.env e reinicie o servidor.",
        )

    inicio = time.perf_counter()
    ferramentas_usadas: list[str] = []

    try:
        interaction = client.interactions.create(
            model=MODEL_NAME,
            system_instruction=SYSTEM_PROMPT,
            input=f"{body.message}\n(Subtotal atual da sacola: R$ {body.subtotal:.2f})",
            tools=TOOLS,
            previous_interaction_id=body.previous_interaction_id,
        )

        for _ in range(3):
            calls = [step for step in interaction.steps if step.type == "function_call"]
            if not calls:
                break

            function_results = []
            for step in calls:
                fn = FUNCOES.get(step.name)
                if not fn:
                    continue
                args = dict(step.arguments or {})
                if step.name == "calcular_frete" and "subtotal" not in args:
                    args["subtotal"] = body.subtotal
                ferramentas_usadas.append(step.name)
                resultado = fn(**args)
                function_results.append(
                    {
                        "type": "function_result",
                        "name": step.name,
                        "call_id": step.id,
                        "result": resultado,
                    }
                )

            if not function_results:
                break

            interaction = client.interactions.create(
                model=MODEL_NAME,
                previous_interaction_id=interaction.id,
                system_instruction=SYSTEM_PROMPT,
                tools=TOOLS,
                input=function_results,
            )

        duracao = time.perf_counter() - inicio
        print(f"[VÉRTICE / Chinelo] Modelo={MODEL_NAME} | Tempo={duracao:.2f}s | Tools={ferramentas_usadas}")

        return {
            "reply": interaction.output_text,
            "interaction_id": interaction.id,
            "tools_used": ferramentas_usadas,
        }
    except Exception as exc:
        print(f"[VÉRTICE / Chinelo] Erro: {exc}")
        raise HTTPException(status_code=500, detail=f"Erro ao consultar o assistente: {exc}")


app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
