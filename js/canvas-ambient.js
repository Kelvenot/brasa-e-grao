/* ==========================================================================
   BRASA & GRÃO — Canvas 2D Atmosférico (vapor aromático e micro-brasas)
   Pausado fora da viewport e desativado em prefers-reduced-motion.
   ========================================================================== */

(function (global) {
  'use strict';

  function initAmbientCanvas() {
    const canvas = document.getElementById('ambient-canvas');
    if (!canvas) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let running = true;
    let rafId = null;

    const pointer = { x: 0.5, y: 0.45, active: false };
    const embers = [];
    const wisps = [];

    function readColors() {
      const styles = getComputedStyle(document.documentElement);
      return {
        steam: styles.getPropertyValue('--steam-color').trim() || '140, 92, 58',
        ember: styles.getPropertyValue('--ember-color').trim() || '179, 83, 34'
      };
    }

    let colors = readColors();

    const themeObserver = new MutationObserver(() => {
      colors = readColors();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seed() {
      embers.length = 0;
      wisps.length = 0;

      const emberCount = width < 768 ? 16 : 28;
      for (let i = 0; i < emberCount; i++) {
        embers.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.1 + Math.random() * 2.2,
          vy: 0.16 + Math.random() * 0.34,
          vx: (Math.random() - 0.5) * 0.2,
          alpha: 0.12 + Math.random() * 0.28,
          phase: Math.random() * Math.PI * 2
        });
      }

      for (let i = 0; i < 4; i++) {
        wisps.push({
          baseX: width * (0.58 + i * 0.09),
          speed: 0.00055 + i * 0.00018,
          amp: 24 + i * 10,
          width: 44 + i * 16,
          phase: i * 1.4
        });
      }
    }

    function draw(now) {
      if (!running) return;
      ctx.clearRect(0, 0, width, height);

      const px = (pointer.x - 0.5) * 32;
      const py = (pointer.y - 0.5) * 20;

      // Fitas sutis de vapor aromático
      ctx.save();
      ctx.lineCap = 'round';
      for (const w of wisps) {
        const grad = ctx.createLinearGradient(0, height * 0.92, 0, height * 0.08);
        grad.addColorStop(0, `rgba(${colors.steam}, 0)`);
        grad.addColorStop(0.5, `rgba(${colors.steam}, 0.055)`);
        grad.addColorStop(1, `rgba(${colors.steam}, 0)`);

        ctx.strokeStyle = grad;
        ctx.lineWidth = w.width;
        ctx.beginPath();

        const startX = w.baseX + px * 0.45;
        ctx.moveTo(startX, height * 0.96);
        for (let step = 1; step <= 6; step++) {
          const t = step / 6;
          const y = height * (0.96 - t * 0.92);
          const sway = Math.sin(now * w.speed + w.phase + t * 4.2) * w.amp;
          ctx.lineTo(startX + sway + py * t * 0.4, y);
        }
        ctx.stroke();
      }
      ctx.restore();

      // Micro-brasas / partículas flutuantes
      for (const e of embers) {
        e.y -= e.vy;
        e.x += e.vx + Math.sin(now * 0.001 + e.phase) * 0.16;

        if (pointer.active) {
          const dx = e.x - pointer.x * width;
          const dy = e.y - pointer.y * height;
          const dist = Math.hypot(dx, dy);
          if (dist < 140 && dist > 1) {
            e.x += (dx / dist) * 0.35;
            e.y += (dy / dist) * 0.35;
          }
        }

        if (e.y < -12) {
          e.y = height + 10;
          e.x = Math.random() * width;
        }
        if (e.x < -12) e.x = width + 10;
        if (e.x > width + 12) e.x = -10;

        const twinkle = 0.65 + 0.35 * Math.sin(now * 0.002 + e.phase);
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${colors.ember}, ${(e.alpha * twinkle).toFixed(3)})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    }

    const hero = canvas.closest('.hero') || canvas.parentElement;
    if (hero) {
      hero.addEventListener('pointermove', (ev) => {
        const rect = hero.getBoundingClientRect();
        pointer.x = (ev.clientX - rect.left) / rect.width;
        pointer.y = (ev.clientY - rect.top) / rect.height;
        pointer.active = true;
      }, { passive: true });

      hero.addEventListener('pointerleave', () => {
        pointer.active = false;
      }, { passive: true });
    }

    // Pausa automática fora da viewport
    const io = new IntersectionObserver((entries) => {
      const visible = entries[0]?.isIntersecting ?? false;
      if (visible && !running) {
        running = true;
        rafId = requestAnimationFrame(draw);
      } else if (!visible && running) {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
      }
    }, { threshold: 0.02 });
    io.observe(canvas);

    window.addEventListener('resize', () => {
      resize();
      seed();
    }, { passive: true });

    resize();
    seed();
    rafId = requestAnimationFrame(draw);
  }

  global.BrasaEGrao = global.BrasaEGrao || {};
  global.BrasaEGrao.initAmbientCanvas = initAmbientCanvas;
})(window);
