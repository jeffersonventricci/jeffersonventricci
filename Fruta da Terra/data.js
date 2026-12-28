const FREE_SHIPPING_MIN = 1200;
const BASE_DELIVERY_FEE = 65;

const HERO_SLIDES = [
  {
    image: 'assets/hero-1.jpg',
    alt: 'Melancias listradas graúdas organizadas em caixas de madeira no galpão',
    badge: 'Safra da semana',
    title: 'Melancias graúdas no padrão da sua banca',
    subtitle: 'Fornecimento direto no atacado com triagem de peso, casca firme e retirada facilitada a partir da madrugada.',
    ctaPrimary: 'Ver lotes disponíveis',
    ctaAction: 'catalog',
    ctaSecondary: 'Como funciona',
    ctaHref: '#como-funciona'
  },
  {
    image: 'assets/hero-2.jpg',
    alt: 'Colheita de melancias no campo ao amanhecer com uma fruta aberta',
    badge: 'Direto da roça',
    title: 'Colhida no ponto certo para girar rápido',
    subtitle: 'Polpa vermelha, doce e consistente que fideliza o freguês logo na primeira fatia provada na feira.',
    ctaPrimary: 'Explorar linha graúda',
    ctaFilter: 'grauda',
    ctaSecondary: 'Quem somos',
    ctaHref: '#quem-somos'
  },
  {
    image: 'assets/hero-3.jpg',
    alt: 'Fatias grossas de melancia bem vermelha com gotas d’água em tábua de madeira',
    badge: 'Qualidade selecionada',
    title: 'Polpa viva que vende só pelo visual',
    subtitle: 'Lotes avaliados por amostragem para reduzir perdas e garantir ótima apresentação na bancada.',
    ctaPrimary: 'Ver opções especiais',
    ctaFilter: 'baby',
    ctaSecondary: 'Fazer pedido',
    ctaHref: '#pedido'
  },
  {
    image: 'assets/hero-4.jpg',
    alt: 'Estoque farto de melancias frescas em caixas de madeira no depósito',
    badge: 'Pronta-entrega',
    title: 'Estoque abastecido para carga fechada',
    subtitle: 'Condições diferenciadas para pedidos a partir de 20 unidades e frete grátis acima de R$ 1.200 na região.',
    ctaPrimary: 'Ver lotes fechados',
    ctaFilter: 'lote',
    ctaSecondary: 'Como funciona',
    ctaHref: '#como-funciona'
  }
];

const IMPACT_STATS = [
  { target: 1200, prefix: '+', suffix: '', label: 'Feirantes e sacolões atendidos', note: 'Número ilustrativo — ajuste com o dado real' },
  { target: 18, prefix: '+', suffix: 't', label: 'Toneladas giradas por semana', note: 'Reposição constante o ano todo' },
  { target: 12, prefix: '', suffix: ' anos', label: 'De parceria com o campo', note: 'Seleção direta em lavouras parceiras' },
  { target: 98, prefix: '', suffix: '%', label: 'Pontualidade na madrugada', note: 'Carregamento ágil a partir das 4h30' }
];

const TESTIMONIALS = [
  {
    stars: '★★★★★',
    quote: '“Faz três anos que pego carga toda sexta. A melancia chega firme, vermelha por dentro e quase zero perda na banca.”',
    name: 'Roberto Almeida',
    role: 'Banca do Beto · Feira de Domingo'
  },
  {
    stars: '★★★★★',
    quote: '“O padrão de peso ajuda demais na hora de precificar. E retirar às 5h da manhã sem fila faz toda diferença.”',
    name: 'Marcia Oliveira',
    role: 'Sacolão Doce Fruta'
  },
  {
    stars: '★★★★★',
    quote: '“Quando faço pedido acima de R$ 1.200 já entra no frete grátis e o desconto do Pix fecha muito bem a conta.”',
    name: 'Carlos Eduardo',
    role: 'Hortifrúti Nova Safra'
  }
];

const PRODUCTS = [
  {
    id: 'grauda-cx',
    cat: 'grauda',
    title: 'Caixa Melancia Graúda',
    unit: 'Lote com 10 unidades · ~150 kg',
    weightPill: '14–16 kg / un',
    price: 380,
    weightKg: 150,
    status: 'ok',
    statusLabel: 'Disponível',
    image: 'assets/hero-1.jpg'
  },
  {
    id: 'meia-carga',
    cat: 'lote',
    title: 'Meia Carga Graúda (20 un)',
    unit: 'Lote fechado · ~300 kg',
    weightPill: '14–16 kg / un',
    price: 720,
    weightKg: 300,
    status: 'ok',
    statusLabel: 'Disponível',
    image: 'assets/hero-4.jpg'
  },
  {
    id: 'media-cx',
    cat: 'media',
    title: 'Caixa Melancia Média',
    unit: 'Lote com 12 unidades · ~138 kg',
    weightPill: '10–13 kg / un',
    price: 310,
    weightKg: 138,
    status: 'warn',
    statusLabel: 'Últimas caixas',
    image: 'assets/hero-2.jpg'
  },
  {
    id: 'baby-sem-semente',
    cat: 'baby',
    title: 'Melancia Baby Sem Semente',
    unit: 'Caixa com 6 unidades · ~27 kg',
    weightPill: '4–5 kg / un',
    price: 165,
    weightKg: 27,
    status: 'ok',
    statusLabel: 'Disponível',
    image: 'assets/hero-3.jpg'
  },
  {
    id: 'lote-feira-50',
    cat: 'lote',
    title: 'Carga Feira Completa (50 un)',
    unit: 'Lote atacado · ~720 kg',
    weightPill: '13–16 kg / un',
    price: 1680,
    weightKg: 720,
    status: 'ok',
    statusLabel: 'Disponível',
    image: 'assets/hero-4.jpg'
  },
  {
    id: 'grauda-selecao',
    cat: 'grauda',
    title: 'Graúda Extra Selecionada',
    unit: 'Caixa com 8 unidades · ~136 kg',
    weightPill: '16–18 kg / un',
    price: 410,
    weightKg: 136,
    status: 'off',
    statusLabel: 'Esgotado hoje',
    image: 'assets/hero-1.jpg'
  },
  {
    id: 'media-atacado-24',
    cat: 'media',
    title: 'Meia Carga Média (24 un)',
    unit: 'Lote fechado · ~276 kg',
    weightPill: '10–13 kg / un',
    price: 580,
    weightKg: 276,
    status: 'ok',
    statusLabel: 'Disponível',
    image: 'assets/hero-2.jpg'
  },
  {
    id: 'baby-cx-12',
    cat: 'baby',
    title: 'Caixa Baby Premium (12 un)',
    unit: 'Lote especial · ~54 kg',
    weightPill: '4–5 kg / un',
    price: 310,
    weightKg: 54,
    status: 'ok',
    statusLabel: 'Disponível',
    image: 'assets/hero-3.jpg'
  },
  {
    id: 'grauda-pallet-30',
    cat: 'grauda',
    title: 'Lote Graúda Banca Cheia (30 un)',
    unit: 'Lote atacado · ~450 kg',
    weightPill: '14–16 kg / un',
    price: 1050,
    weightKg: 450,
    status: 'ok',
    statusLabel: 'Disponível',
    image: 'assets/hero-1.jpg'
  },
  {
    id: 'lote-sacolao-100',
    cat: 'lote',
    title: 'Carga Sacolão Master (100 un)',
    unit: 'Carga fechada · ~1.400 kg',
    weightPill: '13–15 kg / un',
    price: 3190,
    weightKg: 1400,
    status: 'warn',
    statusLabel: 'Últimas caixas',
    image: 'assets/hero-4.jpg'
  },
  {
    id: 'media-doce-cx',
    cat: 'media',
    title: 'Caixa Média Safra Doce',
    unit: 'Lote com 10 unidades · ~115 kg',
    weightPill: '11–12 kg / un',
    price: 265,
    weightKg: 115,
    status: 'ok',
    statusLabel: 'Disponível',
    image: 'assets/hero-2.jpg'
  },
  {
    id: 'baby-pingo-doce',
    cat: 'baby',
    title: 'Melancia Pingo Doce (8 un)',
    unit: 'Caixa com 8 unidades · ~32 kg',
    weightPill: '3,5–4,5 kg / un',
    price: 189,
    weightKg: 32,
    status: 'ok',
    statusLabel: 'Disponível',
    image: 'assets/hero-3.jpg'
  }
];
