(() => {
  const body = document.body;
  const btnEra = document.getElementById("btn-era");
  const btnMode = document.getElementById("btn-mode");
  const eraLabel = document.getElementById("era-label");
  const modeLabel = document.getElementById("mode-label");
  const badgeText = document.getElementById("hero-badge-text");

  const SCENES = {
    "retro-house": {
      src: "./app/assets/retro-house.jpg",
      title: "Retrô 80s • Casa",
      sub: "Madeira quente, luz de válvula e janela para o bairro",
    },
    "retro-building": {
      src: "./app/assets/retro-building.jpg",
      title: "Retrô 80s • Prédio",
      sub: "Estante de vinis clássicos e vista ampla da cidade",
    },
    "cyber-building": {
      src: "./app/assets/cyber-building.jpg",
      title: "Cyberpunk 2077 • Prédio",
      sub: "Cobertura neon acima da metrópole futurista",
    },
    "cyber-house": {
      src: "./app/assets/cyber-house.jpg",
      title: "Cyberpunk 2077 • Casa",
      sub: "Estúdio tech-noir com LED dinâmico e chuva lá fora",
    },
  };

  // Preload room images
  Object.values(SCENES).forEach((s) => {
    const img = new Image();
    img.src = s.src;
  });

  // Hero stage preview switcher
  const stageImg = document.getElementById("stage-img");
  const stageTitle = document.getElementById("stage-title");
  const stageSub = document.getElementById("stage-sub");
  const tabs = document.querySelectorAll(".stage-tab");

  function setScene(key) {
    const item = SCENES[key];
    if (!item || !stageImg) return;
    stageImg.style.opacity = "0.22";
    setTimeout(() => {
      stageImg.src = item.src;
      stageImg.alt = item.title;
      if (stageTitle) stageTitle.textContent = item.title;
      if (stageSub) stageSub.textContent = item.sub;
      stageImg.style.opacity = "1";
    }, 140);

    tabs.forEach((btn) => {
      const match = btn.dataset.scene === key;
      btn.classList.toggle("active", match);
      btn.setAttribute("aria-pressed", String(match));
    });
  }

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => setScene(btn.dataset.scene));
  });

  // Era (steampunk / cyber) & Mode (dark / light)
  const savedEra = localStorage.getItem("nv_landing_era") || "cyber";
  const savedMode = localStorage.getItem("nv_landing_mode") || "dark";

  function applyTheme(era, mode, syncScene = false) {
    body.dataset.era = era;
    body.dataset.mode = mode;
    localStorage.setItem("nv_landing_era", era);
    localStorage.setItem("nv_landing_mode", mode);

    if (eraLabel) {
      eraLabel.textContent = era === "cyber" ? "Cyberpunk 2077" : "Steampunk 80s";
    }
    if (modeLabel) {
      modeLabel.textContent = mode === "dark" ? "Dark" : "Light";
    }
    if (badgeText) {
      badgeText.textContent =
        era === "cyber"
          ? "Edição Cyberpunk 2077 • Neon & LED Ativos"
          : "Edição Steampunk 80s • Latão & Válvulas";
    }

    document.querySelectorAll("[data-set-era]").forEach((el) => {
      el.classList.toggle("btn-primary", el.dataset.setEra === era);
      el.classList.toggle("btn-secondary", el.dataset.setEra !== era);
    });

    if (syncScene) {
      setScene(era === "cyber" ? "cyber-building" : "retro-house");
    }
  }

  applyTheme(savedEra, savedMode, true);

  btnEra?.addEventListener("click", () => {
    const next = body.dataset.era === "cyber" ? "steampunk" : "cyber";
    applyTheme(next, body.dataset.mode, true);
  });

  btnMode?.addEventListener("click", () => {
    const next = body.dataset.mode === "dark" ? "light" : "dark";
    applyTheme(body.dataset.era, next, false);
  });

  document.querySelectorAll("[data-set-era]").forEach((el) => {
    el.addEventListener("click", () => {
      applyTheme(el.dataset.setEra, body.dataset.mode, true);
    });
  });

  // Spotlight radial nos cards seguindo o cursor
  document.querySelectorAll(".glow-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  // Partículas LED sutis subindo no fundo
  const sparkLayer = document.getElementById("spark-layer");
  if (sparkLayer) {
    const count = 18;
    for (let i = 0; i < count; i++) {
      const dot = document.createElement("span");
      dot.className = "spark";
      dot.style.left = `${(i * 5.8 + (i % 3) * 2.4) % 98}%`;
      dot.style.animationDuration = `${9 + (i % 7) * 2.1}s`;
      dot.style.animationDelay = `${(i % 9) * -1.4}s`;
      const size = 2.5 + (i % 3) * 1.4;
      dot.style.width = `${size}px`;
      dot.style.height = `${size}px`;
      sparkLayer.appendChild(dot);
    }
  }

  // Modal de boas-vindas com vitrola girando
  const modal = document.getElementById("welcome-modal");
  const modalClose = document.getElementById("modal-close");
  const modalExplore = document.getElementById("modal-explore");
  const modalSkip = document.getElementById("modal-skip");
  const reopenModal = document.getElementById("reopen-modal");

  function openModal() {
    if (!modal) return;
    modal.hidden = false;
    modal.classList.remove("closing");
  }

  function closeModal() {
    if (!modal) return;
    if (modalSkip && modalSkip.checked) {
      localStorage.setItem("nv_hide_welcome", "1");
    }
    modal.classList.add("closing");
    setTimeout(() => {
      modal.hidden = true;
      modal.classList.remove("closing");
    }, 300);
  }

  if (modal && localStorage.getItem("nv_hide_welcome") !== "1") {
    setTimeout(openModal, 420);
  }

  modalClose?.addEventListener("click", closeModal);
  modalExplore?.addEventListener("click", closeModal);
  reopenModal?.addEventListener("click", openModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) closeModal();
  });

  // Scroll reveal suave
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in-view"));
  }
})();
