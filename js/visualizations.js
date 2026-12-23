/* ==========================================================================
   BRASA & GRÃO — Radar Sensorial SVG Interpolado & Curva de Torra Interativa
   ========================================================================== */

(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs, parent) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function formatMMSS(totalSeconds) {
    const s = Math.max(0, Math.round(totalSeconds));
    const mm = String(Math.floor(s / 60)).padStart(2, '0');
    const ss = String(s % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  }

  /* ------------------------------------------------------------------------
     1. RADAR SENSORIAL (interpolação suave entre os 3 lotes)
     ------------------------------------------------------------------------ */
  function initRadar() {
    const { LOTS, RADAR_AXES } = global.BrasaEGrao.data;
    const svg = document.getElementById('radar-svg');
    const selector = document.getElementById('radar-selector');
    const summary = document.getElementById('radar-summary');
    if (!svg || !selector || !summary) return;

    const cx = 170;
    const cy = 156;
    const radius = 104;
    const levels = 4;

    const angleFor = (i) => -Math.PI / 2 + (i * Math.PI * 2) / RADAR_AXES.length;

    // Camadas fixas da grade hexagonal
    for (let lvl = levels; lvl >= 1; lvl--) {
      const r = (radius * lvl) / levels;
      const pts = RADAR_AXES.map((_, i) => {
        const a = angleFor(i);
        return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`;
      }).join(' ');
      el('polygon', {
        points: pts,
        fill: lvl % 2 === 0 ? 'var(--bg-surface)' : 'transparent',
        stroke: 'var(--border-strong)',
        'stroke-width': lvl === levels ? 1.3 : 0.85
      }, svg);
    }

    // Eixos e rótulos
    RADAR_AXES.forEach((axis, i) => {
      const a = angleFor(i);
      const x2 = cx + Math.cos(a) * radius;
      const y2 = cy + Math.sin(a) * radius;
      el('line', {
        x1: cx,
        y1: cy,
        x2: x2.toFixed(1),
        y2: y2.toFixed(1),
        stroke: 'var(--border-subtle)',
        'stroke-width': 1
      }, svg);

      const lx = cx + Math.cos(a) * (radius + 24);
      const ly = cy + Math.sin(a) * (radius + 20);
      const anchor = Math.abs(Math.cos(a)) < 0.2 ? 'middle' : (Math.cos(a) > 0 ? 'start' : 'end');
      const txt = el('text', {
        x: lx.toFixed(1),
        y: (ly + 4).toFixed(1),
        'text-anchor': anchor,
        fill: 'var(--text-secondary)',
        'font-size': '11.5',
        'font-weight': '600'
      }, svg);
      txt.textContent = axis.label;
    });

    // Gradiente do polígono
    const defs = el('defs', null, svg);
    const grad = el('linearGradient', { id: 'radar-fill', x1: '0', y1: '0', x2: '1', y2: '1' }, defs);
    el('stop', { offset: '0%', 'stop-color': 'var(--accent-primary)', 'stop-opacity': '0.38' }, grad);
    el('stop', { offset: '100%', 'stop-color': 'var(--accent-crema)', 'stop-opacity': '0.18' }, grad);

    const dataPoly = el('polygon', {
      fill: 'url(#radar-fill)',
      stroke: 'var(--accent-primary)',
      'stroke-width': '2.4',
      'stroke-linejoin': 'round'
    }, svg);

    const dots = RADAR_AXES.map(() => el('circle', {
      r: '4.5',
      fill: 'var(--accent-primary)',
      stroke: 'var(--bg-elevated)',
      'stroke-width': '2'
    }, svg));

    const valLabels = RADAR_AXES.map(() => {
      const t = el('text', {
        fill: 'var(--text-primary)',
        'font-size': '10',
        'font-weight': '700',
        'text-anchor': 'middle',
        class: 'mono-num'
      }, svg);
      return t;
    });

    let currentValues = RADAR_AXES.map((a) => LOTS[0].radar[a.key]);
    let animId = null;

    function renderPolygon(values) {
      const pts = values.map((val, i) => {
        const a = angleFor(i);
        const r = (Math.max(10, Math.min(100, val)) / 100) * radius;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        dots[i].setAttribute('cx', x.toFixed(1));
        dots[i].setAttribute('cy', y.toFixed(1));

        const tx = cx + Math.cos(a) * (r - 14);
        const ty = cy + Math.sin(a) * (r - 12) + 3;
        valLabels[i].setAttribute('x', tx.toFixed(1));
        valLabels[i].setAttribute('y', ty.toFixed(1));
        valLabels[i].textContent = Math.round(val);

        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(' ');

      dataPoly.setAttribute('points', pts);
    }

    function updateSummary(lot) {
      summary.innerHTML = `
        <div class="radar-summary__row">
          <strong>${lot.name} <span class="mono-num" style="color:var(--text-muted); font-weight:500;">· ${lot.code}</span></strong>
          <span class="tag mono-num">${lot.scaScore.toFixed(1).replace('.', ',')} pts SCA</span>
        </div>
        <p class="studio-panel__sub">${lot.summary}</p>
        <div class="lot-card__notes">
          ${lot.notes.map((n) => `<span class="tag tag-olive">${n}</span>`).join('')}
        </div>
      `;
    }

    function selectLot(lotId, animate) {
      const lot = LOTS.find((l) => l.id === lotId) || LOTS[0];
      selector.querySelectorAll('.chip').forEach((btn) => {
        const active = btn.dataset.lot === lot.id;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });

      const target = RADAR_AXES.map((a) => lot.radar[a.key]);
      updateSummary(lot);

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!animate || reduce) {
        currentValues = target.slice();
        renderPolygon(currentValues);
        return;
      }

      if (animId) cancelAnimationFrame(animId);
      const startVals = currentValues.slice();
      const startTime = performance.now();
      const duration = 420;

      function step(now) {
        const t = Math.min(1, (now - startTime) / duration);
        const ease = 1 - Math.pow(1 - t, 3);
        currentValues = startVals.map((s, i) => s + (target[i] - s) * ease);
        renderPolygon(currentValues);
        if (t < 1) {
          animId = requestAnimationFrame(step);
        }
      }
      animId = requestAnimationFrame(step);
    }

    LOTS.forEach((lot, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = idx === 0 ? 'chip is-active' : 'chip';
      btn.dataset.lot = lot.id;
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(idx === 0));
      btn.textContent = lot.code.replace('LOTE ', '');
      btn.addEventListener('click', () => selectLot(lot.id, true));
      selector.appendChild(btn);
    });

    selectLot(LOTS[0].id, false);
  }

  /* ------------------------------------------------------------------------
     2. CURVA DE TORRA INTERATIVA (scrubber + marcadores de fase)
     ------------------------------------------------------------------------ */
  function initRoastCurve() {
    const { ROAST_CURVES } = global.BrasaEGrao.data;
    const svg = document.getElementById('roast-svg');
    const selector = document.getElementById('roast-selector');
    const scrubber = document.getElementById('roast-scrubber');
    const elTime = document.getElementById('roast-time');
    const elTemp = document.getElementById('roast-temp');
    const elRor = document.getElementById('roast-ror');
    const elPhaseTitle = document.getElementById('roast-phase-title');
    const elPhaseDesc = document.getElementById('roast-phase-desc');
    if (!svg || !scrubber || !selector) return;

    const pad = { left: 46, right: 20, top: 20, bottom: 32 };
    const W = 460;
    const H = 230;
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;
    const tempMin = 80;
    const tempMax = 235;

    let currentCurve = ROAST_CURVES.clara;

    function xScale(t) {
      return pad.left + (t / currentCurve.totalTime) * plotW;
    }

    function yScale(temp) {
      return pad.top + ((tempMax - temp) / (tempMax - tempMin)) * plotH;
    }

    function sampleCurve(curve, ratio) {
      const targetT = ratio * curve.totalTime;
      const pts = curve.points;
      let a = pts[0];
      let b = pts[pts.length - 1];
      for (let i = 0; i < pts.length - 1; i++) {
        if (targetT >= pts[i].t && targetT <= pts[i + 1].t) {
          a = pts[i];
          b = pts[i + 1];
          break;
        }
      }
      const span = Math.max(1, b.t - a.t);
      const local = (targetT - a.t) / span;
      // Suavização leve cosseno para acompanhar a curva orgânica
      const eased = 0.5 - Math.cos(local * Math.PI) * 0.5;
      return {
        t: targetT,
        temp: a.temp + (b.temp - a.temp) * eased,
        ror: a.ror + (b.ror - a.ror) * local,
        phase: local < 0.62 ? a.phase : b.phase,
        desc: local < 0.62 ? a.desc : b.desc
      };
    }

    function buildSmoothPath(pts) {
      if (pts.length < 2) return '';
      let d = `M ${xScale(pts[0].t).toFixed(1)} ${yScale(pts[0].temp).toFixed(1)}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const x0 = xScale(p0.t);
        const y0 = yScale(p0.temp);
        const x1 = xScale(p1.t);
        const y1 = yScale(p1.temp);
        const midX = (x0 + x1) / 2;
        d += ` C ${midX.toFixed(1)} ${y0.toFixed(1)}, ${midX.toFixed(1)} ${y1.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`;
      }
      return d;
    }

    let guideLine = null;
    let cursorDot = null;
    let cursorHalo = null;

    function renderCurve(curveKey) {
      currentCurve = ROAST_CURVES[curveKey] || ROAST_CURVES.clara;
      svg.innerHTML = '';

      const defs = el('defs', null, svg);
      const areaGrad = el('linearGradient', { id: 'roast-area', x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
      el('stop', { offset: '0%', 'stop-color': 'var(--accent-primary)', 'stop-opacity': '0.28' }, areaGrad);
      el('stop', { offset: '100%', 'stop-color': 'var(--accent-primary)', 'stop-opacity': '0.0' }, areaGrad);

      // Linhas horizontais de temperatura
      [100, 140, 180, 220].forEach((temp) => {
        const y = yScale(temp);
        el('line', {
          x1: pad.left,
          y1: y.toFixed(1),
          x2: W - pad.right,
          y2: y.toFixed(1),
          stroke: 'var(--border-subtle)',
          'stroke-dasharray': '3 4'
        }, svg);

        const label = el('text', {
          x: pad.left - 8,
          y: (y + 4).toFixed(1),
          'text-anchor': 'end',
          fill: 'var(--text-muted)',
          'font-size': '10.5',
          class: 'mono-num'
        }, svg);
        label.textContent = `${temp}°`;
      });

      // Eixo X (minutos)
      const ticks = 4;
      for (let i = 0; i <= ticks; i++) {
        const t = (currentCurve.totalTime * i) / ticks;
        const x = xScale(t);
        const label = el('text', {
          x: x.toFixed(1),
          y: H - 10,
          'text-anchor': 'middle',
          fill: 'var(--text-muted)',
          'font-size': '10.5',
          class: 'mono-num'
        }, svg);
        label.textContent = formatMMSS(t);
      }

      const linePath = buildSmoothPath(currentCurve.points);
      const areaPath = `${linePath} L ${xScale(currentCurve.totalTime).toFixed(1)} ${(H - pad.bottom).toFixed(1)} L ${pad.left} ${(H - pad.bottom).toFixed(1)} Z`;

      el('path', { d: areaPath, fill: 'url(#roast-area)' }, svg);
      el('path', {
        d: linePath,
        fill: 'none',
        stroke: 'var(--accent-primary)',
        'stroke-width': '2.8',
        'stroke-linecap': 'round'
      }, svg);

      // Marcadores chave
      currentCurve.points.forEach((p, idx) => {
        if (idx === 0) return;
        const mx = xScale(p.t);
        const my = yScale(p.temp);
        el('circle', {
          cx: mx.toFixed(1),
          cy: my.toFixed(1),
          r: '3.2',
          fill: 'var(--bg-elevated)',
          stroke: 'var(--accent-primary)',
          'stroke-width': '1.6'
        }, svg);
      });

      // Rótulo do Primeiro Crack
      const crack = currentCurve.points[4];
      const crackLabel = el('text', {
        x: (xScale(crack.t) - 6).toFixed(1),
        y: (yScale(crack.temp) - 12).toFixed(1),
        'text-anchor': 'end',
        fill: 'var(--text-primary)',
        'font-size': '10',
        'font-weight': '700'
      }, svg);
      crackLabel.textContent = '1º Crack';

      // Linha guia e ponto interativo
      guideLine = el('line', {
        y1: pad.top,
        y2: H - pad.bottom,
        stroke: 'var(--accent-primary)',
        'stroke-width': '1.2',
        'stroke-dasharray': '3 3',
        opacity: '0.65'
      }, svg);

      cursorHalo = el('circle', {
        r: '11',
        fill: 'var(--accent-primary)',
        opacity: '0.2'
      }, svg);

      cursorDot = el('circle', {
        r: '5.5',
        fill: 'var(--accent-primary)',
        stroke: 'var(--bg-elevated)',
        'stroke-width': '2.2'
      }, svg);

      updateScrubber();
    }

    function updateScrubber() {
      const ratio = Number(scrubber.value) / 100;
      const sample = sampleCurve(currentCurve, ratio);
      const sx = xScale(sample.t);
      const sy = yScale(sample.temp);

      if (guideLine) {
        guideLine.setAttribute('x1', sx.toFixed(1));
        guideLine.setAttribute('x2', sx.toFixed(1));
      }
      if (cursorHalo) {
        cursorHalo.setAttribute('cx', sx.toFixed(1));
        cursorHalo.setAttribute('cy', sy.toFixed(1));
      }
      if (cursorDot) {
        cursorDot.setAttribute('cx', sx.toFixed(1));
        cursorDot.setAttribute('cy', sy.toFixed(1));
      }

      elTime.textContent = formatMMSS(sample.t);
      elTemp.textContent = `${Math.round(sample.temp)} °C`;
      elRor.textContent = `${sample.ror.toFixed(1).replace('.', ',')} °C/m`;
      elPhaseTitle.textContent = sample.phase;
      elPhaseDesc.textContent = sample.desc;
    }

    scrubber.addEventListener('input', updateScrubber);

    selector.querySelectorAll('.chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        selector.querySelectorAll('.chip').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        renderCurve(btn.dataset.roast);
      });
    });

    renderCurve('clara');
  }

  global.BrasaEGrao = global.BrasaEGrao || {};
  global.BrasaEGrao.initVisualizations = function () {
    initRadar();
    initRoastCurve();
  };
})(window);
