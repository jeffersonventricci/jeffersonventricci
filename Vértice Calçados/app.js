if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual';
}
if (!window.location.hash) {
  window.scrollTo(0, 0);
}

const PAGE = document.body.dataset.page || 'home';

const STORAGE = {
  cart: 'vertice_cart_v1',
  sizes: 'vertice_sizes_v1',
  shipping: 'vertice_shipping_v1',
  chat: 'vertice_chat_v1',
  interaction: 'vertice_interaction_v1',
  welcomeSeen: 'vertice_welcome_seen_v1',
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

let PRODUCTS = [];
let FREE_SHIPPING_THRESHOLD = 450;

const DEFAULT_WELCOME_MSG = {
  role: 'assistant',
  text: 'Oi! Eu sou o Chinelo, consultor da VÉRTICE Calçados. Temos 36 modelos entre Masculino, Feminino e Infantil! Me diga o que procura, fale no microfone ou mande seu CEP para eu calcular o frete.'
};

const state = {
  audience: 'Todos',
  category: 'Todos',
  ofertasAud: 'Todos',
  onlyDeals: false,
  onlyBestSellers: false,
  selectedSizes: readJson(STORAGE.sizes, {}),
  cart: readJson(STORAGE.cart, []),
  shipping: readJson(STORAGE.shipping, null),
  previousInteractionId: readJson(STORAGE.interaction, null),
  sending: false,
  aiDrawerOpen: false,
  unreadCount: 0,
  lightboxProductId: null,
  heroIndex: 0,
  messages: readJson(STORAGE.chat, [DEFAULT_WELCOME_MSG]),
};

if (!Array.isArray(state.messages) || !state.messages.length) {
  state.messages = [DEFAULT_WELCOME_MSG];
}

const brl = (v) => Number(v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.remove('opacity-0', 'pointer-events-none');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('opacity-0', 'pointer-events-none'), 2600);
}

function saveCart() {
  writeJson(STORAGE.cart, state.cart);
}

function saveSizes() {
  writeJson(STORAGE.sizes, state.selectedSizes);
}

function saveShipping() {
  writeJson(STORAGE.shipping, state.shipping);
}

function saveChat() {
  writeJson(STORAGE.chat, state.messages.slice(-40));
  writeJson(STORAGE.interaction, state.previousInteractionId);
}

function getCartSubtotal() {
  return state.cart.reduce((sum, item) => {
    const p = PRODUCTS.find(x => x.id === item.id);
    return sum + (p ? p.preco * item.qty : 0);
  }, 0);
}

/* ==================== SCROLL REVEAL ==================== */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.08 });

function observeReveals() {
  document.querySelectorAll('.reveal:not(.is-visible)').forEach(el => revealObserver.observe(el));
}

/* ==================== WELCOME POPUP (HOME) ==================== */
function openWelcomeModal() {
  const modal = document.getElementById('welcomeModal');
  if (!modal) return;
  document.body.style.overflow = 'hidden';
  document.body.style.overflow = 'hidden';
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  requestAnimationFrame(() => {
    modal.classList.remove('opacity-0');
    modal.classList.add('is-open');
  });
  const vid = document.getElementById('welcomeVideo');
  if (vid && vid.play) vid.play().catch(() => {});
  lucide.createIcons();
}

function closeWelcomeModal() {
  const modal = document.getElementById('welcomeModal');
  if (!modal) return;
  const skip = document.getElementById('welcomeSkipCheck');
  if (skip && skip.checked) {
    sessionStorage.setItem(STORAGE.welcomeSeen, '1');
  } else {
    sessionStorage.setItem(STORAGE.welcomeSeen, '1');
  }
  modal.classList.remove('is-open');
  modal.classList.add('opacity-0');
  setTimeout(() => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
  }, 300);
}

function initWelcomePopup() {
  if (PAGE !== 'home') return;
  const modal = document.getElementById('welcomeModal');
  if (!modal) return;

  const closeBtn = document.getElementById('closeWelcomeBtn');
  const enterBtn = document.getElementById('enterStoreBtn');
  const replayBtn = document.getElementById('replayWelcomeBtn');

  if (closeBtn) closeBtn.addEventListener('click', closeWelcomeModal);
  if (enterBtn) enterBtn.addEventListener('click', closeWelcomeModal);
  modal.addEventListener('click', (e) => {
    if (e.target.id === 'welcomeModal') closeWelcomeModal();
  });
  if (replayBtn) {
    replayBtn.addEventListener('click', () => openWelcomeModal());
  }

  if (!sessionStorage.getItem(STORAGE.welcomeSeen)) {
    setTimeout(openWelcomeModal, 350);
  }
}

/* ==================== HERO CAROUSEL (HOME) ==================== */
let heroTimer = null;
function showHeroSlide(index) {
  const slides = document.querySelectorAll('.hero-slide');
  const dots = document.querySelectorAll('#heroDots button');
  if (!slides.length) return;
  state.heroIndex = (index + slides.length) % slides.length;
  slides.forEach((s, i) => {
    if (i === state.heroIndex) {
      s.classList.add('is-active');
      const img = s.querySelector('img');
      if (img) {
        img.style.animation = 'none';
        void img.offsetWidth;
        img.style.animation = '';
      }
    } else {
      s.classList.remove('is-active');
    }
  });
  dots.forEach((d, i) => {
    d.className = i === state.heroIndex
      ? 'w-8 h-2 rounded-full bg-white transition-all cursor-pointer'
      : 'w-2.5 h-2 rounded-full bg-white/45 hover:bg-white/80 transition-all cursor-pointer';
  });
}

function startHeroAutoplay() {
  if (!document.querySelector('.hero-slide')) return;
  clearInterval(heroTimer);
  heroTimer = setInterval(() => showHeroSlide(state.heroIndex + 1), 6500);
}

function initRoadCanvas() {
  const canvas = document.getElementById('roadCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, offset = 0;

  function resize() {
    w = canvas.width = canvas.offsetWidth || window.innerWidth;
    h = canvas.height = canvas.offsetHeight || 560;
  }
  resize();
  window.addEventListener('resize', resize);

  const streaks = Array.from({ length: 14 }, () => ({
    x: Math.random(),
    y: 0.58 + Math.random() * 0.38,
    len: 40 + Math.random() * 90,
    speed: 0.007 + Math.random() * 0.012,
    alpha: 0.14 + Math.random() * 0.25
  }));

  function frame() {
    ctx.clearRect(0, 0, w, h);
    offset = (offset + 2.2) % 80;
    ctx.lineCap = 'round';
    streaks.forEach(s => {
      s.x -= s.speed;
      if (s.x < -0.15) {
        s.x = 1.1;
        s.y = 0.58 + Math.random() * 0.38;
      }
      ctx.strokeStyle = `rgba(96, 165, 250, ${s.alpha})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(s.x * w, s.y * h);
      ctx.lineTo(s.x * w + s.len, s.y * h);
      ctx.stroke();
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ==================== PRODUCT CARD BUILDER ==================== */
function getBadgeHtml(destaque) {
  if (!destaque) return '';
  if (destaque === 'Mais vendido') {
    return `<span class="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-amber-500 text-white text-[10px] font-bold uppercase tracking-wide shadow">Mais vendido</span>`;
  }
  if (destaque === 'Novo') {
    return `<span class="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-wide shadow">Novo</span>`;
  }
  return `<span class="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-blue-600 text-white text-[10px] font-bold uppercase tracking-wide shadow">Oferta</span>`;
}

function buildProductCard(p, idx, darkMode = false) {
  const selectedSize = state.selectedSizes[p.id] || p.tamanhos[0];
  const sizeOpts = p.tamanhos.map(s => `<option value="${s}" ${s === selectedSize ? 'selected' : ''}>${s}</option>`).join('');
  const surface = darkMode ? 'bg-white/95 border-white/15' : 'bg-white border-stone-200';
  return `
    <article id="produto-${p.id}" class="product-card reveal ${surface} border rounded-2xl overflow-hidden flex flex-col" style="transition-delay:${Math.min((idx % 4) * 45, 180)}ms">
      <button type="button" data-zoom-id="${p.id}" class="relative bg-[#e6e7e9] aspect-[4/3] overflow-hidden cursor-zoom-in text-left group focus:outline-none" aria-label="Ampliar foto de ${escapeHtml(p.nome)}">
        <img src="${p.imagem}" alt="${escapeHtml(p.nome)}" class="card-img w-full h-full object-cover" loading="lazy" />
        <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#0f1115]/90 text-white text-[11px] font-bold">-${p.desconto}%</span>
        <span class="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/90 text-stone-800 text-[11px] font-semibold">${escapeHtml(p.categoria)}</span>
        ${getBadgeHtml(p.destaque)}
        <span class="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-white/90 text-stone-800 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow">
          <i data-lucide="zoom-in" class="w-4 h-4"></i>
        </span>
      </button>
      <div class="p-4 flex-1 flex flex-col">
        <span class="text-[11px] font-semibold uppercase tracking-wider text-blue-600">${escapeHtml(p.publico)}</span>
        <h3 class="font-display font-bold text-[#0f1115] text-base mt-0.5">${escapeHtml(p.nome)}</h3>
        <p class="text-xs text-stone-500 mt-1 leading-relaxed flex-1">${escapeHtml(p.descricao)}</p>
        <div class="mt-3 pt-3 border-t border-stone-100">
          <div class="flex items-baseline gap-2">
            <span class="text-lg font-extrabold text-[#0f1115]">${brl(p.preco)}</span>
            <span class="text-xs text-stone-400 line-through">${brl(p.preco_original)}</span>
          </div>
          <p class="text-[11px] text-stone-500">ou 6x de ${brl(p.preco / 6)} sem juros</p>
        </div>
        <div class="mt-3 flex items-center gap-2">
          <label class="text-xs text-stone-500" for="size-${p.id}">Tam:</label>
          <select id="size-${p.id}" data-size-for="${p.id}" class="px-2.5 py-1.5 rounded-lg border border-stone-200 bg-stone-50 text-xs font-semibold text-stone-800 outline-none">${sizeOpts}</select>
          <button type="button" data-ask-id="${p.id}" class="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 cursor-pointer transition">
            <i data-lucide="message-circle" class="w-3.5 h-3.5"></i>Chinelo
          </button>
        </div>
        <button type="button" data-add-id="${p.id}" class="btn-sweep mt-3 w-full py-2.5 rounded-xl bg-[#0f1115] text-white text-sm font-semibold cursor-pointer" style="--sweep-bg:#1d4ed8; --sweep-text:#ffffff;">
          Adicionar à sacola
        </button>
      </div>
    </article>
  `;
}

function bindCardEvents(container) {
  if (!container) return;
  container.querySelectorAll('select[data-size-for]').forEach(sel => {
    sel.addEventListener('change', () => {
      state.selectedSizes[sel.dataset.sizeFor] = Number(sel.value);
      saveSizes();
    });
  });
  container.querySelectorAll('button[data-add-id]').forEach(btn => {
    btn.addEventListener('click', () => addToCart(btn.dataset.addId, state.selectedSizes[btn.dataset.addId], btn));
  });
  container.querySelectorAll('button[data-zoom-id]').forEach(btn => {
    btn.addEventListener('click', () => openLightbox(btn.dataset.zoomId));
  });
  container.querySelectorAll('button[data-ask-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = PRODUCTS.find(x => x.id === btn.dataset.askId);
      if (!p) return;
      openDrawer('ai');
      sendUserMessage(`Me fale sobre o ${p.nome} (${p.cor}) e mande o link dele.`);
    });
  });
}

/* ==================== LOAD PRODUCTS & ROUTE RENDERING ==================== */
async function loadProducts() {
  const res = await fetch('/api/produtos');
  const data = await res.json();
  PRODUCTS = data.produtos || [];
  FREE_SHIPPING_THRESHOLD = data.frete_gratis_minimo || 450;

  PRODUCTS.forEach(p => {
    if (!state.selectedSizes[p.id]) {
      state.selectedSizes[p.id] = p.tamanhos[Math.floor(p.tamanhos.length / 2)] || p.tamanhos[0];
    }
  });

  if (PAGE === 'home') renderHomeSections();
  if (PAGE === 'produtos') initProdutosPage();
  if (PAGE === 'ofertas') initOfertasPage();
  if (PAGE === 'checkout') renderCheckout();

  renderCart();
  checkHashProduct();
  observeReveals();
}

/* HOME: Show only 4 products per department + 4 top deals */
function renderHomeSections() {
  const sections = [
    { id: 'homeMasculinoGrid', items: PRODUCTS.filter(p => p.publico === 'Masculino').slice(0, 4), dark: false },
    { id: 'homeFemininoGrid', items: PRODUCTS.filter(p => p.publico === 'Feminino').slice(0, 4), dark: false },
    { id: 'homeInfantilGrid', items: PRODUCTS.filter(p => p.publico === 'Infantil').slice(0, 4), dark: false },
    { id: 'homeOfertasGrid', items: [...PRODUCTS].sort((a, b) => b.desconto - a.desconto).slice(0, 4), dark: true },
  ];
  sections.forEach(sec => {
    const el = document.getElementById(sec.id);
    if (!el) return;
    el.innerHTML = sec.items.map((p, i) => buildProductCard(p, i, sec.dark)).join('');
    bindCardEvents(el);
  });
  lucide.createIcons();
  observeReveals();
}

/* PRODUTOS PAGE */
function initProdutosPage() {
  const params = new URLSearchParams(window.location.search);
  const pub = params.get('publico');
  const cat = params.get('categoria');
  if (pub && ['Masculino', 'Feminino', 'Infantil', 'Todos'].includes(pub)) state.audience = pub;
  if (cat && ['Todos', 'Corrida', 'Basquete', 'Skate', 'Casual', 'Social', 'Dia a dia'].includes(cat)) state.category = cat;

  renderAudienceTabs();
  renderFilters();
  renderProducts();
}

function renderAudienceTabs() {
  const el = document.getElementById('audienceTabs');
  if (!el) return;
  const tabs = [
    { key: 'Todos', label: 'Todos (36)' },
    { key: 'Masculino', label: 'Masculino (12)' },
    { key: 'Feminino', label: 'Feminino (12)' },
    { key: 'Infantil', label: 'Infantil (12)' }
  ];
  el.innerHTML = tabs.map(t => {
    const active = state.audience === t.key;
    return `<button type="button" data-aud="${t.key}" class="px-4 py-2 rounded-full text-sm font-semibold transition-all duration-300 cursor-pointer ${
      active ? 'bg-[#0f1115] text-white shadow' : 'text-stone-600 hover:text-[#0f1115]'
    }">${t.label}</button>`;
  }).join('');

  el.querySelectorAll('button[data-aud]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.audience = btn.dataset.aud;
      if (state.audience === 'Infantil') state.category = 'Todos';
      renderAudienceTabs();
      renderFilters();
      renderProducts();
    });
  });
}

function renderFilters() {
  const catWrap = document.getElementById('categoryFilters');
  if (!catWrap) return;
  if (state.audience === 'Infantil') {
    catWrap.innerHTML = `<span class="px-4 py-2 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-sm font-semibold">Segmento único · 12 modelos infantis</span>`;
  } else {
    const categories = ['Todos', 'Corrida', 'Basquete', 'Skate', 'Casual', 'Social', 'Dia a dia'];
    catWrap.innerHTML = categories.map(cat => {
      const active = state.category === cat;
      return `<button type="button" data-cat="${cat}" class="btn-sweep shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition cursor-pointer ${
        active ? 'bg-[#0f1115] text-white border-[#0f1115]' : 'bg-white text-stone-700 border-stone-200'
      }" style="--sweep-bg:#0f1115; --sweep-text:#ffffff;">${cat}</button>`;
    }).join('');
    catWrap.querySelectorAll('button[data-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.category = btn.dataset.cat;
        renderFilters();
        renderProducts();
      });
    });
  }

  const bestBtn = document.getElementById('bestSellerBtn');
  if (bestBtn) {
    bestBtn.className = state.onlyBestSellers
      ? 'btn-sweep shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold border border-[#0f1115] bg-[#0f1115] text-white cursor-pointer'
      : 'btn-sweep shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold border border-stone-300 bg-white text-stone-700 cursor-pointer';
  }
  const dealsBtn = document.getElementById('onlyDealsBtn');
  if (dealsBtn) {
    dealsBtn.className = state.onlyDeals
      ? 'btn-sweep shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold border border-blue-600 bg-blue-600 text-white cursor-pointer'
      : 'btn-sweep shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold border border-stone-300 bg-white text-stone-700 cursor-pointer';
  }
}

function renderGroupedBands(items) {
  const configs = [
    { key: 'Masculino', label: 'Masculino', pill: 'Coleção Masculina', pillCls: 'bg-blue-50 text-blue-700 border border-blue-200', bandCls: 'band-white', watermark: 'MEN', desc: 'Corrida, basquete, skate, casual e social.' },
    { key: 'Feminino', label: 'Feminino', pill: 'Coleção Feminina', pillCls: 'bg-white text-rose-600 border border-rose-200 shadow-sm', bandCls: 'band-gray', watermark: 'WOMEN', desc: 'Performance, conforto e elegância para cada ocasião.' },
    { key: 'Infantil', label: 'Infantil', pill: 'Segmento Único', pillCls: 'bg-amber-50 text-amber-700 border border-amber-200', bandCls: 'band-white-kids', watermark: 'KIDS', desc: 'Leves, coloridos e fáceis de calçar com velcro.' },
  ];

  return configs.map(cfg => {
    const group = items.filter(p => p.publico === cfg.key);
    if (!group.length) return '';
    return `
      <section class="${cfg.bandCls} py-14 sm:py-16">
        <span class="band-watermark" aria-hidden="true">${cfg.watermark}</span>
        <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <div class="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div class="space-y-1.5">
              <span class="section-accent-pill ${cfg.pillCls}">${cfg.pill}</span>
              <h2 class="font-display text-2xl sm:text-3xl font-bold text-[#0f1115]">${cfg.label} <span class="text-stone-400 font-medium text-lg">(${group.length})</span></h2>
              <p class="text-xs sm:text-sm text-stone-500">${cfg.desc}</p>
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            ${group.map((p, i) => buildProductCard(p, i, false)).join('')}
          </div>
        </div>
      </section>
    `;
  }).join('');
}

function renderProducts() {
  const grid = document.getElementById('productGrid');
  if (!grid) return;
  const filtered = PRODUCTS.filter(p => {
    if (state.audience !== 'Todos' && p.publico !== state.audience) return false;
    if (state.category !== 'Todos' && p.categoria !== state.category) return false;
    if (state.onlyDeals && p.desconto < 28) return false;
    if (state.onlyBestSellers && p.destaque !== 'Mais vendido') return false;
    return true;
  });

  const lbl = document.getElementById('catalogCountLabel');
  if (lbl) lbl.textContent = `Mostrando ${filtered.length} de ${PRODUCTS.length} modelos · Clique na foto para ampliar.`;

  if (!filtered.length) {
    grid.innerHTML = `<div class="band-white py-20"><div class="max-w-7xl mx-auto px-4 sm:px-6"><div class="py-14 text-center bg-stone-50 rounded-3xl border border-stone-200 text-stone-500 text-sm">Nenhum calçado encontrado para essa combinação de filtros.</div></div></div>`;
    return;
  }

  grid.innerHTML = renderGroupedBands(filtered);
  bindCardEvents(grid);
  lucide.createIcons();
  observeReveals();
}

/* OFERTAS PAGE */
function initOfertasPage() {
  const tabsEl = document.getElementById('ofertasAudTabs');
  if (tabsEl) {
    const tabs = ['Todos', 'Masculino', 'Feminino', 'Infantil'];
    tabsEl.innerHTML = tabs.map(t => {
      const active = state.ofertasAud === t;
      return `<button type="button" data-oa="${t}" class="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition cursor-pointer ${
        active ? 'bg-white text-[#0f1115] shadow' : 'text-stone-200 hover:text-white'
      }">${t}</button>`;
    }).join('');
    tabsEl.querySelectorAll('button[data-oa]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.ofertasAud = btn.dataset.oa;
        initOfertasPage();
      });
    });
  }

  const grid = document.getElementById('ofertasGrid');
  if (!grid) return;
  const deals = PRODUCTS
    .filter(p => p.desconto >= 28 || p.destaque === 'Oferta')
    .filter(p => state.ofertasAud === 'Todos' || p.publico === state.ofertasAud)
    .sort((a, b) => b.desconto - a.desconto);

  const countEl = document.getElementById('ofertasCountLabel');
  if (countEl) countEl.textContent = `${deals.length} modelos selecionados com descontos especiais.`;

  if (!deals.length) {
    grid.innerHTML = `<div class="band-white py-20"><div class="max-w-7xl mx-auto px-4 sm:px-6 text-center text-stone-500 text-sm">Nenhuma oferta encontrada neste filtro.</div></div>`;
    return;
  }
  grid.innerHTML = renderGroupedBands(deals);
  bindCardEvents(grid);
  lucide.createIcons();
  observeReveals();
}

/* CHECKOUT PAGE */
function renderCheckout() {
  if (PAGE !== 'checkout') return;
  const itemsEl = document.getElementById('checkoutItems');
  const submitBtn = document.getElementById('checkoutSubmitBtn');
  if (!itemsEl) return;

  const subtotal = getCartSubtotal();
  const isFree = subtotal >= FREE_SHIPPING_THRESHOLD;
  let shipCost = 0;

  const shipInfo = document.getElementById('checkoutShippingInfo');
  const cepInput = document.getElementById('checkoutCepInput');
  if (state.shipping && cepInput && !cepInput.value && state.shipping.cep) {
    cepInput.value = state.shipping.cep;
  }

  if (state.shipping && state.shipping.ok) {
    shipCost = state.cart.length ? (isFree ? 0 : state.shipping.valor) : 0;
    if (shipInfo) {
      shipInfo.classList.remove('hidden');
      shipInfo.innerHTML = `<strong>${escapeHtml(state.shipping.regiao)}</strong> (${escapeHtml(state.shipping.cep)}) · Prazo estimado: <strong>${escapeHtml(state.shipping.prazo)}</strong> · Frete: <strong>${isFree ? 'GRÁTIS' : brl(shipCost)}</strong>`;
    }
  } else if (state.shipping && !state.shipping.ok) {
    if (shipInfo) {
      shipInfo.classList.remove('hidden');
      shipInfo.innerHTML = `<span class="text-red-600 font-semibold">${escapeHtml(state.shipping.erro)}</span>`;
    }
  } else if (shipInfo) {
    shipInfo.classList.add('hidden');
  }

  if (!state.cart.length) {
    itemsEl.innerHTML = `<div class="py-8 text-center text-stone-400 text-sm">Sua sacola está vazia.<br/><a href="/produtos.html" class="text-blue-600 font-semibold underline mt-2 inline-block">Ver catálogo de produtos</a></div>`;
  } else {
    itemsEl.innerHTML = state.cart.map((item, idx) => {
      const p = PRODUCTS.find(x => x.id === item.id);
      if (!p) return '';
      return `
        <div class="flex gap-3 items-center border border-stone-200 rounded-2xl p-3">
          <img src="${p.imagem}" alt="${escapeHtml(p.nome)}" class="w-16 h-16 rounded-xl object-cover bg-[#e6e7e9] shrink-0" />
          <div class="flex-1 min-w-0">
            <p class="font-semibold text-sm text-[#0f1115] truncate">${escapeHtml(p.nome)}</p>
            <p class="text-xs text-stone-500">Tam ${item.size} · ${brl(p.preco)}</p>
            <div class="mt-1.5 flex items-center gap-2">
              <button type="button" data-co-dec="${idx}" class="w-6 h-6 rounded border border-stone-200 text-xs hover:bg-stone-100 cursor-pointer">-</button>
              <span class="text-xs font-bold">${item.qty}</span>
              <button type="button" data-co-inc="${idx}" class="w-6 h-6 rounded border border-stone-200 text-xs hover:bg-stone-100 cursor-pointer">+</button>
              <button type="button" data-co-rem="${idx}" class="ml-auto text-xs text-red-500 hover:underline cursor-pointer">Remover</button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    itemsEl.querySelectorAll('button[data-co-inc]').forEach(btn => {
      btn.addEventListener('click', () => { state.cart[Number(btn.dataset.coInc)].qty += 1; saveCart(); renderCart(); renderCheckout(); });
    });
    itemsEl.querySelectorAll('button[data-co-dec]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.coDec);
        if (state.cart[idx].qty > 1) state.cart[idx].qty -= 1; else state.cart.splice(idx, 1);
        saveCart(); renderCart(); renderCheckout();
      });
    });
    itemsEl.querySelectorAll('button[data-co-rem]').forEach(btn => {
      btn.addEventListener('click', () => { state.cart.splice(Number(btn.dataset.coRem), 1); saveCart(); renderCart(); renderCheckout(); });
    });
  }

  const payment = (document.querySelector('input[name="payment"]:checked') || {}).value || 'pix';
  const pixDiscount = payment === 'pix' ? subtotal * 0.05 : 0;
  const total = Math.max(0, subtotal - pixDiscount + shipCost);

  const subEl = document.getElementById('coSubtotal');
  const shipEl = document.getElementById('coShipping');
  const pixRow = document.getElementById('coPixDiscountRow');
  const pixVal = document.getElementById('coPixDiscount');
  const totEl = document.getElementById('coTotal');

  if (subEl) subEl.textContent = brl(subtotal);
  if (shipEl) shipEl.textContent = !state.cart.length ? '—' : (isFree ? 'Grátis' : (state.shipping && state.shipping.ok ? brl(shipCost) : 'Calcule o CEP'));
  if (pixRow) pixRow.style.display = payment === 'pix' && subtotal > 0 ? 'flex' : 'none';
  if (pixVal) pixVal.textContent = `- ${brl(pixDiscount)}`;
  if (totEl) totEl.textContent = brl(total);
  if (submitBtn) submitBtn.disabled = state.cart.length === 0;
  lucide.createIcons();
}

/* ==================== LIGHTBOX ==================== */
function openLightbox(productId) {
  const p = PRODUCTS.find(x => x.id === productId);
  if (!p) return;
  state.lightboxProductId = p.id;
  document.getElementById('lightboxImg').src = p.imagem;
  document.getElementById('lightboxImg').alt = p.nome;
  document.getElementById('lightboxAud').textContent = p.publico;
  document.getElementById('lightboxCat').textContent = p.categoria;
  document.getElementById('lightboxDisc').textContent = `-${p.desconto}% OFF`;
  document.getElementById('lightboxTitle').textContent = p.nome;
  document.getElementById('lightboxColor').textContent = `Cor: ${p.cor}`;
  document.getElementById('lightboxDesc').textContent = p.descricao;
  document.getElementById('lightboxPrice').textContent = brl(p.preco);
  document.getElementById('lightboxOrigPrice').textContent = brl(p.preco_original);
  document.getElementById('lightboxInst').textContent = `ou 6x de ${brl(p.preco / 6)} sem juros`;

  const sizeSel = document.getElementById('lightboxSize');
  const current = state.selectedSizes[p.id] || p.tamanhos[0];
  sizeSel.innerHTML = p.tamanhos.map(s => `<option value="${s}" ${s === current ? 'selected' : ''}>${s}</option>`).join('');

  const modal = document.getElementById('lightboxModal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  requestAnimationFrame(() => {
    modal.classList.remove('opacity-0');
    modal.classList.add('is-open');
  });
  lucide.createIcons();
}

function closeLightbox() {
  const modal = document.getElementById('lightboxModal');
  if (!modal) return;
  modal.classList.remove('is-open');
  modal.classList.add('opacity-0');
  setTimeout(() => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
  }, 260);
}

/* ==================== CART & SHIPPING ==================== */
function flyShoeToCart(prod, triggerEl) {
  const cartBtn = document.getElementById('openCartBtn');
  if (!cartBtn || !prod) return;

  const targetRect = cartBtn.getBoundingClientRect();
  const sourceRect = triggerEl
    ? triggerEl.getBoundingClientRect()
    : { left: window.innerWidth / 2 - 38, top: window.innerHeight / 2 - 29, width: 76, height: 58 };

  const startX = sourceRect.left + sourceRect.width / 2 - 38;
  const startY = sourceRect.top + sourceRect.height / 2 - 29;
  const endX = targetRect.left + targetRect.width / 2 - 38;
  const endY = targetRect.top + targetRect.height / 2 - 29;
  const midX = (startX + endX) / 2;
  const midY = Math.min(startY, endY) - 110;

  const flyer = document.createElement('img');
  flyer.src = prod.imagem;
  flyer.alt = '';
  flyer.className = 'fly-shoe';
  flyer.style.left = `${startX}px`;
  flyer.style.top = `${startY}px`;
  document.body.appendChild(flyer);

  const anim = flyer.animate(
    [
      { transform: 'translate(0px, 0px) scale(1.15) rotate(0deg)', opacity: 1 },
      { transform: `translate(${midX - startX}px, ${midY - startY}px) scale(0.95) rotate(-14deg)`, opacity: 0.96, offset: 0.5 },
      { transform: `translate(${endX - startX}px, ${endY - startY}px) scale(0.28) rotate(12deg)`, opacity: 0.35 }
    ],
    {
      duration: 680,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards'
    }
  );

  anim.onfinish = () => {
    flyer.remove();
    cartBtn.classList.remove('cart-bump');
    void cartBtn.offsetWidth;
    cartBtn.classList.add('cart-bump');
    const badge = document.getElementById('cartCountBadge');
    if (badge) {
      badge.classList.remove('badge-pop');
      void badge.offsetWidth;
      badge.classList.add('badge-pop');
    }
  };
}

function addToCart(productId, size, triggerEl = null) {
  const prod = PRODUCTS.find(p => p.id === productId);
  if (!prod) return;
  flyShoeToCart(prod, triggerEl);
  const chosenSize = size || state.selectedSizes[productId] || prod.tamanhos[0];
  const existing = state.cart.find(item => item.id === productId && item.size === chosenSize);
  if (existing) existing.qty += 1;
  else state.cart.push({ id: productId, size: chosenSize, qty: 1 });
  saveCart();
  setTimeout(() => {
    renderCart();
    if (PAGE === 'checkout') renderCheckout();
  }, 520);
  showToast(`${prod.nome} (tam ${chosenSize}) adicionado à sacola!`);
}

async function calcularFreteAPI(cep) {
  const res = await fetch('/api/frete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ cep, subtotal: getCartSubtotal() }),
  });
  state.shipping = await res.json();
  saveShipping();
  renderCart();
  if (PAGE === 'checkout') renderCheckout();
}

function renderCart() {
  const totalItems = state.cart.reduce((s, i) => s + i.qty, 0);
  const badge = document.getElementById('cartCountBadge');
  if (badge) badge.textContent = String(totalItems);

  const subtotal = getCartSubtotal();
  const missing = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const pct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  const fsLabel = document.getElementById('freeShippingLabel');
  const fsPct = document.getElementById('freeShippingPct');
  const fsBar = document.getElementById('freeShippingBar');
  if (fsLabel) fsLabel.textContent = missing > 0 ? `Faltam ${brl(missing)} para frete grátis` : 'Você ganhou frete grátis!';
  if (fsPct) fsPct.textContent = `${pct}%`;
  if (fsBar) fsBar.style.width = `${pct}%`;

  const container = document.getElementById('cartItems');
  if (!container) return;

  if (!state.cart.length) {
    container.innerHTML = `<div class="py-12 text-center text-stone-400 text-sm">Sua sacola está vazia.<br/>Explore os 36 modelos ou chame o Chinelo!</div>`;
  } else {
    container.innerHTML = state.cart.map((item, idx) => {
      const p = PRODUCTS.find(x => x.id === item.id);
      if (!p) return '';
      return `
        <div class="flex gap-3 bg-white border border-stone-200 rounded-2xl p-3">
          <img src="${p.imagem}" alt="${escapeHtml(p.nome)}" class="w-16 h-16 rounded-xl object-cover bg-[#e6e7e9] shrink-0" />
          <div class="flex-1 min-w-0">
            <div class="flex items-start justify-between gap-2">
              <p class="font-semibold text-sm text-[#0f1115] truncate">${escapeHtml(p.nome)}</p>
              <button type="button" data-remove-idx="${idx}" class="text-stone-400 hover:text-red-500 cursor-pointer" aria-label="Remover"><i data-lucide="trash-2" class="w-4 h-4"></i></button>
            </div>
            <p class="text-xs text-stone-500">Tamanho ${item.size}</p>
            <div class="mt-2 flex items-center justify-between">
              <div class="inline-flex items-center border border-stone-200 rounded-lg overflow-hidden">
                <button type="button" data-dec-idx="${idx}" class="px-2 py-0.5 text-sm hover:bg-stone-100 cursor-pointer">-</button>
                <span class="px-2.5 text-xs font-semibold">${item.qty}</span>
                <button type="button" data-inc-idx="${idx}" class="px-2 py-0.5 text-sm hover:bg-stone-100 cursor-pointer">+</button>
              </div>
              <span class="text-sm font-bold text-[#0f1115]">${brl(p.preco * item.qty)}</span>
            </div>
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('button[data-inc-idx]').forEach(btn => {
      btn.addEventListener('click', () => { state.cart[Number(btn.dataset.incIdx)].qty += 1; saveCart(); renderCart(); renderCheckout(); });
    });
    container.querySelectorAll('button[data-dec-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.decIdx);
        if (state.cart[idx].qty > 1) state.cart[idx].qty -= 1; else state.cart.splice(idx, 1);
        saveCart(); renderCart(); renderCheckout();
      });
    });
    container.querySelectorAll('button[data-remove-idx]').forEach(btn => {
      btn.addEventListener('click', () => { state.cart.splice(Number(btn.dataset.removeIdx), 1); saveCart(); renderCart(); renderCheckout(); });
    });
  }

  const shipEl = document.getElementById('cartShippingResult');
  const shipValEl = document.getElementById('cartShippingValue');
  let shipCost = 0;
  if (state.shipping && state.shipping.ok) {
    if (shipEl) shipEl.classList.remove('hidden');
    const isFreeNow = subtotal >= FREE_SHIPPING_THRESHOLD;
    shipCost = state.cart.length ? (isFreeNow ? 0 : state.shipping.valor) : 0;
    if (shipEl) shipEl.innerHTML = `<span class="font-semibold text-stone-800">${escapeHtml(state.shipping.regiao)}</span> (${escapeHtml(state.shipping.cep)}) · Prazo: ${escapeHtml(state.shipping.prazo)}.`;
    if (shipValEl) shipValEl.textContent = !state.cart.length ? '—' : (isFreeNow ? 'Grátis' : brl(shipCost));
  } else if (state.shipping && !state.shipping.ok) {
    if (shipEl) {
      shipEl.classList.remove('hidden');
      shipEl.innerHTML = `<span class="text-red-600 font-medium">${escapeHtml(state.shipping.erro)}</span>`;
    }
    if (shipValEl) shipValEl.textContent = '—';
  } else {
    if (shipEl) shipEl.classList.add('hidden');
    if (shipValEl) shipValEl.textContent = subtotal >= FREE_SHIPPING_THRESHOLD && state.cart.length ? 'Grátis' : '—';
  }

  const subEl = document.getElementById('cartSubtotal');
  const totEl = document.getElementById('cartTotal');
  if (subEl) subEl.textContent = brl(subtotal);
  if (totEl) totEl.textContent = brl(subtotal + shipCost);
  lucide.createIcons();
}

/* ==================== CHINELO AI CHAT, MIC & DEEP LINKS ==================== */
function updateMascotStatus() {
  const greenDot = document.getElementById('mascotOnlineDot');
  const redBadge = document.getElementById('mascotUnreadBadge');
  const titleEl = document.getElementById('mascotBubbleTitle');
  const subEl = document.getElementById('mascotBubbleSub');
  if (!greenDot || !redBadge) return;

  if (state.unreadCount > 0) {
    greenDot.classList.add('hidden');
    redBadge.classList.remove('hidden');
    redBadge.textContent = String(state.unreadCount);
    if (titleEl) titleEl.textContent = state.unreadCount === 1 ? 'Nova resposta do Chinelo!' : `${state.unreadCount} novas respostas!`;
    if (subEl) subEl.textContent = 'Clique para abrir a conversa';
  } else {
    redBadge.classList.add('hidden');
    greenDot.classList.remove('hidden');
    if (titleEl) titleEl.textContent = 'Oi! Eu sou o Chinelo 👋';
    if (subEl) subEl.textContent = 'Ajudo a escolher seu calçado';
  }
}

function focusProduct(productId, openModal = true) {
  const p = PRODUCTS.find(x => x.id === productId);
  if (!p) return;

  if (PAGE !== 'produtos' && PAGE !== 'ofertas') {
    window.location.href = `/produtos.html#produto-${p.id}`;
    return;
  }

  closeDrawers();

  if (PAGE === 'produtos') {
    const isVisible =
      (state.audience === 'Todos' || p.publico === state.audience) &&
      (state.category === 'Todos' || p.categoria === state.category) &&
      (!state.onlyDeals || p.desconto >= 28) &&
      (!state.onlyBestSellers || p.destaque === 'Mais vendido');

    if (!isVisible) {
      state.audience = 'Todos';
      state.category = 'Todos';
      state.onlyDeals = false;
      state.onlyBestSellers = false;
      renderAudienceTabs();
      renderFilters();
      renderProducts();
    }
  }

  window.history.replaceState(null, '', `#produto-${p.id}`);
  setTimeout(() => {
    const card = document.getElementById(`produto-${p.id}`);
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      card.classList.add('is-visible', 'product-highlight');
      setTimeout(() => card.classList.remove('product-highlight'), 2400);
    } else if (PAGE === 'ofertas') {
      window.location.href = `/produtos.html#produto-${p.id}`;
      return;
    }
    if (openModal) setTimeout(() => openLightbox(p.id), 320);
  }, 80);
}

function checkHashProduct() {
  const hash = window.location.hash || '';
  if (hash.startsWith('#produto-')) {
    const pid = hash.replace('#produto-', '').trim();
    if (pid && PRODUCTS.some(x => x.id === pid)) {
      focusProduct(pid, true);
    }
  }
}

function formatAssistantMessage(text) {
  const safe = escapeHtml(text || '');
  const linkRegex = /(?:https?:\/\/[^\s<]+)?\/?(?:produtos\.html)?#produto-([a-zA-Z0-9_-]+)/g;
  return safe.replace(linkRegex, (match, pid) => {
    const p = PRODUCTS.find(x => x.id === pid);
    const label = p ? `Ver ${escapeHtml(p.nome)} (${brl(p.preco)})` : `Abrir produto (${escapeHtml(pid)})`;
    return `<button type="button" data-product-link="${escapeHtml(pid)}" class="inline-flex items-center gap-1.5 mt-1.5 mb-0.5 px-3 py-1.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition cursor-pointer align-middle">${label} →</button>`;
  });
}

function renderChat() {
  const box = document.getElementById('chatMessages');
  if (!box) return;
  box.innerHTML = state.messages.map(m => {
    if (m.role === 'user') {
      return `
        <div class="flex justify-end">
          <div class="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#0f1115] text-white px-4 py-2.5 text-sm leading-relaxed">${escapeHtml(m.text)}</div>
        </div>
      `;
    }
    return `
      <div class="flex items-end gap-2 justify-start">
        <img src="/assets/mascot-ia.jpg" alt="Chinelo" class="w-7 h-7 rounded-full object-cover border border-stone-200 shrink-0" />
        <div class="max-w-[84%] rounded-2xl rounded-bl-sm bg-white border ${m.error ? 'border-red-300 bg-red-50 text-red-700' : 'border-stone-200 text-stone-800'} px-4 py-3 text-sm leading-relaxed shadow-sm whitespace-pre-wrap">${m.error ? escapeHtml(m.text) : formatAssistantMessage(m.text)}</div>
      </div>
    `;
  }).join('');

  box.querySelectorAll('button[data-product-link]').forEach(btn => {
    btn.addEventListener('click', () => focusProduct(btn.dataset.productLink, true));
  });

  if (state.sending) {
    box.innerHTML += `
      <div class="flex items-end gap-2 justify-start">
        <img src="/assets/mascot-ia.jpg" alt="Chinelo" class="w-7 h-7 rounded-full object-cover border border-stone-200 shrink-0" />
        <div class="rounded-2xl rounded-bl-sm bg-white border border-stone-200 px-4 py-2.5 text-xs text-stone-500">Chinelo está digitando...</div>
      </div>
    `;
  }
  box.scrollTop = box.scrollHeight;
}

async function sendUserMessage(text) {
  const clean = text.trim();
  if (!clean || state.sending) return;
  state.messages.push({ role: 'user', text: clean });
  state.sending = true;
  saveChat();
  const sendBtn = document.getElementById('chatSendBtn');
  if (sendBtn) sendBtn.disabled = true;
  renderChat();

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: clean,
        subtotal: getCartSubtotal(),
        previous_interaction_id: state.previousInteractionId,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || 'Erro ao consultar o consultor.');
    state.previousInteractionId = data.interaction_id || null;
    state.messages.push({ role: 'assistant', text: data.reply || 'Não recebi texto de resposta.' });
    if (!state.aiDrawerOpen) {
      state.unreadCount += 1;
      updateMascotStatus();
    }
  } catch (err) {
    state.messages.push({ role: 'assistant', error: true, text: err.message });
    if (!state.aiDrawerOpen) {
      state.unreadCount += 1;
      updateMascotStatus();
    }
  } finally {
    state.sending = false;
    saveChat();
    if (sendBtn) sendBtn.disabled = false;
    renderChat();
  }
}

function openDrawer(which) {
  const backdrop = document.getElementById('drawerBackdrop');
  const ai = document.getElementById('aiDrawer');
  const cart = document.getElementById('cartDrawer');
  const bubble = document.getElementById('mascotBubble');
  if (backdrop) backdrop.classList.remove('hidden');
  if (bubble) bubble.classList.add('sm:hidden');
  if (which === 'ai') {
    if (cart) cart.classList.add('translate-x-full');
    if (ai) ai.classList.remove('translate-x-full');
    state.aiDrawerOpen = true;
    state.unreadCount = 0;
    updateMascotStatus();
    setTimeout(() => { const inp = document.getElementById('chatInput'); if (inp) inp.focus(); }, 220);
  } else {
    state.aiDrawerOpen = false;
    if (ai) ai.classList.add('translate-x-full');
    if (cart) cart.classList.remove('translate-x-full');
  }
}

function closeDrawers() {
  const backdrop = document.getElementById('drawerBackdrop');
  const ai = document.getElementById('aiDrawer');
  const cart = document.getElementById('cartDrawer');
  const bubble = document.getElementById('mascotBubble');
  if (backdrop) backdrop.classList.add('hidden');
  if (ai) ai.classList.add('translate-x-full');
  if (cart) cart.classList.add('translate-x-full');
  state.aiDrawerOpen = false;
  if (bubble) bubble.classList.remove('sm:hidden');
}

function initMicrophone() {
  const micBtn = document.getElementById('chatMicBtn');
  const input = document.getElementById('chatInput');
  if (!micBtn || !input) return;

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    micBtn.addEventListener('click', () => showToast('Seu navegador não suporta ditado por voz. Use Chrome ou Edge.'));
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'pt-BR';
  recognition.interimResults = true;
  recognition.continuous = false;

  let listening = false;
  let baseText = '';

  recognition.onstart = () => {
    listening = true;
    baseText = input.value.trim();
    micBtn.classList.add('is-recording');
    micBtn.title = 'Ouvindo... clique para parar';
    input.placeholder = 'Ouvindo você... pode falar!';
  };

  recognition.onresult = (event) => {
    let transcript = '';
    for (let i = 0; i < event.results.length; i++) {
      transcript += event.results[i][0].transcript;
    }
    input.value = baseText ? `${baseText} ${transcript.trim()}` : transcript.trim();
  };

  recognition.onerror = (event) => {
    if (event.error === 'not-allowed') showToast('Permita o acesso ao microfone no navegador.');
    else if (event.error !== 'no-speech' && event.error !== 'aborted') showToast('Não consegui captar o áudio. Tente novamente.');
  };

  recognition.onend = () => {
    listening = false;
    micBtn.classList.remove('is-recording');
    micBtn.title = 'Falar pelo microfone';
    input.placeholder = 'Pergunte ou clique no microfone...';
    input.focus();
  };

  micBtn.addEventListener('click', () => {
    if (listening) recognition.stop();
    else { try { recognition.start(); } catch { recognition.stop(); } }
  });
}

/* ==================== GLOBAL BINDINGS ==================== */
const on = (id, ev, fn) => { const el = document.getElementById(id); if (el) el.addEventListener(ev, fn); };

on('heroPrevBtn', 'click', () => { showHeroSlide(state.heroIndex - 1); startHeroAutoplay(); });
on('heroNextBtn', 'click', () => { showHeroSlide(state.heroIndex + 1); startHeroAutoplay(); });
document.querySelectorAll('#heroDots button').forEach(dot => {
  dot.addEventListener('click', () => { showHeroSlide(Number(dot.dataset.dot)); startHeroAutoplay(); });
});

on('floatingAiBtn', 'click', () => openDrawer('ai'));
on('mascotBubble', 'click', () => openDrawer('ai'));
on('closeAiBtn', 'click', closeDrawers);
on('openCartBtn', 'click', () => openDrawer('cart'));
on('closeCartBtn', 'click', closeDrawers);
on('drawerBackdrop', 'click', closeDrawers);

on('onlyDealsBtn', 'click', () => {
  state.onlyDeals = !state.onlyDeals;
  renderFilters();
  renderProducts();
});
on('bestSellerBtn', 'click', () => {
  state.onlyBestSellers = !state.onlyBestSellers;
  renderFilters();
  renderProducts();
});

on('closeLightboxBtn', 'click', closeLightbox);
on('lightboxModal', 'click', (e) => { if (e.target.id === 'lightboxModal') closeLightbox(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeLightbox(); closeDrawers(); closeWelcomeModal(); }
});
on('lightboxAddBtn', 'click', () => {
  if (!state.lightboxProductId) return;
  const sz = Number(document.getElementById('lightboxSize').value);
  state.selectedSizes[state.lightboxProductId] = sz;
  saveSizes();
  addToCart(state.lightboxProductId, sz, document.getElementById('lightboxImg'));
  closeLightbox();
});
on('lightboxAskBtn', 'click', () => {
  const p = PRODUCTS.find(x => x.id === state.lightboxProductId);
  if (!p) return;
  closeLightbox();
  openDrawer('ai');
  sendUserMessage(`Me fale mais sobre o ${p.nome} (${p.cor}) e mande o link dele.`);
});

on('newsletterForm', 'submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('newsletterInput');
  if (input && input.value.trim()) {
    showToast(`E-mail ${input.value.trim()} cadastrado com sucesso!`);
    input.value = '';
  }
});

document.querySelectorAll('.quick-prompt').forEach(btn => btn.addEventListener('click', () => sendUserMessage(btn.dataset.prompt)));
on('chatForm', 'submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('chatInput');
  if (!input) return;
  sendUserMessage(input.value);
  input.value = '';
});
on('cartCepForm', 'submit', (e) => {
  e.preventDefault();
  const inp = document.getElementById('cartCepInput');
  if (inp) calcularFreteAPI(inp.value);
});

// Checkout page bindings
on('checkoutCepForm', 'submit', (e) => {
  e.preventDefault();
  const inp = document.getElementById('checkoutCepInput');
  if (inp) calcularFreteAPI(inp.value);
});
document.querySelectorAll('input[name="payment"]').forEach(r => r.addEventListener('change', renderCheckout));
on('checkoutOrderForm', 'submit', (e) => {
  e.preventDefault();
  if (!state.cart.length) return;
  const name = (document.getElementById('custName').value || 'Cliente').trim();
  const orderId = 'VRT-' + Math.floor(100000 + Math.random() * 900000);
  const totText = document.getElementById('coTotal').textContent;
  state.cart = [];
  saveCart();
  renderCart();
  const layout = document.getElementById('checkoutLayout');
  const success = document.getElementById('checkoutSuccess');
  const summary = document.getElementById('checkoutOrderSummary');
  if (layout) layout.classList.add('hidden');
  if (success) success.classList.remove('hidden');
  if (summary) summary.textContent = `Obrigado, ${name}! Seu pedido ${orderId} no valor de ${totText} foi registrado com sucesso.`;
  lucide.createIcons();
});

window.addEventListener('hashchange', checkHashProduct);
initWelcomePopup();
initMicrophone();
updateMascotStatus();
startHeroAutoplay();
initRoadCanvas();
observeReveals();
renderChat();
lucide.createIcons();
loadProducts().catch(() => showToast('Inicie o backend Python para carregar os produtos.'));

window.addEventListener('load', () => {
  if (!window.location.hash) {
    window.scrollTo(0, 0);
  }
});
