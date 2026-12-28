(function () {
  const STORAGE_KEY = 'fruta_da_terra_cart_v1';
  const INITIAL_VISIBLE_PRODUCTS = 4;

  const state = {
    filter: 'todos',
    search: '',
    showAllProducts: false,
    slide: 0,
    delivery: 'retirada',
    payment: 'pix',
    drawerTab: 'sacolinha',
    orderConfirmed: null,
    cardQty: {},
    cart: loadCart(),
    statsAnimated: false
  };

  PRODUCTS.forEach(p => { state.cardQty[p.id] = 1; });

  function loadCart() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    return [
      { id: 'grauda-cx', qty: 2 },
      { id: 'baby-sem-semente', qty: 1 }
    ];
  }

  function saveCart() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart)); } catch (_) {}
  }

  const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const getProduct = id => PRODUCTS.find(p => p.id === id);

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-show'), 2300);
  }

  function bumpBadge() {
    const badge = document.getElementById('header-bag-count');
    badge.classList.remove('is-bump');
    void badge.offsetWidth;
    badge.classList.add('is-bump');
    setTimeout(() => badge.classList.remove('is-bump'), 260);
  }

  function cartTotals() {
    let count = 0, subtotal = 0, weightKg = 0;
    state.cart.forEach(item => {
      const p = getProduct(item.id);
      if (!p) return;
      count += item.qty;
      subtotal += p.price * item.qty;
      weightKg += p.weightKg * item.qty;
    });
    const qualifiesFree = subtotal >= FREE_SHIPPING_MIN;
    const shipping = state.delivery === 'entrega' && !qualifiesFree && subtotal > 0 ? BASE_DELIVERY_FEE : 0;
    const pixDiscount = state.payment === 'pix' ? subtotal * 0.03 : 0;
    const total = Math.max(0, subtotal + shipping - pixDiscount);
    return { count, subtotal, weightKg, shipping, pixDiscount, total, qualifiesFree };
  }

  /* ========== Scroll Reveal + Progress ========== */
  function initScrollEffects() {
    const header = document.getElementById('site-header');
    const bar = document.getElementById('scroll-progress');

    const onScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      if (bar) bar.style.width = `${pct}%`;
      if (header) header.classList.toggle('is-scrolled', scrollTop > 20);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            if (entry.target.id === 'stats-section' && !state.statsAnimated) {
              state.statsAnimated = true;
              animateStats();
            }
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

      document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
      const statsEl = document.getElementById('stats-section');
      if (statsEl) obs.observe(statsEl);
      window.__cfRevealObserver = obs;
    } else {
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-visible'));
      animateStats();
    }
  }

  function observeNewReveals(container) {
    if (window.__cfRevealObserver) {
      container.querySelectorAll('.reveal:not(.is-visible)').forEach(el => window.__cfRevealObserver.observe(el));
    } else {
      container.querySelectorAll('.reveal').forEach(el => el.classList.add('is-visible'));
    }
  }

  /* ========== Impact Stats Count-up ========== */
  function renderStats() {
    const grid = document.getElementById('stats-grid');
    if (!grid) return;
    grid.innerHTML = IMPACT_STATS.map((s, idx) => `
      <div class="stat-card reveal reveal-delay-${idx + 1}">
        <div class="stat-number tabular" data-stat-target="${s.target}" data-prefix="${s.prefix}" data-suffix="${s.suffix}">${s.prefix}${s.target.toLocaleString('pt-BR')}${s.suffix}</div>
        <div class="stat-label">${s.label}</div>
        <div class="stat-note">${s.note}</div>
      </div>
    `).join('');
  }

  function animateStats() {
    document.querySelectorAll('[data-stat-target]').forEach(el => {
      const target = Number(el.dataset.statTarget);
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const duration = 1200;
      const start = performance.now();

      function tick(now) {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = Math.round(eased * target);
        el.textContent = `${prefix}${current.toLocaleString('pt-BR')}${suffix}`;
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }

  function renderTestimonials() {
    const root = document.getElementById('testimonials-grid');
    if (!root) return;
    root.innerHTML = TESTIMONIALS.map((t, idx) => `
      <article class="testi-card reveal reveal-delay-${idx + 1}">
        <div class="testi-stars" aria-label="5 de 5 estrelas">${t.stars}</div>
        <p class="testi-quote">${t.quote}</p>
        <div class="testi-author">
          <strong>${t.name}</strong>
          <span>${t.role}</span>
        </div>
      </article>
    `).join('');
  }

  /* ========== Hero Carousel ========== */
  let heroTimer = null;

  function renderHero() {
    const wrap = document.getElementById('hero-carousel');
    const slidesHTML = HERO_SLIDES.map((s, idx) => `
      <div class="hero-slide ${idx === 0 ? 'is-active' : ''}" data-slide="${idx}">
        <img src="${s.image}" alt="${s.alt}">
        <div class="hero-overlay">
          <div class="hero-content">
            <span class="badge badge-highlight">${s.badge}</span>
            <h1 class="hero-title">${s.title}</h1>
            <p class="hero-sub">${s.subtitle}</p>
            <div class="hero-actions">
              <button type="button" class="btn btn-primary btn-lg" data-hero-cta="${idx}">
                <span>${s.ctaPrimary}</span>
                <svg class="arrow-shift" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
              </button>
              <a class="btn btn-glass btn-lg" href="${s.ctaHref === '#pedido' ? '#catalogo' : s.ctaHref}">${s.ctaSecondary === 'Fazer pedido' ? 'Ver catálogo' : s.ctaSecondary}</a>
            </div>
          </div>
        </div>
      </div>
    `).join('');

    const dotsHTML = HERO_SLIDES.map((_, idx) => `
      <button type="button" class="hero-dot ${idx === 0 ? 'is-active' : ''}" data-goto-slide="${idx}" aria-label="Banner ${idx + 1}"></button>
    `).join('');

    wrap.innerHTML = `
      ${slidesHTML}
      <button type="button" class="hero-arrow hero-prev" id="hero-prev" aria-label="Slide anterior">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
      </button>
      <button type="button" class="hero-arrow hero-next" id="hero-next" aria-label="Próximo slide">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
      </button>
      <div class="hero-dots" role="tablist" aria-label="Banners">${dotsHTML}</div>
    `;

    wrap.querySelector('#hero-prev').addEventListener('click', () => { setSlide(state.slide - 1); startHeroAuto(); });
    wrap.querySelector('#hero-next').addEventListener('click', () => { setSlide(state.slide + 1); startHeroAuto(); });
    wrap.querySelectorAll('[data-goto-slide]').forEach(d => {
      d.addEventListener('click', () => { setSlide(Number(d.dataset.gotoSlide)); startHeroAuto(); });
    });

    wrap.querySelectorAll('[data-hero-cta]').forEach(btn => {
      btn.addEventListener('click', () => {
        const s = HERO_SLIDES[Number(btn.dataset.heroCta)];
        if (s.ctaFilter) {
          state.filter = s.ctaFilter;
          state.showAllProducts = false;
          syncFilterChips();
          renderProducts();
        }
        document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth' });
      });
    });

    wrap.addEventListener('mouseenter', () => clearInterval(heroTimer));
    wrap.addEventListener('mouseleave', startHeroAuto);
    startHeroAuto();
  }

  function setSlide(idx) {
    const total = HERO_SLIDES.length;
    state.slide = (idx + total) % total;
    document.querySelectorAll('.hero-slide').forEach(el => el.classList.toggle('is-active', Number(el.dataset.slide) === state.slide));
    document.querySelectorAll('.hero-dot').forEach(el => el.classList.toggle('is-active', Number(el.dataset.gotoSlide) === state.slide));
  }

  function startHeroAuto() {
    clearInterval(heroTimer);
    heroTimer = setInterval(() => setSlide(state.slide + 1), 5800);
  }

  /* ========== Catalog ========== */
  function syncFilterChips() {
    document.querySelectorAll('#catalog-filters .chip').forEach(c => {
      c.classList.toggle('is-active', c.dataset.cat === state.filter);
    });
  }

  function renderProducts() {
    const query = state.search.trim().toLowerCase();
    const list = PRODUCTS.filter(p => {
      const matchCat = state.filter === 'todos' || p.cat === state.filter;
      const matchText = !query || p.title.toLowerCase().includes(query) || p.unit.toLowerCase().includes(query) || p.weightPill.toLowerCase().includes(query);
      return matchCat && matchText;
    });

    const grid = document.getElementById('product-grid');
    const moreWrap = document.getElementById('catalog-more-wrap');
    const moreBtn = document.getElementById('toggle-more-btn');
    const moreLabel = document.getElementById('toggle-more-label');

    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><strong>Nenhum lote encontrado.</strong><p style="font-size:13px;">Tente limpar a busca ou escolher outra categoria.</p></div>`;
      if (moreWrap) moreWrap.hidden = true;
      return;
    }

    const isSearching = query.length > 0;
    const canToggleMore = !isSearching && list.length > INITIAL_VISIBLE_PRODUCTS;
    const visibleList = (canToggleMore && !state.showAllProducts)
      ? list.slice(0, INITIAL_VISIBLE_PRODUCTS)
      : list;

    if (moreWrap && moreBtn && moreLabel) {
      moreWrap.hidden = !canToggleMore;
      if (canToggleMore) {
        const remaining = list.length - INITIAL_VISIBLE_PRODUCTS;
        moreBtn.setAttribute('aria-expanded', String(state.showAllProducts));
        moreBtn.classList.toggle('is-expanded', state.showAllProducts);
        moreLabel.textContent = state.showAllProducts
          ? 'Mostrar menos'
          : `Mostrar mais (${remaining})`;
      }
    }

    grid.innerHTML = visibleList.map((p, idx) => {
      const badgeCls = p.status === 'ok' ? 'badge-ok' : p.status === 'warn' ? 'badge-warn' : 'badge-off';
      const disabled = p.status === 'off';
      const qty = state.cardQty[p.id] || 1;
      const perKg = p.price / p.weightKg;
      const delayCls = `reveal-delay-${(idx % 4) + 1}`;
      return `
        <article class="prod-card reveal ${delayCls}">
          <div class="prod-media">
            <img src="${p.image}" alt="${p.title}">
            <span class="badge ${badgeCls} prod-media-badge"><span class="badge-dot"></span>${p.statusLabel}</span>
            <span class="prod-weight-pill">${p.weightPill}</span>
          </div>
          <div class="prod-body">
            <h3 class="prod-title">${p.title}</h3>
            <span class="prod-unit">${p.unit}</span>
            <div class="prod-price-row">
              <span class="prod-price">${brl(p.price)}</span>
              <span class="prod-per-kg">${brl(perKg)}/kg</span>
            </div>
            <div class="prod-actions">
              <div class="stepper">
                <button type="button" data-card-dec="${p.id}" ${disabled ? 'disabled' : ''} aria-label="Diminuir">-</button>
                <span>${qty}</span>
                <button type="button" data-card-inc="${p.id}" ${disabled ? 'disabled' : ''} aria-label="Aumentar">+</button>
              </div>
              <button type="button" class="btn btn-primary btn-sm" style="flex:1;" data-add-cart="${p.id}" ${disabled ? 'disabled' : ''}>
                ${disabled ? 'Esgotado' : 'Adicionar'}
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    observeNewReveals(grid);

    grid.querySelectorAll('[data-card-dec]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.cardDec;
        state.cardQty[id] = Math.max(1, (state.cardQty[id] || 1) - 1);
        renderProducts();
      });
    });

    grid.querySelectorAll('[data-card-inc]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.cardInc;
        state.cardQty[id] = (state.cardQty[id] || 1) + 1;
        renderProducts();
      });
    });

    grid.querySelectorAll('[data-add-cart]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.addCart;
        const qty = state.cardQty[id] || 1;
        addToCart(id, qty);
      });
    });
  }

  /* ========== Cart & Checkout inside Slide-Over Drawer ========== */
  function addToCart(id, qty) {
    const p = getProduct(id);
    if (!p) return;
    state.orderConfirmed = null;
    const existing = state.cart.find(c => c.id === id);
    if (existing) existing.qty += qty;
    else state.cart.push({ id, qty });
    state.cardQty[id] = 1;
    saveCart();
    syncAllCartViews();
    bumpBadge();
    showToast(`${qty}× ${p.title} na sacolinha`);
  }

  function changeCartQty(id, delta) {
    const idx = state.cart.findIndex(c => c.id === id);
    if (idx === -1) return;
    const next = state.cart[idx].qty + delta;
    if (next <= 0) state.cart.splice(idx, 1);
    else state.cart[idx].qty = next;
    saveCart();
    syncAllCartViews();
  }

  function removeFromCart(id) {
    state.cart = state.cart.filter(c => c.id !== id);
    saveCart();
    syncAllCartViews();
  }

  function shippingBarHTML(subtotal) {
    const missing = Math.max(0, FREE_SHIPPING_MIN - subtotal);
    const pct = Math.min(100, (subtotal / FREE_SHIPPING_MIN) * 100);
    const msg = missing === 0
      ? 'Frete grátis liberado para entrega na região.'
      : `Faltam ${brl(missing)} para liberar frete grátis na entrega.`;
    return `<div class="progress-text">${msg}</div><div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>`;
  }

  function switchDrawerTab(tab) {
    state.drawerTab = tab;
    document.querySelectorAll('.drawer-tab').forEach(b => b.classList.toggle('is-active', b.dataset.dtab === tab));
    renderDrawer();
  }

  function renderDrawer() {
    const body = document.getElementById('drawer-body');
    const foot = document.getElementById('drawer-foot');
    const t = cartTotals();

    if (state.drawerTab === 'checkout') {
      if (state.orderConfirmed) {
        const oc = state.orderConfirmed;
        body.innerHTML = `
          <div class="confirm-box" style="padding:24px 16px;">
            <span class="badge badge-ok">Pedido registrado (simulação)</span>
            <h3 style="font-size:24px;">Obrigado, ${oc.name}!</h3>
            <p style="font-size:13.5px; color:var(--ink-muted); margin:0 0 14px;">
              Pedido <strong>${oc.code}</strong> · <strong>${oc.weightKg} kg</strong> · Total <strong>${brl(oc.total)}</strong><br>
              Pagamento: <strong>${oc.payment.toUpperCase()}</strong> (${oc.delivery === 'retirada' ? 'Retirada no galpão' : 'Entrega na banca'}).
            </p>
            <button type="button" class="btn btn-brand btn-sm" id="drw-new-order">Novo pedido</button>
          </div>
        `;
        foot.innerHTML = '';
        document.getElementById('drw-new-order').addEventListener('click', () => {
          state.orderConfirmed = null;
          state.cart = [{ id: 'grauda-cx', qty: 1 }];
          saveCart();
          state.drawerTab = 'sacolinha';
          syncAllCartViews();
          document.querySelectorAll('.drawer-tab').forEach(b => b.classList.toggle('is-active', b.dataset.dtab === 'sacolinha'));
        });
        return;
      }

      if (state.cart.length === 0) {
        body.innerHTML = `<div class="empty-state"><strong>Sacolinha vazia.</strong><p style="font-size:13px;">Adicione pelo menos um lote no catálogo para finalizar.</p><a href="#catalogo" class="btn btn-brand btn-sm" id="drw-back-cat">Ver catálogo</a></div>`;
        foot.innerHTML = '';
        document.getElementById('drw-back-cat').addEventListener('click', closeDrawer);
        return;
      }

      body.innerHTML = `
        <form id="drawer-checkout-form" style="display:flex; flex-direction:column; gap:14px;">
          <div class="field">
            <label for="drw-name">Nome completo</label>
            <input id="drw-name" class="input" type="text" required placeholder="Ex.: João Carlos Silva">
          </div>
          <div class="field">
            <label for="drw-phone">WhatsApp</label>
            <input id="drw-phone" class="input" type="tel" required placeholder="(11) 99999-0000">
          </div>
          <div class="field">
            <label for="drw-banca">Nome da banca / feira</label>
            <input id="drw-banca" class="input" type="text" placeholder="Ex.: Banca do João">
          </div>
          <div class="field">
            <label>Retirada ou entrega</label>
            <div class="radio-cards radio-cards-2">
              <button type="button" class="radio-card ${state.delivery === 'retirada' ? 'is-selected' : ''}" data-drw-del="retirada">
                <span class="radio-card-title">Retirada</span>
                <span class="radio-card-sub">Grátis · 4h30</span>
              </button>
              <button type="button" class="radio-card ${state.delivery === 'entrega' ? 'is-selected' : ''}" data-drw-del="entrega">
                <span class="radio-card-title">Entrega</span>
                <span class="radio-card-sub">${t.qualifiesFree ? 'Grátis!' : brl(BASE_DELIVERY_FEE)}</span>
              </button>
            </div>
          </div>
          ${state.delivery === 'entrega' ? `
            <div class="field">
              <label for="drw-addr">Endereço / referência da feira</label>
              <input id="drw-addr" class="input" type="text" placeholder="Rua, bairro e horário">
            </div>
          ` : ''}
          <div class="field">
            <label>Forma de pagamento</label>
            <div class="radio-cards radio-cards-3">
              <button type="button" class="radio-card ${state.payment === 'pix' ? 'is-selected' : ''}" data-drw-pay="pix" style="padding:10px 8px;">
                <span class="radio-card-title" style="font-size:13px;">Pix</span>
                <span class="radio-card-sub" style="font-size:11px;">3% off</span>
              </button>
              <button type="button" class="radio-card ${state.payment === 'dinheiro' ? 'is-selected' : ''}" data-drw-pay="dinheiro" style="padding:10px 8px;">
                <span class="radio-card-title" style="font-size:13px;">Dinheiro</span>
                <span class="radio-card-sub" style="font-size:11px;">Na hora</span>
              </button>
              <button type="button" class="radio-card ${state.payment === 'cartao' ? 'is-selected' : ''}" data-drw-pay="cartao" style="padding:10px 8px;">
                <span class="radio-card-title" style="font-size:13px;">Cartão</span>
                <span class="radio-card-sub" style="font-size:11px;">Déb/Créd</span>
              </button>
            </div>
          </div>
        </form>
      `;

      body.querySelectorAll('[data-drw-del]').forEach(btn => {
        btn.addEventListener('click', () => { state.delivery = btn.dataset.drwDel; renderDrawer(); });
      });
      body.querySelectorAll('[data-drw-pay]').forEach(btn => {
        btn.addEventListener('click', () => { state.payment = btn.dataset.drwPay; renderDrawer(); });
      });

      foot.innerHTML = `
        <div class="sum-row" style="padding:0;"><span>Carga estimada</span><strong>${t.weightKg} kg</strong></div>
        ${state.payment === 'pix' ? `<div class="sum-row" style="padding:0; color:var(--status-ok);"><span>Desconto Pix (3%)</span><span>- ${brl(t.pixDiscount)}</span></div>` : ''}
        <div class="sum-row" style="padding:0; font-size:17px; color:var(--ink);"><strong>Total</strong><strong>${brl(t.total)}</strong></div>
        <button type="button" class="btn btn-primary btn-full" id="drw-confirm-btn">Confirmar pedido</button>
      `;

      document.getElementById('drw-confirm-btn').addEventListener('click', () => {
        const nameInput = document.getElementById('drw-name');
        const name = (nameInput && nameInput.value.trim()) || 'Feirante';
        state.orderConfirmed = {
          name,
          code: 'CF-' + String(Math.floor(1000 + Math.random() * 9000)),
          weightKg: t.weightKg,
          total: t.total,
          payment: state.payment,
          delivery: state.delivery
        };
        renderDrawer();
      });
      return;
    }

    // Tab: Sacolinha
    if (state.cart.length === 0) {
      body.innerHTML = `<div class="empty-state"><strong>Sua sacolinha está vazia.</strong><p style="font-size:13px;">Escolha seus lotes no catálogo para continuar.</p><a href="#catalogo" class="btn btn-brand btn-sm" id="drw-go-cat">Ver catálogo</a></div>`;
      foot.innerHTML = '';
      document.getElementById('drw-go-cat').addEventListener('click', closeDrawer);
      return;
    }

    body.innerHTML = `
      <div class="progress-box">${shippingBarHTML(t.subtotal)}</div>
      ${state.cart.map(item => {
        const p = getProduct(item.id);
        return `
          <div class="cart-item" style="grid-template-columns:60px 1fr;">
            <img class="cart-thumb" style="width:60px;height:46px;" src="${p.image}" alt="${p.title}">
            <div>
              <div style="font-size:14px; font-weight:700;">${p.title}</div>
              <div class="tabular" style="font-size:13px; color:var(--brand); font-weight:600; margin:2px 0 6px;">${brl(p.price * item.qty)} · ${p.weightKg * item.qty} kg</div>
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <div class="stepper">
                  <button type="button" data-drw-dec="${p.id}">-</button>
                  <span>${item.qty}</span>
                  <button type="button" data-drw-inc="${p.id}">+</button>
                </div>
                <button type="button" class="btn btn-ghost btn-sm" data-drw-rem="${p.id}">Remover</button>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    `;

    body.querySelectorAll('[data-drw-dec]').forEach(b => b.addEventListener('click', () => changeCartQty(b.dataset.drwDec, -1)));
    body.querySelectorAll('[data-drw-inc]').forEach(b => b.addEventListener('click', () => changeCartQty(b.dataset.drwInc, 1)));
    body.querySelectorAll('[data-drw-rem]').forEach(b => b.addEventListener('click', () => removeFromCart(b.dataset.drwRem)));

    foot.innerHTML = `
      <div class="sum-row" style="padding:0;"><span>Carga estimada</span><strong>${t.weightKg} kg</strong></div>
      <div class="sum-row" style="padding:0; font-size:16px; color:var(--ink);"><strong>Subtotal</strong><strong>${brl(t.subtotal)}</strong></div>
      <button type="button" class="btn btn-primary btn-full" id="drw-go-checkout">Avançar para checkout</button>
    `;
    document.getElementById('drw-go-checkout').addEventListener('click', () => switchDrawerTab('checkout'));
  }

  function syncAllCartViews() {
    const { count } = cartTotals();
    document.getElementById('header-bag-count').textContent = String(count);
    renderDrawer();
  }

  function openDrawer() {
    document.getElementById('drawer-backdrop').classList.add('is-open');
    const d = document.getElementById('bag-drawer');
    d.classList.add('is-open');
    d.setAttribute('aria-hidden', 'false');
    renderDrawer();
  }

  function closeDrawer() {
    document.getElementById('drawer-backdrop').classList.remove('is-open');
    const d = document.getElementById('bag-drawer');
    d.classList.remove('is-open');
    d.setAttribute('aria-hidden', 'true');
  }

  function bindEvents() {
    document.getElementById('open-bag-btn').addEventListener('click', openDrawer);
    document.getElementById('close-bag-btn').addEventListener('click', closeDrawer);
    document.getElementById('drawer-backdrop').addEventListener('click', closeDrawer);

    document.querySelectorAll('.drawer-tab').forEach(btn => {
      btn.addEventListener('click', () => switchDrawerTab(btn.dataset.dtab));
    });

    const menuToggle = document.getElementById('menu-toggle');
    const nav = document.getElementById('main-nav');
    menuToggle.addEventListener('click', () => nav.classList.toggle('is-open'));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('is-open')));

    document.querySelectorAll('#catalog-filters .chip').forEach(chip => {
      chip.addEventListener('click', () => {
        state.filter = chip.dataset.cat;
        state.showAllProducts = false;
        syncFilterChips();
        renderProducts();
      });
    });

    document.getElementById('catalog-search').addEventListener('input', e => {
      state.search = e.target.value;
      renderProducts();
    });

    const toggleMoreBtn = document.getElementById('toggle-more-btn');
    if (toggleMoreBtn) {
      toggleMoreBtn.addEventListener('click', () => {
        const wasExpanded = state.showAllProducts;
        state.showAllProducts = !wasExpanded;
        renderProducts();
        if (wasExpanded) {
          const catEl = document.getElementById('catalogo');
          if (catEl) catEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }
  }

  /* ========== Welcome Intro Modal & Fruit-Ninja Realistic Slice Audio ========== */
  const INTRO_DURATION_MS = 7000;
  let introTimerId = null;
  let introIntervalId = null;
  let introSeqTimeouts = [];
  let introSoundEnabled = true;
  let audioCtx = null;

  function ensureAudioCtx() {
    if (!introSoundEnabled) return null;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  // Synthesized realistic swoosh + crisp juicy watermelon slice (no external audio files)
  function playSliceSound() {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;

      // 1) Blade air whoosh (bandpass noise sweep)
      const whooshLen = Math.floor(ctx.sampleRate * 0.24);
      const whooshBuf = ctx.createBuffer(1, whooshLen, ctx.sampleRate);
      const wData = whooshBuf.getChannelData(0);
      for (let i = 0; i < whooshLen; i++) {
        wData[i] = (Math.random() * 2 - 1) * Math.sin((i / whooshLen) * Math.PI);
      }
      const whoosh = ctx.createBufferSource();
      whoosh.buffer = whooshBuf;
      const wFilter = ctx.createBiquadFilter();
      wFilter.type = 'bandpass';
      wFilter.Q.setValueAtTime(2.6, now);
      wFilter.frequency.setValueAtTime(3400, now);
      wFilter.frequency.exponentialRampToValueAtTime(520, now + 0.22);
      const wGain = ctx.createGain();
      wGain.gain.setValueAtTime(0.001, now);
      wGain.gain.linearRampToValueAtTime(0.28, now + 0.05);
      wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
      whoosh.connect(wFilter).connect(wGain).connect(ctx.destination);
      whoosh.start(now);

      // 2) Juicy impact crunch & rind snap
      const hitT = now + 0.14;
      const snapOsc = ctx.createOscillator();
      snapOsc.type = 'triangle';
      snapOsc.frequency.setValueAtTime(260, hitT);
      snapOsc.frequency.exponentialRampToValueAtTime(58, hitT + 0.12);
      const snapGain = ctx.createGain();
      snapGain.gain.setValueAtTime(0.26, hitT);
      snapGain.gain.exponentialRampToValueAtTime(0.001, hitT + 0.14);
      snapOsc.connect(snapGain).connect(ctx.destination);
      snapOsc.start(hitT);
      snapOsc.stop(hitT + 0.15);

      // 3) Wet splash burst
      const splatLen = Math.floor(ctx.sampleRate * 0.30);
      const splatBuf = ctx.createBuffer(1, splatLen, ctx.sampleRate);
      const sData = splatBuf.getChannelData(0);
      for (let i = 0; i < splatLen; i++) {
        const env = Math.pow(1 - i / splatLen, 2.2);
        sData[i] = (Math.random() * 2 - 1) * env;
      }
      const splat = ctx.createBufferSource();
      splat.buffer = splatBuf;
      const sFilter = ctx.createBiquadFilter();
      sFilter.type = 'bandpass';
      sFilter.Q.setValueAtTime(1.1, hitT);
      sFilter.frequency.setValueAtTime(1450, hitT);
      sFilter.frequency.exponentialRampToValueAtTime(420, hitT + 0.28);
      const sGain = ctx.createGain();
      sGain.gain.setValueAtTime(0.22, hitT);
      sGain.gain.exponentialRampToValueAtTime(0.001, hitT + 0.29);
      splat.connect(sFilter).connect(sGain).connect(ctx.destination);
      splat.start(hitT);

      // 4) Soft steel chime tail
      const chime = ctx.createOscillator();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(1920, hitT);
      chime.frequency.exponentialRampToValueAtTime(1180, hitT + 0.18);
      const cGain = ctx.createGain();
      cGain.gain.setValueAtTime(0.045, hitT);
      cGain.gain.exponentialRampToValueAtTime(0.001, hitT + 0.20);
      chime.connect(cGain).connect(ctx.destination);
      chime.start(hitT);
      chime.stop(hitT + 0.21);
    } catch (_) {}
  }

  function spawnJuiceParticles(container) {
    if (!container) return;
    container.innerHTML = '';
    const palette = ['#D63D41', '#FF5C62', '#B91C22', '#F29A9C', '#FAF8F3'];
    for (let i = 0; i < 34; i++) {
      const p = document.createElement('span');
      const isSeed = i >= 28;
      p.className = isSeed ? 'juice-drop is-seed' : 'juice-drop';
      const angle = (Math.random() * Math.PI * 2);
      const dist = 56 + Math.random() * 145;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist + 24;
      const size = isSeed ? 6 : (4 + Math.random() * 8);
      p.style.width = `${size}px`;
      p.style.height = isSeed ? `${size * 1.45}px` : `${size}px`;
      p.style.background = isSeed ? '#1C221E' : palette[i % palette.length];
      p.style.setProperty('--dx', `${dx.toFixed(1)}px`);
      p.style.setProperty('--dy', `${dy.toFixed(1)}px`);
      p.style.setProperty('--rot', `${(Math.random() * 260 - 130).toFixed(0)}deg`);
      p.style.setProperty('--dur', `${(0.55 + Math.random() * 0.32).toFixed(2)}s`);
      container.appendChild(p);
    }
  }

  function clearIntroTimers() {
    if (introTimerId) { clearTimeout(introTimerId); introTimerId = null; }
    if (introIntervalId) { clearInterval(introIntervalId); introIntervalId = null; }
    introSeqTimeouts.forEach(t => clearTimeout(t));
    introSeqTimeouts = [];
  }

  function closeIntroModal() {
    const modal = document.getElementById('intro-modal');
    if (!modal || !modal.classList.contains('is-open')) return;
    clearIntroTimers();
    modal.classList.remove('is-open');
    document.body.classList.remove('intro-lock');
  }

  function playIntroSequence(fromUserClick = false) {
    const stage = document.getElementById('intro-stage');
    const melonWrap = document.getElementById('intro-melon-wrap');
    const flash = document.getElementById('intro-flash');
    const particles = document.getElementById('intro-particles');
    const content = document.getElementById('intro-content');
    const fill = document.getElementById('intro-timer-fill');
    const secEl = document.getElementById('intro-sec');
    if (!stage || !melonWrap || !content || !fill || !secEl) return;

    clearIntroTimers();

    // Reset visual classes
    stage.classList.remove('is-slashing', 'is-shake');
    melonWrap.classList.remove('is-ready', 'is-sliced');
    if (flash) flash.classList.remove('is-active');
    if (particles) particles.innerHTML = '';
    content.classList.remove('is-visible');

    // Restart countdown progress bar (7 seconds)
    fill.style.transition = 'none';
    fill.style.transform = 'scaleX(1)';
    secEl.textContent = '7';
    void fill.offsetWidth;
    fill.style.transition = `transform ${INTRO_DURATION_MS}ms linear`;
    fill.style.transform = 'scaleX(0)';

    const startedAt = Date.now();
    introIntervalId = setInterval(() => {
      const left = Math.max(0, Math.ceil((INTRO_DURATION_MS - (Date.now() - startedAt)) / 1000));
      secEl.textContent = String(left);
    }, 200);
    introTimerId = setTimeout(closeIntroModal, INTRO_DURATION_MS);

    // Trigger choreography
    introSeqTimeouts.push(setTimeout(() => {
      melonWrap.classList.add('is-ready');
    }, 60));

    introSeqTimeouts.push(setTimeout(() => {
      stage.classList.add('is-slashing');
      if (fromUserClick || introSoundEnabled) playSliceSound();
    }, 420));

    introSeqTimeouts.push(setTimeout(() => {
      melonWrap.classList.add('is-sliced');
      stage.classList.add('is-shake');
      if (flash) flash.classList.add('is-active');
      spawnJuiceParticles(particles);
    }, 610));

    introSeqTimeouts.push(setTimeout(() => {
      content.classList.add('is-visible');
    }, 900));
  }

  function openIntroModal(fromUserClick = false) {
    const modal = document.getElementById('intro-modal');
    if (!modal) return;
    modal.classList.add('is-open');
    document.body.classList.add('intro-lock');
    playIntroSequence(fromUserClick);
  }

  function updateSoundBtnUI() {
    const onIcon = document.getElementById('intro-sound-on');
    const offIcon = document.getElementById('intro-sound-off');
    if (!onIcon || !offIcon) return;
    onIcon.style.display = introSoundEnabled ? 'block' : 'none';
    offIcon.style.display = introSoundEnabled ? 'none' : 'block';
  }

  function initIntroModal() {
    const closeX = document.getElementById('intro-close-x');
    const enterBtn = document.getElementById('intro-enter-btn');
    const replayBtn = document.getElementById('intro-replay-btn');
    const soundBtn = document.getElementById('intro-sound-btn');
    const backdrop = document.getElementById('intro-backdrop');
    const reopenBtn = document.getElementById('reopen-intro-btn');

    if (closeX) closeX.addEventListener('click', closeIntroModal);
    if (enterBtn) enterBtn.addEventListener('click', closeIntroModal);
    if (backdrop) backdrop.addEventListener('click', closeIntroModal);
    if (replayBtn) replayBtn.addEventListener('click', () => playIntroSequence(true));
    if (reopenBtn) reopenBtn.addEventListener('click', () => openIntroModal(true));
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        introSoundEnabled = !introSoundEnabled;
        updateSoundBtnUI();
        if (introSoundEnabled) ensureAudioCtx();
      });
    }

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeIntroModal();
    });

    updateSoundBtnUI();
    openIntroModal(false);
  }

    document.addEventListener('DOMContentLoaded', () => {
    renderHero();
    renderStats();
    renderTestimonials();
    renderProducts();
    syncAllCartViews();
    bindEvents();
    initScrollEffects();
    initIntroModal();
  });
})();
