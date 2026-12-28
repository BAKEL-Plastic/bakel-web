/* =========================================================
   BAKEL® — landing
   Lo único que se edita a mano está en CONFIG.
   El resto es comportamiento: no tocar sin revisar el skill.
   ========================================================= */

const CONFIG = {
  // Kilos de plástico recuperado desde que arrancaron.
  // Mientras sea 0, el contador muestra "[A confirmar]".
  kgRecuperados: 0,

  // Mezcla de la placa del hero y valores iniciales del generador.
  // [nombre, color, porcentaje]. Tiene que sumar 100.
  mezcla: [
    ['Blanco', '#F4F1EA', 80],
    ['Negro', '#232220', 15],
    ['Rojo', '#B3262A', 5]
  ],

  // Segundos que se ve cada frase del título del hero.
  segundosPorFrase: 4.5
};

(() => {
  const $ = (id) => document.getElementById(id);
  const root = $('bk-root');
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const maxY = () => document.documentElement.scrollHeight - window.innerHeight;
  const EIN = 'cubic-bezier(.22,1,.36,1)';
  const EOUT = 'cubic-bezier(.32,0,.67,0)';

  /* ---------- Placa generada (hero y generador) ---------- */
  const seed = Math.floor(Math.random() * 1e9);
  const genSeed = (seed + 7919) % 1e9;
  let mix = CONFIG.mezcla.map((m) => m[2]);

  function drawPlate(id, s, weights) {
    const c = $(id);
    if (!c) return;
    const w = c.clientWidth, h = c.clientHeight;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
    const ctx = c.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    let a = s >>> 0;
    const rnd = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    ctx.fillStyle = '#ECE8E1';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) {
      const x = rnd() * w, y = rnd() * h, r = 90 + rnd() * 300;
      const tint = rnd() < 0.5 ? '196,190,180' : '210,218,212';
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, 'rgba(' + tint + ',0.4)'); g.addColorStop(1, 'rgba(' + tint + ',0)');
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    let ws = weights.map((v) => Math.max(0, Number(v) || 0));
    let tot = ws.reduce((x, y) => x + y, 0);
    if (tot <= 0) { ws = CONFIG.mezcla.map((m) => m[2]); tot = 100; }
    const pick = () => { let r = rnd() * tot; for (let k = 0; k < ws.length; k++) { r -= ws[k]; if (r < 0) return CONFIG.mezcla[k][1]; } return CONFIG.mezcla[0][1]; };
    const cx = w * (0.55 + (rnd() - 0.5) * 0.2), cy = h * (0.5 + (rnd() - 0.5) * 0.2), maxD = Math.hypot(w, h) * 0.6;
    const n = Math.min(15000, Math.round(w * h / 95));
    for (let i = 0; i < n; i++) {
      const x = rnd() * w, y = rnd() * h;
      const d = Math.hypot(x - cx, y - cy), f = Math.min(1, d / maxD);
      const ang = Math.atan2(y - cy, x - cx) + (rnd() - 0.5) * 0.25;
      const big = rnd() < 0.05;
      const wd = (big ? 3.5 + rnd() * 5 : 1.4 + rnd() * 2.6) * (1.1 - f * 0.35);
      const len = wd * (1.1 + f * (2.2 + rnd() * 4.5));
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      ctx.beginPath();
      const k = 7;
      for (let j = 0; j < k; j++) {
        const a2 = j / k * Math.PI * 2, rr = 0.7 + rnd() * 0.45;
        const px = Math.cos(a2) * len * rr, py = Math.sin(a2) * wd * rr;
        if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.globalAlpha = 0.65 + rnd() * 0.35;
      ctx.fillStyle = pick(); ctx.fill();
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  const drawAll = () => {
    drawPlate('bk-plate', seed, CONFIG.mezcla.map((m) => m[2]));
    drawPlate('bk-gen', genSeed, mix);
  };

  /* ---------- Título del hero que rota ---------- */
  const phrases = [...document.querySelectorAll('.bk-ph')];
  let cur = 0;
  function setPhrase(k, mode) {
    phrases.forEach((ph, i) => {
      ph.querySelectorAll('.bk-ln').forEach((ln) => {
        const j = Number(ln.dataset.j);
        if (i !== k) { ln.style.transition = 'none'; ln.style.transform = 'translateY(140%)'; }
        else if (mode === 'out') { ln.style.transition = 'transform .5s ' + EOUT + ' ' + (j * 0.15) + 's'; ln.style.transform = 'translateY(-140%)'; }
        else { ln.style.transition = 'transform 1s ' + EIN + ' ' + (0.25 + j * 0.15) + 's'; ln.style.transform = 'translateY(0)'; }
      });
    });
  }
  if (phrases.length && !reduce) {
    setInterval(() => {
      setPhrase(cur, 'out');
      setTimeout(() => {
        cur = (cur + 1) % phrases.length;
        setPhrase(cur, 'in');
      }, 650);
    }, CONFIG.segundosPorFrase * 1000);
  }

  /* ---------- Luz que sigue al mouse en el hero ---------- */
  const media = $('bk-hero-media');
  const light = $('bk-light');
  if (media && light) {
    media.addEventListener('mousemove', (e) => {
      const r = media.getBoundingClientRect();
      light.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
      light.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
    });
  }

  /* ---------- Lupa "Ver" sobre las obras ---------- */
  const lens = $('bk-lens');
  const obras = $('bk-obras');
  if (lens && obras) {
    obras.addEventListener('mousemove', (e) => { lens.style.transform = 'translate(' + (e.clientX - 50) + 'px,' + (e.clientY - 50) + 'px) scale(1)'; });
    obras.addEventListener('mouseleave', (e) => { lens.style.transform = 'translate(' + (e.clientX - 50) + 'px,' + (e.clientY - 50) + 'px) scale(0)'; });
  }

  /* ---------- Generador de mezcla ---------- */
  const codeOf = (m) => CONFIG.mezcla.map((c, i) => m[i] + ' % ' + c[0].toLowerCase()).filter((t, i) => m[i] > 0).join(' · ');
  const totalEl = $('bk-total'), codeEl = $('bk-code'), copyBtn = $('bk-copy');
  function refreshMix() {
    const total = mix.reduce((x, y) => x + y, 0);
    if (totalEl) {
      totalEl.textContent = 'Total: ' + total + ' %' + (total === 100 ? '' : ' · tiene que sumar 100');
      totalEl.style.color = total === 100 ? '#3A3835' : '#A4441C';
    }
    if (codeEl) codeEl.textContent = codeOf(mix);
    drawPlate('bk-gen', genSeed, mix);
  }
  document.querySelectorAll('.bk-pct').forEach((inp) => {
    inp.addEventListener('input', () => {
      const i = Number(inp.dataset.i);
      mix[i] = Math.max(0, Math.min(100, Math.round(Number(inp.value) || 0)));
      refreshMix();
    });
  });
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const done = () => { copyBtn.textContent = 'Copiado'; setTimeout(() => { copyBtn.textContent = 'Copiar mezcla'; }, 1600); };
      try { navigator.clipboard.writeText(codeOf(mix)).then(done, done); } catch (e) { done(); }
    });
  }

  /* ---------- Contador de kilos ---------- */
  const kgEl = $('bk-kg');
  let kgDone = false;
  const kg = Number(CONFIG.kgRecuperados) || 0;
  if (kgEl && kg > 0) { kgEl.style.fontSize = 'clamp(56px, 10vw, 156px)'; kgEl.textContent = '0'; }

  /* ---------- Scroll: hero que se achica, obras apiladas, header ---------- */
  let ticking = false;
  function update() {
    ticking = false;
    const y = window.scrollY || 0;
    const vh = window.innerHeight;
    const hero = $('top');
    const hh = hero ? hero.offsetHeight : 800;
    const p = clamp(y / hh);
    if (media && !reduce) { media.style.transform = 'scale(' + (1 - 0.33 * p) + ')'; media.style.borderRadius = (48 * p) + 'px'; }
    for (let i = 0; i < 3; i++) {
      const c = $('bk-card-' + i), nx = $('bk-card-' + (i + 1)), ov = $('bk-ov-' + i);
      if (!c || !nx) continue;
      const ch = c.offsetHeight;
      const k = clamp((112 + ch - nx.getBoundingClientRect().top) / ch);
      if (!reduce) c.style.transform = 'scale(' + (1 - 0.143 * k) + ')';
      if (ov) ov.style.opacity = String(0.55 * k);
    }
    if (kgEl && kg > 0 && !kgDone && kgEl.getBoundingClientRect().top < vh * 0.85) {
      kgDone = true;
      if (reduce) kgEl.textContent = kg.toLocaleString('es-AR');
      else {
        const t0 = performance.now();
        const tick = (now) => {
          const t = clamp((now - t0) / 1800);
          kgEl.textContent = Math.round(kg * (1 - Math.pow(1 - t, 3))).toLocaleString('es-AR');
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
    }
    let dark = false;
    ['proyectos', 'taller', 'bk-footer'].forEach((id) => {
      const el = $(id);
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.top <= 40 && r.bottom >= 40) dark = true;
    });
    root.classList.toggle('is-dark', dark);
    root.classList.toggle('is-small', y > 40);
  }
  const onScroll = () => {
    if (!running) { target = window.scrollY; curY = window.scrollY; }
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  };

  /* ---------- Scroll suave con la rueda ---------- */
  let target = window.scrollY, curY = window.scrollY, running = false;
  const step = () => {
    curY += (target - curY) * 0.1;
    if (Math.abs(target - curY) < 0.5) { curY = target; running = false; }
    window.scrollTo({ top: curY, behavior: 'instant' });
    if (running) requestAnimationFrame(step);
  };
  window.addEventListener('wheel', (e) => {
    if (reduce || e.ctrlKey || maxY() < 50) return;
    e.preventDefault();
    const d = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaY;
    target = Math.max(0, Math.min(maxY(), target + d));
    if (!running) { running = true; curY = window.scrollY; requestAnimationFrame(step); }
  }, { passive: false });
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Alto de pantalla real ---------- */
  const onResize = () => {
    root.style.setProperty('--vh', window.innerHeight + 'px');
    drawAll();
    onScroll();
  };
  window.addEventListener('resize', onResize);
  onResize();
  update();
})();
