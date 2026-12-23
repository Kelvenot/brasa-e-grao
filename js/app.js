/* ==========================================================================
   BRASA & GRÃO — Orquestração Geral, Tema (Dark-mode wipe), Sacola e Interações
   ========================================================================== */

(function (global) {
  'use strict';

  const STORAGE_THEME = 'brasa-theme';
  const STORAGE_BAG = 'brasa-bag';

  const fmtBRL = (val) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  function getToastContainer() {
    return document.getElementById('toast-container');
  }

  function showToast(message, actionLabel, onAction) {
    const container = getToastContainer();
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';

    const span = document.createElement('span');
    span.textContent = message;
    toast.appendChild(span);

    let closed = false;
    const removeToast = () => {
      if (closed) return;
      closed = true;
      toast.remove();
    };

    if (actionLabel && typeof onAction === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = actionLabel;
      btn.addEventListener('click', () => {
        onAction();
        removeToast();
      });
      toast.appendChild(btn);
    }

    container.appendChild(toast);
    setTimeout(removeToast, actionLabel ? 4200 : 2800);
  }

  /* ------------------------------------------------------------------------
     1. TEMA COM DARK-MODE WIPE (View Transitions API + fallback)
     ------------------------------------------------------------------------ */
  function initTheme() {
    const params = new URLSearchParams(window.location.search);
    const paramTheme = params.get('theme');
    let saved = null;
    try {
      saved = localStorage.getItem(STORAGE_THEME);
    } catch (_) {}

    const initial = paramTheme === 'dark' || paramTheme === 'light'
      ? paramTheme
      : (saved === 'dark' || saved === 'light' ? saved : 'light');

    applyTheme(initial, false);

    const toggle = document.getElementById('theme-toggle');
    if (!toggle) return;

    toggle.addEventListener('click', (ev) => {
      const current = document.documentElement.getAttribute('data-theme') || 'light';
      const next = current === 'light' ? 'dark' : 'light';
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!document.startViewTransition || reduce) {
        applyTheme(next, true);
        return;
      }

      const rect = toggle.getBoundingClientRect();
      const x = ev.clientX || rect.left + rect.width / 2;
      const y = ev.clientY || rect.top + rect.height / 2;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = document.startViewTransition(() => {
        applyTheme(next, true);
      });

      transition.ready.then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`
            ]
          },
          {
            duration: 560,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)'
          }
        );
      }).catch(() => {});
    });
  }

  function applyTheme(theme, persist) {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#130E0B' : '#FAF6F0');
    }
    if (persist) {
      try {
        localStorage.setItem(STORAGE_THEME, theme);
      } catch (_) {}
    }
  }

  /* ------------------------------------------------------------------------
     2. HEADER HIDE-ON-SCROLL & MENU MOBILE
     ------------------------------------------------------------------------ */
  function initHeader() {
    const header = document.getElementById('site-header');
    const menuToggle = document.getElementById('menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');

    let lastY = window.scrollY;
    window.addEventListener('scroll', () => {
      if (!header) return;
      const y = window.scrollY;
      const isMenuOpen = mobileNav && mobileNav.classList.contains('is-open');
      if (y > 160 && y > lastY + 8 && !isMenuOpen) {
        header.classList.add('is-hidden');
      } else if (y < lastY - 8 || y < 80) {
        header.classList.remove('is-hidden');
      }
      lastY = y;
    }, { passive: true });

    if (menuToggle && mobileNav) {
      const setMenu = (open) => {
        mobileNav.classList.toggle('is-open', open);
        menuToggle.setAttribute('aria-expanded', String(open));
      };
      menuToggle.addEventListener('click', () => {
        setMenu(!mobileNav.classList.contains('is-open'));
      });
      mobileNav.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setMenu(false));
      });
    }
  }

  /* ------------------------------------------------------------------------
     3. REVELAÇÃO DE GRUPOS E ODÔMETRO NAS ESTATÍSTICAS
     ------------------------------------------------------------------------ */
  function initRevealAndStats() {
    const groups = document.querySelectorAll('.reveal-group');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduce || !('IntersectionObserver' in window)) {
      groups.forEach((g) => g.classList.add('is-visible'));
      return;
    }

    const revealIO = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04, rootMargin: '0px 0px -20px 0px' });

    groups.forEach((g) => revealIO.observe(g));

    // Odômetro numérico exclusivo para estatísticas (nunca usado em preços)
    const statsStrip = document.getElementById('stats-strip');
    if (!statsStrip) return;

    const statsIO = new IntersectionObserver((entries, obs) => {
      if (!entries[0]?.isIntersecting) return;
      obs.unobserve(statsStrip);

      statsStrip.querySelectorAll('[data-count]').forEach((el) => {
        const target = parseFloat(el.dataset.count);
        const decimals = parseInt(el.dataset.decimals || '0', 10);
        const suffix = el.dataset.suffix || '';
        const start = performance.now();
        const duration = 920;

        function tick(now) {
          const t = Math.min(1, (now - start) / duration);
          const ease = 1 - Math.pow(1 - t, 3);
          const val = target * ease;
          const formatted = decimals > 0
            ? val.toFixed(decimals).replace('.', ',')
            : Math.round(val).toLocaleString('pt-BR');
          el.textContent = `${formatted}${suffix}`;
          if (t < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.35 });

    statsIO.observe(statsStrip);
  }

  /* ------------------------------------------------------------------------
     4. OVERLAYS (MODAIS & DRAWER)
     ------------------------------------------------------------------------ */
  function createOverlayController() {
    const backdrop = document.getElementById('backdrop');
    const bagDrawer = document.getElementById('bag-drawer');
    const lotModal = document.getElementById('lot-modal');
    const dsModal = document.getElementById('ds-modal');

    function closeAll() {
      backdrop.classList.remove('is-open');
      bagDrawer.classList.remove('is-open');
      bagDrawer.setAttribute('aria-hidden', 'true');

      [lotModal, dsModal].forEach((m) => {
        m.classList.remove('is-open');
        setTimeout(() => {
          if (!m.classList.contains('is-open')) m.hidden = true;
        }, 220);
      });
    }

    function openModal(modal) {
      closeAll();
      modal.hidden = false;
      backdrop.classList.add('is-open');
      requestAnimationFrame(() => modal.classList.add('is-open'));
    }

    function openDrawer() {
      closeAll();
      backdrop.classList.add('is-open');
      bagDrawer.classList.add('is-open');
      bagDrawer.setAttribute('aria-hidden', 'false');
    }

    backdrop.addEventListener('click', closeAll);
    document.querySelectorAll('[data-close-overlay]').forEach((btn) => {
      btn.addEventListener('click', closeAll);
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') closeAll();
    });

    return { openModal, openDrawer, closeAll, lotModal, dsModal };
  }

  /* ------------------------------------------------------------------------
     5. SACOLA DE DEGUSTAÇÃO (Delete Collapse + Desfazer 4s + Checkmark Draw)
     ------------------------------------------------------------------------ */
  function createBag(overlays) {
    const { LOTS } = global.BrasaEGrao.data;
    const countEl = document.getElementById('bag-count');
    const bodyEl = document.getElementById('bag-body');
    const footerEl = document.getElementById('bag-footer');
    const subtotalEl = document.getElementById('bag-subtotal');
    const checkoutBtn = document.getElementById('bag-checkout');

    let items = [];
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_BAG) || '[]');
      if (Array.isArray(saved)) items = saved;
    } catch (_) {}

    function save() {
      try {
        localStorage.setItem(STORAGE_BAG, JSON.stringify(items));
      } catch (_) {}
    }

    function totalCount() {
      return items.reduce((acc, it) => acc + it.qty, 0);
    }

    function addItem(lotId, grind) {
      const lot = LOTS.find((l) => l.id === lotId);
      if (!lot) return;

      const existing = items.find((i) => i.id === lotId && i.grind === grind);
      if (existing) {
        existing.qty += 1;
      } else {
        items.push({ id: lot.id, grind, qty: 1 });
      }
      save();
      render();
      showToast(`${lot.name} (${grind}) adicionado à sacola`, 'Abrir sacola', () => overlays.openDrawer());
    }

    function render() {
      countEl.textContent = String(totalCount());

      if (items.length === 0) {
        footerEl.style.display = 'none';
        bodyEl.innerHTML = `
          <div class="bag-empty">
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>
            <p>Sua sacola de degustação está vazia.</p>
            <button class="btn btn-secondary btn-sm" type="button" id="empty-explore">Explorar Safras</button>
          </div>
        `;
        const btn = document.getElementById('empty-explore');
        if (btn) {
          btn.addEventListener('click', () => {
            overlays.closeAll();
            document.getElementById('safras')?.scrollIntoView({ behavior: 'smooth' });
          });
        }
        return;
      }

      footerEl.style.display = 'flex';
      let subtotal = 0;
      bodyEl.innerHTML = '';

      items.forEach((entry, index) => {
        const lot = LOTS.find((l) => l.id === entry.id);
        if (!lot) return;
        const linePrice = lot.price * entry.qty;
        subtotal += linePrice;

        const row = document.createElement('div');
        row.className = 'bag-item';
        row.innerHTML = `
          <img src="${lot.image}" alt="${lot.imageAlt}">
          <div class="bag-item__meta">
            <span class="bag-item__title">${lot.name}</span>
            <span class="bag-item__sub mono-num">${lot.code} · ${entry.grind}</span>
            <div class="bag-qty">
              <button type="button" data-delta="-1" aria-label="Diminuir quantidade">−</button>
              <span class="mono-num" style="font-size:0.8rem; font-weight:700; min-width:18px; text-align:center;">${entry.qty}</span>
              <button type="button" data-delta="1" aria-label="Aumentar quantidade">+</button>
            </div>
          </div>
          <div class="bag-item__right">
            <span class="bag-item__price mono-num">${fmtBRL(linePrice)}</span>
            <button class="bag-remove" type="button">Remover</button>
          </div>
        `;

        row.querySelectorAll('[data-delta]').forEach((b) => {
          b.addEventListener('click', () => {
            const delta = Number(b.dataset.delta);
            const nextQty = entry.qty + delta;
            if (nextQty <= 0) {
              removeWithCollapse(row, index);
            } else {
              entry.qty = nextQty;
              save();
              render();
            }
          });
        });

        row.querySelector('.bag-remove').addEventListener('click', () => {
          removeWithCollapse(row, index);
        });

        bodyEl.appendChild(row);
      });

      subtotalEl.textContent = fmtBRL(subtotal);
    }

    function removeWithCollapse(rowEl, index) {
      const removed = items[index];
      const lot = LOTS.find((l) => l.id === removed.id);
      rowEl.classList.add('is-collapsing');

      setTimeout(() => {
        items.splice(index, 1);
        save();
        render();

        showToast(`${lot ? lot.name : 'Item'} removido.`, 'Desfazer', () => {
          items.splice(index, 0, removed);
          save();
          render();
        });
      }, 240);
    }

    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        if (items.length === 0) return;
        items = [];
        save();
        countEl.textContent = '0';
        footerEl.style.display = 'none';
        bodyEl.innerHTML = `
          <div class="bag-empty">
            <svg class="checkmark-svg is-drawn" viewBox="0 0 52 52" aria-hidden="true">
              <circle class="checkmark-circle" cx="26" cy="26" r="24"/>
              <path class="checkmark-check" d="M15 27 L23 35 L38 18"/>
            </svg>
            <h3 style="margin-top:8px;">Degustação registrada localmente</h3>
            <p class="studio-panel__sub">Nenhum pagamento foi processado. Esta simulação valida o fluxo completo de confirmação com <em>Checkmark draw</em>.</p>
          </div>
        `;
      });
    }

    document.getElementById('bag-open')?.addEventListener('click', () => {
      render();
      overlays.openDrawer();
    });

    render();
    return { addItem };
  }

  /* ------------------------------------------------------------------------
     6. GRADE DE MICRO-LOTES, FILTROS & MODAL DE FICHA SENSORIAL
     ------------------------------------------------------------------------ */
  function initLots(bag, overlays) {
    const { LOTS } = global.BrasaEGrao.data;
    const grid = document.getElementById('lots-grid');
    const filterButtons = document.querySelectorAll('[data-filter]');
    if (!grid) return;

    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function openLotModal(lot) {
      document.getElementById('lot-modal-code').textContent = `${lot.code} · ${lot.harvest}`;
      document.getElementById('lot-modal-title').textContent = lot.name;
      const content = document.getElementById('lot-modal-content');
      content.innerHTML = `
        <div class="lot-modal-grid">
          <img src="${lot.image}" alt="${lot.imageAlt}">
          <div>
            <p class="studio-panel__sub">${lot.summary}</p>
            <div class="lot-modal-specs">
              <div class="telemetry-box"><span class="telemetry-box__lbl">Produtor</span><strong style="font-size:0.86rem;">${lot.producer}</strong></div>
              <div class="telemetry-box"><span class="telemetry-box__lbl">Variedade</span><strong style="font-size:0.86rem;">${lot.variety}</strong></div>
              <div class="telemetry-box"><span class="telemetry-box__lbl">Altitude</span><strong class="mono-num" style="font-size:0.86rem;">${lot.altitude}</strong></div>
              <div class="telemetry-box"><span class="telemetry-box__lbl">Água ideal</span><strong class="mono-num" style="font-size:0.86rem;">${lot.waterTemp} · ${lot.idealMethod}</strong></div>
            </div>
            <p class="studio-panel__sub"><strong>Pós-colheita:</strong> ${lot.fermentation}</p>
            <div class="lot-card__notes" style="margin-top:16px;">
              ${lot.notes.map((n) => `<span class="tag tag-olive">${n}</span>`).join('')}
            </div>
          </div>
        </div>
      `;
      overlays.openModal(overlays.lotModal);
    }

    function renderLots(filter) {
      const list = filter === 'todos' ? LOTS : LOTS.filter((l) => l.process === filter);
      grid.innerHTML = '';

      list.forEach((lot) => {
        const card = document.createElement('article');
        card.className = 'lot-card';
        card.innerHTML = `
          <div class="lot-card__media">
            <img src="${lot.image}" alt="${lot.imageAlt}" loading="lazy" width="600" height="800">
            <div class="lot-card__sheen" aria-hidden="true"></div>
            <span class="lot-card__score mono-num">${lot.scaScore.toFixed(1).replace('.', ',')} pts SCA</span>
          </div>
          <div class="lot-card__body">
            <div class="lot-card__top">
              <div class="lot-card__eyebrow mono-num">
                <span>${lot.code} · ${lot.altitude}</span>
                <span>${lot.roastLabel}</span>
              </div>
              <h3 class="lot-card__title">${lot.name}</h3>
              <p class="lot-card__origin">${lot.region} · ${lot.process}</p>
            </div>

            <div class="lot-card__notes">
              ${lot.notes.map((n) => `<span class="tag">${n}</span>`).join('')}
            </div>

            <div class="lot-card__meters">
              <div class="meter-row">
                <span class="meter-label">Doçura</span>
                <div class="meter-track"><div class="meter-fill" style="transform: scaleX(${lot.metrics.sweetness / 100});"></div></div>
                <span class="meter-value mono-num">${lot.metrics.sweetness}</span>
              </div>
              <div class="meter-row">
                <span class="meter-label">Acidez</span>
                <div class="meter-track"><div class="meter-fill" style="transform: scaleX(${lot.metrics.acidity / 100});"></div></div>
                <span class="meter-value mono-num">${lot.metrics.acidity}</span>
              </div>
              <div class="meter-row">
                <span class="meter-label">Corpo</span>
                <div class="meter-track"><div class="meter-fill" style="transform: scaleX(${lot.metrics.body / 100});"></div></div>
                <span class="meter-value mono-num">${lot.metrics.body}</span>
              </div>
            </div>

            <span class="lot-card__status">${lot.status}</span>

            <div class="lot-card__grind">
              <label for="grind-${lot.id}">Moagem</label>
              <select id="grind-${lot.id}">
                <option value="Grão Inteiro">Grão Inteiro</option>
                <option value="Coado (V60)">Coado (V60)</option>
                <option value="Espresso">Espresso</option>
                <option value="Prensa Francesa">Prensa Francesa</option>
              </select>
            </div>

            <div class="lot-card__footer">
              <div class="lot-card__price-row">
                <span class="lot-card__price mono-num">${fmtBRL(lot.price)}</span>
                <span class="lot-card__weight mono-num">${lot.weight} · torra sob demanda</span>
              </div>
              <div class="lot-card__actions">
                <button class="btn btn-secondary btn-sm" type="button" data-inspect>Perfil</button>
                <button class="btn btn-primary btn-sm" type="button" data-add>+ Degustação</button>
              </div>
            </div>
          </div>
        `;

        card.querySelector('[data-inspect]').addEventListener('click', () => openLotModal(lot));
        card.querySelector('[data-add]').addEventListener('click', () => {
          const grind = card.querySelector('select').value;
          bag.addItem(lot.id, grind);
        });

        // Tilt 3D sutil e brilho especular cobre apenas em desktop
        if (canHover && !reduceMotion) {
          card.addEventListener('pointermove', (ev) => {
            const r = card.getBoundingClientRect();
            const px = (ev.clientX - r.left) / r.width;
            const py = (ev.clientY - r.top) / r.height;
            const rotY = (px - 0.5) * 4.5;
            const rotX = (0.5 - py) * 4.5;
            card.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-2px)`;
            card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
            card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
          });
          card.addEventListener('pointerleave', () => {
            card.style.transform = '';
          });
        }

        grid.appendChild(card);
      });
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        renderLots(btn.dataset.filter);
      });
    });

    renderLots('todos');
  }

  /* ------------------------------------------------------------------------
     7. FORMULÁRIO DO CLUBE (Checkmark Draw) & MODAL 17 CHECKS
     ------------------------------------------------------------------------ */
  function initClubAndDesignModal(overlays) {
    const form = document.getElementById('club-form');
    const errorEl = document.getElementById('club-error');
    const successEl = document.getElementById('club-success');
    const successMsg = document.getElementById('club-success-msg');
    const checkSvg = document.getElementById('club-check');
    const resetBtn = document.getElementById('club-reset');

    if (form && successEl) {
      form.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const name = form.name.value.trim();
        const email = form.email.value.trim();

        if (!name || !email || !email.includes('@')) {
          errorEl.textContent = 'Preencha seu nome e um e-mail válido para confirmar a reserva local.';
          errorEl.hidden = false;
          return;
        }

        errorEl.hidden = true;
        form.hidden = true;
        successMsg.textContent = `${name}, registramos sua preferência de ${form.profile.value} (${form.freq.value}).`;
        successEl.hidden = false;
        checkSvg.classList.remove('is-drawn');
        void checkSvg.getBoundingClientRect();
        checkSvg.classList.add('is-drawn');
      });

      resetBtn?.addEventListener('click', () => {
        successEl.hidden = true;
        form.hidden = false;
        checkSvg.classList.remove('is-drawn');
      });
    }

    const checksList = document.getElementById('checks-list');
    if (checksList) {
      global.BrasaEGrao.data.CHECKS_17.forEach((item, idx) => {
        const li = document.createElement('li');
        li.innerHTML = `<span class="mono-num">${String(idx + 1).padStart(2, '0')}</span><div>${item}</div>`;
        checksList.appendChild(li);
      });
    }

    document.getElementById('open-ds-modal')?.addEventListener('click', () => {
      overlays.openModal(overlays.dsModal);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initHeader();
    const overlays = createOverlayController();
    const bag = createBag(overlays);
    initLots(bag, overlays);
    initClubAndDesignModal(overlays);
    global.BrasaEGrao.initVisualizations();
    global.BrasaEGrao.initExtractionLab();
    global.BrasaEGrao.initAmbientCanvas();
    initRevealAndStats();
  });
})(window);
