const WHATSAPP_NUMBER = '5511940200288';

    const SERVICES = [
      {
        id: 'instalacao-residencial',
        title: 'Instalação Elétrica Residencial',
        category: 'residencial',
        led: 'amber',
        badge: 'Residencial',
        badgeStyle: 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300 border border-amber-300/60 dark:border-amber-400/40',
        desc: 'Passagem de fiação, instalação de tomadas, interruptores, conduítes, caixinhas e quadro de distribuição calculados na NBR 5410.',
        icon: '<path d="M13 2L4 14h7l-2 8 9-12h-7l2-8z"/>'
      },
      {
        id: 'iluminacao-led',
        title: 'Instalação de Iluminação e Perfil de LED',
        category: 'residencial',
        led: 'amber',
        badge: 'Iluminação',
        badgeStyle: 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300 border border-amber-300/60 dark:border-amber-400/40',
        desc: 'Instalação de spots, plafons de embutir ou sobrepor, pendentes, lustres e perfis de LED em gesso e marcenaria.',
        icon: '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>'
      },
      {
        id: 'manutencao-corretiva',
        title: 'Manutenção Corretiva',
        category: 'residencial',
        led: 'amber',
        badge: 'Reparo Rápido',
        badgeStyle: 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300 border border-amber-300/60 dark:border-amber-400/40',
        desc: 'Diagnóstico e solução de quedas de disjuntor, curtos, tomadas sem energia, chuveiros e torneiras elétricas.',
        icon: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'
      },
      {
        id: 'manutencao-preventiva',
        title: 'Manutenção Preventiva',
        category: 'residencial',
        led: 'amber',
        badge: 'Segurança',
        badgeStyle: 'bg-amber-100 text-amber-900 dark:bg-amber-500/20 dark:text-amber-300 border border-amber-300/60 dark:border-amber-400/40',
        desc: 'Revisão periódica de conexões, aperto de bornes, testes de carga e prevenção contra superaquecimento e gastos inesperados.',
        icon: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>'
      },
      {
        id: 'automacao-residencial',
        title: 'Automação Residencial',
        category: 'residencial',
        led: 'mint',
        badge: 'Casa Inteligente',
        badgeStyle: 'bg-teal-100 text-teal-900 dark:bg-teal-500/20 dark:text-accent-mint border border-teal-300/60 dark:border-accent-mint/40',
        desc: 'Controle iluminação, ar-condicionado, TV e rotinas da casa direto pelo celular com interruptores e módulos inteligentes.',
        icon: '<rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>'
      },
      {
        id: 'acrescimo-carga',
        title: 'Acréscimo de Carga com Emissão de TRT',
        category: 'tecnico',
        led: 'mint',
        badge: 'Técnico · TRT',
        badgeStyle: 'bg-teal-100 text-teal-900 dark:bg-teal-500/20 dark:text-accent-mint border border-teal-300/60 dark:border-accent-mint/40',
        desc: 'Cálculo de demanda para instalar ar-condicionado, aquecedores ou equipamentos de maior potência, com emissão de TRT.',
        icon: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 12h6"/><path d="M12 9v6"/>'
      },
      {
        id: 'padrao-coletivo',
        title: 'Projeto de Padrão Coletivo de Entrada',
        category: 'tecnico',
        led: 'mint',
        badge: 'Técnico',
        badgeStyle: 'bg-teal-100 text-teal-900 dark:bg-teal-500/20 dark:text-accent-mint border border-teal-300/60 dark:border-accent-mint/40',
        desc: 'Dimensionamento e documentação técnica para entradas de energia com múltiplos medidores em condomínios e imóveis geminados.',
        icon: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>'
      },
      {
        id: 'comandos-eletricos',
        title: 'Comandos Elétricos',
        category: 'tecnico',
        led: 'mint',
        badge: 'Industrial / Técnico',
        badgeStyle: 'bg-teal-100 text-teal-900 dark:bg-teal-500/20 dark:text-accent-mint border border-teal-300/60 dark:border-accent-mint/40',
        desc: 'Montagem e adequação de quadros de comandos elétricos para máquinas, bombas e aplicações industriais leves sob medida.',
        icon: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'
      },
      {
        id: 'planta-baixa',
        title: 'Projeto de Planta Baixa Elétrica',
        category: 'tecnico',
        led: 'mint',
        badge: 'Projeto',
        badgeStyle: 'bg-teal-100 text-teal-900 dark:bg-teal-500/20 dark:text-accent-mint border border-teal-300/60 dark:border-accent-mint/40',
        desc: 'Mapeamento prévio de pontos, circuitos e tubulações para evitar quebras desnecessárias e desperdício de material na obra.',
        icon: '<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>'
      },
      {
        id: 'consultoria-eletrica',
        title: 'Consultoria Elétrica',
        category: 'tecnico',
        led: 'mint',
        badge: 'Acompanhamento',
        badgeStyle: 'bg-teal-100 text-teal-900 dark:bg-teal-500/20 dark:text-accent-mint border border-teal-300/60 dark:border-accent-mint/40',
        desc: 'Acompanhamento técnico durante a obra para validar a lista de materiais, evitar desvios de execução e reduzir desperdícios.',
        icon: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>'
      }
    ];

    const REVIEWS = [
      {
        name: 'Sheila Barbosa',
        tag: 'Iluminação e torneira elétrica',
        text: 'Instalou luminárias nos corredores, quarto e banheiro e colocou torneira elétrica na cozinha com capricho.'
      },
      {
        name: 'Edvaldo Pedro',
        tag: 'Obra e pós-obra',
        text: 'Alto nível técnico, acompanhamento durante e depois da obra e entrega cumprida exatamente no prazo combinado.'
      },
      {
        name: 'Gabriel Lopes',
        tag: 'Qualidade técnica',
        text: 'Profissional qualificado e comprometido, executou tudo com cuidado, agilidade e excelente acabamento.'
      },
      {
        name: 'Neuza',
        tag: 'Luminárias e ventilador',
        text: 'Organizado, honesto e criativo na instalação das luminárias e do ventilador de teto. Atendimento impecável.'
      },
      {
        name: 'Wesley Silva',
        tag: 'Prazo e preço justo',
        text: 'Entregou o serviço dentro do prazo combinado com ótima qualidade e valor justo. Recomendo sem hesitar.'
      },
      {
        name: 'Vinícius Moura',
        tag: 'Cliente recorrente',
        text: 'Conhecimento técnico amplo e confiança total. Sempre que precisamos de qualquer serviço elétrico em casa, chamamos a Eletrons Tec.'
      },
      {
        name: 'Marcelo',
        tag: 'Equipe atenciosa',
        text: 'Equipe atenciosa, execução profissional no prazo certo e orçamento justo.'
      },
      {
        name: 'Vera',
        tag: 'Acabamento',
        text: 'Serviço executado com perfeição e qualidade do começo ao fim.'
      },
      {
        name: 'Paulo',
        tag: 'Serviço residencial',
        text: 'Trabalho de primeira e atendimento muito respeitoso. Só tenho a agradecer pelo resultado.'
      }
    ];

    const FAQS = [
      {
        q: 'Como funciona o orçamento pelo WhatsApp?',
        a: 'Você escolhe o serviço, informa seu bairro e manda um resumo (ou foto do quadro/local) pelo WhatsApp (11) 94020-0288. Avaliamos o escopo e passamos o valor com clareza antes de iniciar qualquer trabalho.'
      },
      {
        q: 'Vocês atendem serviços pequenos, como troca de tomada, fiação e luminária?',
        a: 'Sim. Atendemos tanto demandas residenciais do dia a dia (tomadas 127V/220V, disjuntores, chuveiros, luminárias, perfil de LED) quanto projetos intermediários e técnicos (quadros, acréscimo de carga e comandos).'
      },
      {
        q: 'A Eletrons Tec emite TRT para acréscimo de carga?',
        a: 'Sim. Realizamos o cálculo de carga para ar-condicionado, aquecedores e novos circuitos seguindo a NBR 5410, com emissão de TRT quando o projeto exige.'
      },
      {
        q: 'Quais regiões vocês atendem?',
        a: 'Nossa base fica no Parque São Francisco, em Ferraz de Vasconcelos (SP), com atendimento rápido em todo o Alto Tietê (Poá, Suzano, Itaquaquecetuba, Mogi das Cruzes) e Zona Leste de São Paulo.'
      },
      {
        q: 'Os materiais elétricos estão inclusos no serviço?',
        a: 'Você pode optar por fornecer os materiais seguindo nossa lista dimensionada na NBR 5410 ou solicitar o orçamento completo com mão de obra e componentes inclusos.'
      }
    ];

    let activeFilter = 'todos';
    let showAllReviews = false;

    function showToast(msg) {
      const toast = document.getElementById('toast');
      toast.textContent = msg;
      toast.classList.remove('hidden');
      clearTimeout(window.__toastTimer);
      window.__toastTimer = setTimeout(() => toast.classList.add('hidden'), 3200);
    }

    // ============ THEME SWITCH (WALL LIGHT SWITCH) ============
    function applyTheme(isDark) {
      document.documentElement.classList.toggle('dark', isDark);
      const btn = document.getElementById('themeSwitchBtn');
      const label = document.getElementById('themeSwitchLabel');
      btn.setAttribute('aria-checked', String(isDark));
      label.textContent = isDark ? 'ESCURO' : 'CLARO';
      try {
        localStorage.setItem('eletrons_theme', isDark ? 'dark' : 'light');
      } catch (e) {}
    }

    (function initTheme() {
      let saved = null;
      try { saved = localStorage.getItem('eletrons_theme'); } catch (e) {}
      applyTheme(saved === 'dark');
    })();

    let __switchAudioCtx = null;
    function playSwitchClickSound(isDark) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!__switchAudioCtx) __switchAudioCtx = new AudioCtx();
        if (__switchAudioCtx.state === 'suspended') __switchAudioCtx.resume();
        const now = __switchAudioCtx.currentTime;

        // Crisp mechanical rocker snap (short high-pass transient + body click)
        const osc = __switchAudioCtx.createOscillator();
        const gain = __switchAudioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(isDark ? 980 : 1240, now);
        osc.frequency.exponentialRampToValueAtTime(isDark ? 190 : 260, now + 0.032);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
        osc.connect(gain);
        gain.connect(__switchAudioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.04);

        // Secondary latch tick (14ms later, like a real wall switch)
        const osc2 = __switchAudioCtx.createOscillator();
        const gain2 = __switchAudioCtx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(isDark ? 520 : 680, now + 0.014);
        osc2.frequency.exponentialRampToValueAtTime(140, now + 0.042);
        gain2.gain.setValueAtTime(0.1, now + 0.014);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.046);
        osc2.connect(gain2);
        gain2.connect(__switchAudioCtx.destination);
        osc2.start(now + 0.014);
        osc2.stop(now + 0.05);
      } catch (e) {}
    }

    document.getElementById('themeSwitchBtn').addEventListener('click', (e) => {
      const btn = e.currentTarget;
      const nowDark = !document.documentElement.classList.contains('dark');
      applyTheme(nowDark);
      playSwitchClickSound(nowDark);
      btn.classList.remove('switch-clicked');
      void btn.offsetWidth;
      btn.classList.add('switch-clicked');
      clearTimeout(window.__switchAnimTimer);
      window.__switchAnimTimer = setTimeout(() => btn.classList.remove('switch-clicked'), 480);
      showToast(nowDark ? 'Interruptor ligado: Modo Escuro ativado.' : 'Interruptor desligado: Modo Claro ativado.');
    });

    // ============ SERVICES ============
    function renderServices() {
      const grid = document.getElementById('servicesGrid');
      const items = SERVICES.filter(s => {
        if (activeFilter === 'todos') return true;
        if (activeFilter === 'residencial' || activeFilter === 'tecnico') return s.category === activeFilter;
        if (activeFilter === 'iluminacao') return s.id === 'iluminacao-led';
        if (activeFilter === 'manutencao') return s.id === 'manutencao-corretiva' || s.id === 'manutencao-preventiva';
        if (activeFilter === 'automacao') return s.id === 'automacao-residencial';
        if (activeFilter === 'projetos') return ['acrescimo-carga', 'padrao-coletivo', 'planta-baixa', 'consultoria-eletrica'].includes(s.id);
        return true;
      });
      grid.innerHTML = items.map(s => `
        <article data-led="${s.led}" class="service-card flex flex-col justify-between p-6 rounded-xl bg-white dark:bg-[#161A20] border border-slate-200 dark:border-surface-slate">
          <div>
            <div class="flex items-start justify-between gap-3 mb-4">
              <span class="service-icon-box w-11 h-11 rounded-lg ${s.led === 'amber' ? 'bg-amber-50 dark:bg-amber-500/15 text-accent-amber dark:text-accent-volt' : 'bg-teal-50 dark:bg-teal-500/15 text-accent-teal dark:text-accent-mint'} flex items-center justify-center shrink-0" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${s.icon}</svg>
              </span>
              <span class="service-tag px-2.5 py-1 rounded-md font-mono text-[11px] font-semibold ${s.badgeStyle}">${s.badge}</span>
            </div>
            <h3 class="font-display font-bold text-lg text-ink-primary dark:text-white leading-snug">${s.title}</h3>
            <p class="mt-2 text-sm text-ink-secondary dark:text-slate-400 leading-relaxed">${s.desc}</p>
          </div>
          <div class="mt-5 pt-4 border-t border-slate-100 dark:border-surface-slate/70 flex items-center justify-between gap-2">
            <button type="button" data-select-service="${s.title}" class="select-service-btn inline-flex items-center gap-1.5 text-sm font-bold ${s.led === 'amber' ? 'text-accent-amber dark:text-accent-volt' : 'text-accent-teal dark:text-accent-mint'} hover:opacity-80 transition-opacity focus-ring rounded py-1">
              Pedir orçamento
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
            </button>
            <a href="https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent('Olá, Eletrons Tec! Gostaria de um orçamento para: ' + s.title)}" target="_blank" rel="noopener noreferrer" class="text-xs font-mono text-ink-secondary dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 underline">
              WhatsApp direto
            </a>
          </div>
        </article>
      `).join('');

      grid.querySelectorAll('.select-service-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const title = btn.getAttribute('data-select-service');
          const select = document.getElementById('serviceSelect');
          const match = Array.from(select.options).find(opt => opt.value.toLowerCase().includes(title.toLowerCase().slice(0, 18)));
          if (match) select.value = match.value;
          updatePreview();
          document.getElementById('orcamento').scrollIntoView({ behavior: 'smooth' });
          document.getElementById('locationInput').focus();
          showToast('Serviço selecionado no formulário de orçamento.');
        });
      });
    }

    function renderReviews() {
      const grid = document.getElementById('reviewsGrid');
      const visible = showAllReviews ? REVIEWS : REVIEWS.slice(0, 6);
      grid.innerHTML = visible.map(r => `
        <article class="p-6 rounded-xl bg-white dark:bg-[#161A20] border border-slate-200 dark:border-surface-slate flex flex-col justify-between gap-4 transition-colors">
          <div>
            <div class="flex items-center justify-between gap-2 mb-3">
              <span class="text-accent-amber dark:text-accent-volt text-base tracking-tight" aria-label="5 de 5 estrelas">★★★★★</span>
              <span class="font-mono text-[11px] text-ink-secondary dark:text-slate-400">${r.tag}</span>
            </div>
            <p class="text-sm text-ink-primary dark:text-slate-200 leading-relaxed">“${r.text}”</p>
          </div>
          <div class="pt-3 border-t border-slate-100 dark:border-surface-slate/70 flex items-center justify-between">
            <span class="font-bold text-sm text-ink-primary dark:text-white">${r.name}</span>
            <span class="text-xs text-accent-teal dark:text-accent-mint font-medium">Cliente atendido</span>
          </div>
        </article>
      `).join('');

      const btn = document.getElementById('toggleReviewsBtn');
      btn.textContent = showAllReviews ? 'Mostrar menos avaliações' : 'Ver todas as 9 avaliações';
    }

    function renderFaq() {
      const list = document.getElementById('faqList');
      list.innerHTML = FAQS.map((item, idx) => `
        <div class="rounded-xl bg-white dark:bg-[#161A20] border border-slate-200 dark:border-surface-slate overflow-hidden transition-colors">
          <button type="button" class="faq-btn w-full min-h-[54px] px-5 py-4 text-left flex items-center justify-between gap-4 font-display font-bold text-base sm:text-lg text-ink-primary dark:text-white hover:bg-slate-50 dark:hover:bg-[#1E242C] transition-colors focus-ring" aria-expanded="${idx === 0 ? 'true' : 'false'}" aria-controls="faq-panel-${idx}">
            <span>${item.q}</span>
            <svg class="faq-chevron shrink-0 text-accent-teal dark:text-accent-mint transition-transform ${idx === 0 ? 'rotate-180' : ''}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
          </button>
          <div id="faq-panel-${idx}" class="${idx === 0 ? '' : 'hidden'} px-5 pb-5 text-sm text-ink-secondary dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-surface-slate/70 pt-3">
            ${item.a}
          </div>
        </div>
      `).join('');

      list.querySelectorAll('.faq-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const panelId = btn.getAttribute('aria-controls');
          const panel = document.getElementById(panelId);
          const isOpen = btn.getAttribute('aria-expanded') === 'true';
          btn.setAttribute('aria-expanded', String(!isOpen));
          panel.classList.toggle('hidden', isOpen);
          btn.querySelector('.faq-chevron').classList.toggle('rotate-180', !isOpen);
        });
      });
    }

    function buildWhatsAppMessage() {
      const service = document.getElementById('serviceSelect').value;
      const loc = document.getElementById('locationInput').value.trim() || '[Seu bairro/cidade]';
      const details = document.getElementById('detailsInput').value.trim();
      let msg = `Olá, Eletrons Tec! Gostaria de solicitar um orçamento.\n\n• Serviço: ${service}\n• Bairro/Cidade: ${loc}`;
      if (details) msg += `\n• Detalhes: ${details}`;
      return msg;
    }

    function updatePreview() {
      document.getElementById('messagePreview').textContent = buildWhatsAppMessage();
    }

    // Filter Tags
    document.querySelectorAll('.service-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        activeFilter = tab.getAttribute('data-filter');
        document.querySelectorAll('.service-tab').forEach(t => {
          t.setAttribute('aria-selected', String(t === tab));
        });
        renderServices();
      });
    });

    // Hero Showcase Switcher
    const HERO_MEDIA = {
      panel: {
        src: document.getElementById('heroShowcaseImg').src,
        alt: 'Quadro de distribuição elétrica organizado com disjuntores e fiação dimensionada',
        caption: 'Quadro & Proteção · Padrão NBR 5410'
      },
      led: {
        src: document.getElementById('processLedImg').src,
        alt: 'Instalação real de iluminação em perfil de LED em marcenaria pela Eletrons Tec',
        caption: 'Projeto Real · Perfil de LED em Marcenaria'
      }
    };

    document.querySelectorAll('.hero-switch-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-hero-view');
        const media = HERO_MEDIA[key];
        const img = document.getElementById('heroShowcaseImg');
        img.src = media.src;
        img.alt = media.alt;
        document.getElementById('heroShowcaseCaption').textContent = media.caption;
        document.querySelectorAll('.hero-switch-btn').forEach(b => {
          const active = b === btn;
          b.className = active
            ? 'hero-switch-btn px-3 py-1.5 rounded-md text-xs font-semibold bg-accent-volt text-surface-dark transition-colors focus-ring-dark'
            : 'hero-switch-btn px-3 py-1.5 rounded-md text-xs font-semibold bg-surface-slate text-slate-200 hover:text-white transition-colors focus-ring-dark';
        });
      });
    });

    document.getElementById('toggleReviewsBtn').addEventListener('click', () => {
      showAllReviews = !showAllReviews;
      renderReviews();
    });

    ['serviceSelect', 'locationInput', 'detailsInput'].forEach(id => {
      document.getElementById(id).addEventListener('input', () => {
        if (id === 'locationInput') document.getElementById('locationError').classList.add('hidden');
        updatePreview();
      });
    });

    document.getElementById('quoteForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const locInput = document.getElementById('locationInput');
      if (!locInput.value.trim()) {
        document.getElementById('locationError').classList.remove('hidden');
        locInput.focus();
        return;
      }
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildWhatsAppMessage())}`;
      window.open(url, '_blank', 'noopener,noreferrer');
      showToast('Abrindo conversa no WhatsApp (11) 94020-0288...');
    });

    // Mobile menu
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const iconOpen = document.getElementById('menuIconOpen');
    const iconClose = document.getElementById('menuIconClose');

    mobileBtn.addEventListener('click', () => {
      const opening = mobileMenu.classList.contains('hidden');
      mobileMenu.classList.toggle('hidden', !opening);
      iconOpen.classList.toggle('hidden', opening);
      iconClose.classList.toggle('hidden', !opening);
      mobileBtn.setAttribute('aria-expanded', String(opening));
    });

    document.querySelectorAll('.mobile-nav-link').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        iconOpen.classList.remove('hidden');
        iconClose.classList.add('hidden');
        mobileBtn.setAttribute('aria-expanded', 'false');
      });
    });

    // Scroll Reveal Fade-In (safe on mobile & slow viewports)
    document.documentElement.classList.add('js-enabled');
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.02, rootMargin: '0px 0px -10px 0px' });
      revealEls.forEach(el => io.observe(el));
      // Failsafe: ensure tall mobile sections never stay hidden
      setTimeout(() => {
        revealEls.forEach(el => {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight + 120) el.classList.add('is-visible');
        });
      }, 600);
    } else {
      revealEls.forEach(el => el.classList.add('is-visible'));
    }

    // Init
    renderServices();
    renderReviews();
    renderFaq();
    updatePreview();
