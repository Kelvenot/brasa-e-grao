/* ==========================================================================
   BRASA & GRÃO — Laboratório de Extração (Proporção + Timer + Carafe SVG Viva)
   ========================================================================== */

(function (global) {
  'use strict';

  const METHOD_ICONS = {
    v60: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16l-6 9h-4z"/><path d="M8 14h8v2H8z"/><path d="M12 16v5"/></svg>',
    chemex: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h10l-3 8 4 10H6l4-10z"/><path d="M8.5 11h7"/></svg>',
    prensa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="7" width="12" height="14" rx="1"/><path d="M12 3v9M9 3h6M6 12h12M18 10h2v6h-2"/></svg>',
    aeropress: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="3" width="8" height="10" rx="1"/><path d="M6 13h12M9 13v7h6v-7M7 20h10"/></svg>',
    espresso: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 10h11v4a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 11h2a2 2 0 0 1 0 4h-2M4 21h14M10 6V4M13 6V4"/></svg>'
  };

  function formatMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  }

  function initExtractionLab() {
    const { METHODS } = global.BrasaEGrao.data;

    const tabsEl = document.getElementById('method-tabs');
    const stageEl = document.getElementById('lab-stage');
    const titleEl = document.getElementById('lab-method-title');
    const taglineEl = document.getElementById('lab-method-tagline');
    const cupsRange = document.getElementById('cups-range');
    const ratioRange = document.getElementById('ratio-range');
    const cupsVal = document.getElementById('cups-val');
    const ratioVal = document.getElementById('ratio-val');
    const specCoffee = document.getElementById('spec-coffee');
    const specWater = document.getElementById('spec-water');
    const specTemp = document.getElementById('spec-temp');
    const specTime = document.getElementById('spec-time');
    const specGrind = document.getElementById('spec-grind');
    const stepsEl = document.getElementById('brew-steps');

    const clockEl = document.getElementById('timer-clock');
    const phaseEl = document.getElementById('timer-phase');
    const startBtn = document.getElementById('timer-start');
    const resetBtn = document.getElementById('timer-reset');

    const ringEl = document.getElementById('progress-ring');
    const liquidEl = document.getElementById('carafe-liquid');
    const cremaEl = document.getElementById('carafe-crema');
    const streamEl = document.getElementById('pour-stream');
    const dripEl = document.getElementById('coffee-drip');

    if (!tabsEl || !cupsRange || !ratioRange || !startBtn) return;

    const RING_CIRC = 741.4;
    let activeMethod = METHODS[0];
    let elapsed = 0;
    let running = false;
    let tickId = null;

    function getRecipe() {
      const cups = Number(cupsRange.value);
      const ratio = Number(ratioRange.value);
      const coffeeGrams = activeMethod.id === 'espresso' ? 18 * cups : 9 * cups;
      const waterMl = activeMethod.id === 'espresso' ? 36 * cups : Math.round(coffeeGrams * ratio);
      return { cups, ratio, coffeeGrams, waterMl };
    }

    function renderSteps() {
      const { waterMl } = getRecipe();
      stepsEl.innerHTML = '';

      activeMethod.steps.forEach((step, idx) => {
        const li = document.createElement('li');
        li.className = 'brew-step';
        li.dataset.index = String(idx);
        const cumulative = Math.round(waterMl * step.waterFactor);

        li.innerHTML = `
          <span class="brew-step__time mono-num">${formatMMSS(step.time)}</span>
          <div>
            <div class="brew-step__title">${step.label}</div>
            <div class="brew-step__tip">${step.tip}</div>
          </div>
          <span class="brew-step__water mono-num">${cumulative} ml</span>
        `;
        stepsEl.appendChild(li);
      });
    }

    function updateRecipeUI() {
      const { cups, ratio, coffeeGrams, waterMl } = getRecipe();
      cupsVal.textContent = cups === 1 ? '1 xícara' : `${cups} xícaras`;
      ratioVal.textContent = activeMethod.id === 'espresso' ? '1:2 (base)' : `1:${ratio}`;
      specCoffee.textContent = `${coffeeGrams} g`;
      specWater.textContent = `${waterMl} ml`;
      specTemp.textContent = activeMethod.defaultTemp;
      specTime.textContent = formatMMSS(activeMethod.totalSeconds);
      specGrind.textContent = activeMethod.grind;
      renderSteps();
      updateVisuals();
    }

    function updateVisuals() {
      const progress = Math.min(1, elapsed / activeMethod.totalSeconds);
      clockEl.textContent = formatMMSS(elapsed);

      if (ringEl) {
        ringEl.setAttribute('stroke-dashoffset', String((RING_CIRC * (1 - progress)).toFixed(1)));
      }

      // Nível do líquido na jarra SVG (y=218 vazio -> y=148 cheio)
      const levelY = 218 - progress * 66;
      if (liquidEl) liquidEl.setAttribute('y', levelY.toFixed(1));
      if (cremaEl) {
        cremaEl.setAttribute('cy', levelY.toFixed(1));
        cremaEl.setAttribute('opacity', progress > 0.02 ? '0.88' : '0');
      }

      // Etapa ativa
      let currentIdx = -1;
      for (let i = 0; i < activeMethod.steps.length; i++) {
        if (elapsed >= activeMethod.steps[i].time) {
          currentIdx = i;
        }
      }

      const activeStep = currentIdx >= 0 ? activeMethod.steps[currentIdx] : null;
      const isPouring = running && activeStep && activeStep.pouring;
      if (streamEl) streamEl.style.opacity = isPouring ? '0.85' : '0';
      if (dripEl) dripEl.style.opacity = running && progress < 1 ? '0.8' : '0';

      if (stageEl) stageEl.classList.toggle('is-running', running);

      if (elapsed >= activeMethod.totalSeconds) {
        phaseEl.textContent = 'Extração concluída · Aproveite sua xícara';
      } else if (running && activeStep) {
        phaseEl.textContent = activeStep.label;
      } else if (elapsed > 0 && activeStep) {
        phaseEl.textContent = `Pausado em: ${activeStep.label}`;
      } else {
        phaseEl.textContent = 'Pronto para iniciar';
      }

      stepsEl.querySelectorAll('.brew-step').forEach((node, idx) => {
        node.classList.toggle('is-active', idx === currentIdx && elapsed > 0 && elapsed < activeMethod.totalSeconds);
        node.classList.toggle('is-done', currentIdx > idx || elapsed >= activeMethod.totalSeconds);
      });
    }

    function stopTimer() {
      running = false;
      if (tickId) {
        clearInterval(tickId);
        tickId = null;
      }
      startBtn.textContent = elapsed > 0 && elapsed < activeMethod.totalSeconds ? 'Continuar' : 'Iniciar Extração';
      updateVisuals();
    }

    function resetTimer() {
      stopTimer();
      elapsed = 0;
      startBtn.textContent = 'Iniciar Extração';
      updateVisuals();
    }

    function toggleTimer() {
      if (running) {
        stopTimer();
        return;
      }
      if (elapsed >= activeMethod.totalSeconds) {
        elapsed = 0;
      }
      running = true;
      startBtn.textContent = 'Pausar';
      updateVisuals();

      const startedAt = Date.now() - elapsed * 1000;
      tickId = setInterval(() => {
        elapsed = (Date.now() - startedAt) / 1000;
        if (elapsed >= activeMethod.totalSeconds) {
          elapsed = activeMethod.totalSeconds;
          stopTimer();
          startBtn.textContent = 'Refazer Extração';
          return;
        }
        updateVisuals();
      }, 150);
    }

    function selectMethod(methodId) {
      activeMethod = METHODS.find((m) => m.id === methodId) || METHODS[0];
      tabsEl.querySelectorAll('.method-tab').forEach((btn) => {
        const active = btn.dataset.method === activeMethod.id;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      titleEl.textContent = activeMethod.name;
      taglineEl.textContent = activeMethod.tagline;
      ratioRange.value = String(activeMethod.defaultRatio);
      resetTimer();
      updateRecipeUI();
    }

    METHODS.forEach((m, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = idx === 0 ? 'method-tab is-active' : 'method-tab';
      btn.dataset.method = m.id;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(idx === 0));
      btn.innerHTML = `${METHOD_ICONS[m.id] || ''}<span>${m.name}</span>`;
      btn.addEventListener('click', () => selectMethod(m.id));
      tabsEl.appendChild(btn);
    });

    cupsRange.addEventListener('input', updateRecipeUI);
    ratioRange.addEventListener('input', updateRecipeUI);
    startBtn.addEventListener('click', toggleTimer);
    resetBtn.addEventListener('click', resetTimer);

    updateRecipeUI();
  }

  global.BrasaEGrao = global.BrasaEGrao || {};
  global.BrasaEGrao.initExtractionLab = initExtractionLab;
})(window);
