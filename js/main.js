/* =========================================================
   BAKEL® — landing
   Lo único que se edita a mano está en CONFIG.
   El resto es comportamiento: no tocar sin revisar el skill.
   ========================================================= */

const CONFIG = {
  // Colores que se pueden elegir en el generador: [nombre, color].
  colores: [
    ['Blanco', '#F4F1EA'],
    ['Negro', '#232220'],
    ['Rojo', '#B3262A'],
    ['Verde', '#2F6B4F'],
    ['Amarillo', '#E3B23C'],
    ['Azul', '#2C4F8C']
  ],

  // Mezcla con la que arranca el generador: [nombre, porcentaje]. De 1 a 3 colores.
  mezcla: [
    ['Blanco', 80],
    ['Negro', 15],
    ['Rojo', 5]
  ],

  // Cantidad máxima de colores por mezcla.
  maxColores: 3,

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
  const hexOf = (name) => (CONFIG.colores.find((c) => c[0] === name) || CONFIG.colores[0])[1];
  let mix = CONFIG.mezcla.map((m) => [m[0], m[1]]);

  function drawPlate(id, s, parts) {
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
    const u = Math.min(w, h) / 600; // escala: la trama se ve igual en cualquier tamaño
    const rgb = (hex) => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
    const tone = (col, d, al) => 'rgba(' + [0, 1, 2].map((i) => Math.max(0, Math.min(255, Math.round(col[i] + d)))).join(',') + ',' + (al == null ? 1 : al) + ')';
    let ps = parts.map((m) => [rgb(hexOf(m[0])), Math.max(0, Number(m[1]) || 0)]);
    if (!ps.length) ps = [[rgb('#F4F1EA'), 1]];
    let tot = ps.reduce((x, m) => x + m[1], 0);
    if (tot <= 0) { ps = ps.map((m) => [m[0], 1]); tot = ps.length; }
    const pick = () => { let r = rnd() * tot; for (let k = 0; k < ps.length; k++) { r -= ps[k][1]; if (r < 0) return ps[k][0]; } return ps[0][0]; };
    // Fondo: el promedio de la mezcla, apenas más oscuro (el material fundido entre piezas).
    const base = [0, 1, 2].map((i) => ps.reduce((x, m) => x + m[0][i] * m[1], 0) / tot);
    ctx.fillStyle = tone(base, -8);
    ctx.fillRect(0, 0, w, h);
    // Centro de la trama: de ahí salen las vetas del prensado.
    const cx = w * (0.55 + (rnd() - 0.5) * 0.2), cy = h * (0.5 + (rnd() - 0.5) * 0.2), maxD = Math.hypot(w, h) * 0.6;
    // Veteado de fondo: manchas largas y blandas, siguen la misma dirección.
    for (let i = 0; i < 60; i++) {
      const x = rnd() * w, y = rnd() * h, d = Math.hypot(x - cx, y - cy);
      const ang = Math.atan2(y - cy, x - cx) + (rnd() - 0.5) * 0.2;
      const L = (60 + rnd() * 150 + d * 0.35) * u, W = (8 + rnd() * 18) * u;
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(1, W / L);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, L);
      g.addColorStop(0, tone(pick(), (rnd() - 0.5) * 26, 0.45)); g.addColorStop(1, tone(base, 0, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, L, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // Piezas de plástico triturado: finas, rotas, cada vez más largas hacia el borde.
    const n = Math.min(14000, Math.round(w * h / (44 * u * u))), n1 = Math.round(n * 1.4);
    const K = 10;
    for (let i = 0; i < n1 + n; i++) {
      const top = i >= n1;
      const x = rnd() * w, y = rnd() * h;
      const d = Math.hypot(x - cx, y - cy), f = Math.min(1, d / maxD);
      const ang = Math.atan2(y - cy, x - cx) + (rnd() - 0.5) * 0.22;
      const big = rnd() < 0.04;
      const wd = (big ? 4.4 + rnd() * 3.2 : 1.7 + rnd() * 3.2) * u * (top ? 0.8 : 1) * (1.1 - f * 0.25);
      const len = wd * (1.2 + f * (2.4 + rnd() * 5)) * (top ? 1.15 : 1);
      const col = pick(), lum = (0.3 * col[0] + 0.59 * col[1] + 0.11 * col[2]) / 255;
      const dt = (rnd() - 0.5) * (16 + 34 * lum);
      // Contorno roto: caja con esquinas irregulares, más fina del lado del centro.
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      ctx.beginPath();
      for (let j = 0; j < K; j++) {
        const t = j / K * Math.PI * 2, cs = Math.cos(t), sn = Math.sin(t);
        const ex = Math.sign(cs) * Math.pow(Math.abs(cs), 0.55), ey = Math.sign(sn) * Math.pow(Math.abs(sn), 0.55);
        const rr = 0.7 + rnd() * 0.6;
        const px = ex * len * rr, py = ey * wd * rr * (ex < 0 ? 0.55 + 0.45 * (1 + ex) : 1);
        if (j) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = tone(col, dt, top ? 0.78 + rnd() * 0.22 : 1);
      ctx.fill();
      ctx.restore();
    }
    // Nubes de tono: el material no es parejo, hay zonas apenas más claras y más oscuras siguiendo el flujo.
    for (let i = 0; i < 90; i++) {
      const x = rnd() * w, y = rnd() * h, d = Math.hypot(x - cx, y - cy), light = rnd() < 0.5;
      const ang = Math.atan2(y - cy, x - cx) + (rnd() - 0.5) * 0.16;
      const L = (30 + rnd() * 90 + d * 0.2) * u, W = (5 + rnd() * 12) * u;
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(1, W / L);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, L);
      g.addColorStop(0, light ? 'rgba(255,255,255,0.11)' : 'rgba(0,0,0,0.12)'); g.addColorStop(1, light ? 'rgba(255,255,255,0)' : 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, L, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // Estrías: hebras finas en el sentido del flujo, como el pincelado del material fundido.
    ctx.lineCap = 'round';
    for (let k = 0; k < 2; k++) {
      ctx.beginPath();
      const m = Math.round(n * 0.22);
      for (let i = 0; i < m; i++) {
        const x = rnd() * w, y = rnd() * h, d = Math.hypot(x - cx, y - cy), f = Math.min(1, d / maxD);
        const ang = Math.atan2(y - cy, x - cx) + (rnd() - 0.5) * 0.12, L = (5 + rnd() * 22 + f * 26) * u;
        ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ang) * L, y + Math.sin(ang) * L);
      }
      ctx.lineWidth = 0.8 * u;
      ctx.strokeStyle = k === 0 ? 'rgba(255,255,255,0.055)' : 'rgba(0,0,0,0.055)';
      ctx.stroke();
    }
    // Fundido: el material se arrastra hacia afuera desde el centro, las piezas se funden en el sentido del flujo.
    const zoom = (sc, al) => {
      ctx.save(); ctx.globalAlpha = al;
      ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy);
      ctx.drawImage(c, 0, 0, c.width, c.height, 0, 0, w, h);
      ctx.restore();
    };
    zoom(1.005, 0.38); zoom(0.997, 0.28); zoom(1.011, 0.22);
    ctx.globalAlpha = 0.2; ctx.drawImage(c, 0, 0, c.width, c.height, 0.8, 0, w, h); ctx.drawImage(c, 0, 0, c.width, c.height, 0, 0.8, w, h); ctx.globalAlpha = 1;
    // Granos finos del mismo material.
    for (let i = 0; i < n * 0.12; i++) {
      const r = (0.5 + rnd() * 0.9) * u;
      ctx.fillStyle = tone(pick(), (rnd() - 0.5) * 30, 0.8);
      ctx.fillRect(rnd() * w, rnd() * h, r * 1.6, r);
    }
    // Superficie: brillo de la placa y micro textura.
    const gl = ctx.createLinearGradient(0, 0, w, h);
    gl.addColorStop(0, 'rgba(255,255,255,0.12)'); gl.addColorStop(0.38, 'rgba(255,255,255,0)');
    gl.addColorStop(0.52, 'rgba(255,255,255,0.06)'); gl.addColorStop(0.66, 'rgba(255,255,255,0)');
    gl.addColorStop(1, 'rgba(0,0,0,0.12)');
    ctx.fillStyle = gl; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 3000; i++) {
      ctx.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(rnd() * w, rnd() * h, 1, 1);
    }
  }
  const drawAll = () => {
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
  const codeOf = (m) => m.filter((x) => x[1] > 0).map((x) => x[1] + ' % ' + x[0].toLowerCase()).join(' · ') || 'Elegí al menos un color';
  const totalEl = $('bk-total'), codeEl = $('bk-code'), copyBtn = $('bk-copy');
  const rowsEl = $('bk-rows'), swEl = $('bk-swatches');
  const ROW = 'display: flex; align-items: center; gap: 14px; padding: 8px 12px; border-radius: 14px; background: rgba(255,255,255,0.55)';
  const DOT = 'width: 26px; height: 26px; border-radius: 50%; box-shadow: inset 0 0 0 1px rgba(0,0,0,0.15); flex-shrink: 0';
  function renderSwatches() {
    if (!swEl) return;
    const full = mix.length >= CONFIG.maxColores;
    swEl.innerHTML = CONFIG.colores.map((c) => {
      const on = mix.some((m) => m[0] === c[0]);
      return '<button type="button" class="bk-sw" data-c="' + c[0] + '" aria-pressed="' + on + '"' + (!on && full ? ' disabled' : '') + '>' +
        '<span aria-hidden="true" style="' + DOT + '; width: 18px; height: 18px; background: ' + c[1] + '"></span>' + c[0] + '</button>';
    }).join('');
  }
  function renderRows() {
    if (!rowsEl) return;
    rowsEl.innerHTML = mix.map((m, i) =>
      '<label style="' + ROW + '"><span aria-hidden="true" style="' + DOT + '; background: ' + hexOf(m[0]) + '"></span>' +
      '<span style="flex: 1 1 0; min-width: 0; font-size: 16px; font-weight: 500">' + m[0] + '</span>' +
      '<input type="number" min="0" max="100" step="1" value="' + m[1] + '" data-i="' + i + '" class="bk-pct" aria-label="Porcentaje de ' + m[0] + '" style="width: 64px; padding: 8px 10px; border: 1px solid rgba(0,0,0,0.18); border-radius: 10px; background: #ffffff; color: #000000; font: inherit; font-size: 16px; text-align: right">' +
      '<span style="font-size: 15px; width: 14px">%</span>' +
      '<button type="button" class="bk-rm" data-i="' + i + '" aria-label="Quitar ' + m[0] + '"' + (mix.length < 2 ? ' disabled' : '') + '>×</button></label>').join('');
  }
  let redrawRaf = 0;
  function refreshMix() {
    const total = mix.reduce((x, m) => x + m[1], 0);
    if (totalEl) {
      totalEl.textContent = 'Total: ' + total + ' %' + (total === 100 ? '' : ' · tiene que sumar 100');
      totalEl.style.color = total === 100 ? '#3A3835' : '#A4441C';
    }
    if (codeEl) codeEl.textContent = codeOf(mix);
    if (!redrawRaf) redrawRaf = requestAnimationFrame(() => { redrawRaf = 0; drawPlate('bk-gen', genSeed, mix); });
  }
  const renderAll = () => { renderSwatches(); renderRows(); refreshMix(); };
  if (swEl) swEl.addEventListener('click', (e) => {
    const b = e.target.closest('.bk-sw'); if (!b || b.disabled) return;
    const name = b.dataset.c, i = mix.findIndex((m) => m[0] === name);
    if (i >= 0) { if (mix.length > 1) mix.splice(i, 1); }
    else if (mix.length < CONFIG.maxColores) mix.push([name, Math.max(0, 100 - mix.reduce((x, m) => x + m[1], 0))]);
    renderAll();
  });
  if (rowsEl) {
    rowsEl.addEventListener('input', (e) => {
      const inp = e.target.closest('.bk-pct'); if (!inp) return;
      mix[Number(inp.dataset.i)][1] = Math.max(0, Math.min(100, Math.round(Number(inp.value) || 0)));
      refreshMix();
    });
    rowsEl.addEventListener('click', (e) => {
      const b = e.target.closest('.bk-rm'); if (!b || mix.length < 2) return;
      e.preventDefault(); mix.splice(Number(b.dataset.i), 1); renderAll();
    });
  }
  renderSwatches(); renderRows();
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const done = () => { copyBtn.textContent = 'Copiado'; setTimeout(() => { copyBtn.textContent = 'Copiar mezcla'; }, 1600); };
      try { navigator.clipboard.writeText(codeOf(mix)).then(done, done); } catch (e) { done(); }
    });
  }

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
    for (let i = 0; i < 2; i++) {
      const c = $('bk-card-' + i), nx = $('bk-card-' + (i + 1)), ov = $('bk-ov-' + i);
      if (!c || !nx) continue;
      const ch = c.offsetHeight;
      const k = clamp((112 + ch - nx.getBoundingClientRect().top) / ch);
      if (!reduce) c.style.transform = 'scale(' + (1 - 0.143 * k) + ')';
      if (ov) ov.style.opacity = String(0.55 * k);
    }
    let dark = false;
    ['proyectos', 'taller', 'bk-footer'].forEach((id) => {
      const el = $(id);
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.top <= 40 && r.bottom >= 40) dark = true;
    });
    root.classList.toggle('is-dark', dark);
    { const ob = $('proyectos'); const rr = ob && ob.getBoundingClientRect(); root.classList.toggle('on-obras', !!rr && rr.top <= 40 && rr.bottom >= 40); }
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

/* Menu del celular: abre y cierra el panel #bk-menu */
(function () {
  var btn = document.getElementById('bk-menu-btn'), menu = document.getElementById('bk-menu'), close = document.getElementById('bk-menu-close');
  if (!btn || !menu || !close) return;
  function setOpen(open) {
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.documentElement.style.overflow = open ? 'hidden' : '';
    (open ? close : btn).focus({ preventScroll: true });
  }
  btn.addEventListener('click', function () { setOpen(menu.hidden); });
  close.addEventListener('click', function () { setOpen(false); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) setOpen(false); });
})();

/* Formulario de muestra: envia a Formspree. La URL va en el atributo action del <form>. */
(function () {
  var form = document.querySelector('form[aria-label="Pedir muestra"]');
  if (!form) return;
  var status = document.getElementById('bk-form-status'), btn = form.querySelector('button[type="submit"]');
  function say(t) { if (status) status.textContent = t; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var url = form.getAttribute('action');
    if (!url) { say('El formulario todavía no está conectado. Escribinos por WhatsApp.'); return; }
    btn.disabled = true; say('Enviando…');
    fetch(url, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); say('Recibimos tu pedido. Te respondemos por mail.'); })
      .catch(function () { say('No se pudo enviar. Escribinos por WhatsApp o a contactobakel@gmail.com.'); })
      .then(function () { btn.disabled = false; });
  });
})();

/* ---------- Carrusel de fotos en las obras ---------- */
(() => {
  document.querySelectorAll('.bk-carrusel').forEach((car) => {
    const track = car.querySelector('.bk-car-track');
    const dots = [...car.querySelectorAll('.bk-car-dots button')];
    const n = track.children.length;
    let i = 0, timer;
    const go = (k) => { i = (k + n) % n; track.scrollTo({ left: i * track.clientWidth }); };
    const mark = () => dots.forEach((d, k) => d.setAttribute('aria-current', k === i ? 'true' : 'false'));
    track.addEventListener('scroll', () => { i = Math.round(track.scrollLeft / track.clientWidth); mark(); }, { passive: true });
    dots.forEach((d, k) => d.addEventListener('click', () => { go(k); restart(); }));
    const restart = () => { clearInterval(timer); timer = setInterval(() => go(i + 1), 4000); };
    car.addEventListener('pointerenter', () => clearInterval(timer));
    car.addEventListener('pointerleave', restart);
    restart();
  });
})();

/* ---------- Fotos: aparecen con fundido sobre el placeholder ---------- */
(() => {
  document.querySelectorAll('.slot > img, .bk-car-track > img').forEach((img) => {
    if (img.complete && img.naturalWidth) return;
    img.style.opacity = '0';
    img.style.transition = 'opacity .7s cubic-bezier(.22,1,.36,1)';
    const show = () => { img.style.opacity = '1'; };
    img.addEventListener('load', show, { once: true });
    img.addEventListener('error', show, { once: true });
  });
})();
