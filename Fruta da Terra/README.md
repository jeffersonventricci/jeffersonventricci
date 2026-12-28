# Fruta da Terra — Site E-commerce Atacado

Projeto front-end organizado em pastas separadas, baseado no Design System **Fruta da Terra** (Inter + Fraunces pontual).

## Estrutura de pastas

```text
colheita_fresca_site/
├── index.html          # Estrutura principal da loja
├── css/
│   └── styles.css      # Tokens de cor, layout, fade-in na rolagem e hovers
├── js/
│   ├── data.js         # Slides do Hero e catálogo de lotes/preços
│   └── app.js          # Carrossel, filtros, sacolinha lateral, carrinho e checkout
└── assets/
    ├── hero-1.jpg      # Melancias graúdas em caixas
    ├── hero-2.jpg      # Colheita no campo
    ├── hero-3.jpg      # Fatias suculentas
    └── hero-4.jpg      # Estoque para atacado
```

## Como abrir

Basta abrir `index.html` no navegador ou subir a pasta completa em qualquer hospedagem estática (Netlify, Vercel, GitHub Pages ou servidor local).

## Como editar produtos e preços

Abra `js/data.js` para alterar títulos, faixas de peso, valores dos lotes, textos dos banners do Hero, meta de frete grátis (`FREE_SHIPPING_MIN`) e taxa de entrega (`BASE_DELIVERY_FEE`).
