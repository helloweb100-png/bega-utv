/* ==========================================================================
   BEGA UTV Accesorios — script.js (vanilla, sin dependencias)
   ========================================================================== */

// Número de WhatsApp (lada país + 10 dígitos). Si queda vacío, los botones de WhatsApp se ocultan con elegancia.
const WHATSAPP_NUMBER = "523318508376";

(function () {
  'use strict';

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  const isDesk = () => window.matchMedia('(min-width:900px)').matches;

  // Estados que dependen de JS (nunca se aplican si este archivo falla)
  if (!reduced) root.classList.add('rv', 'js-on');

  /* ---------- WhatsApp ---------- */
  const waUrl = (txt) => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(txt);
  function initWA() {
    const has = !!WHATSAPP_NUMBER;
    $$('[data-wa]').forEach((a) => {
      if (!has) { a.hidden = true; return; }
      a.href = waUrl(a.getAttribute('data-wa'));
      a.target = '_blank';
      a.rel = 'noopener';
    });
    const fl = $('#waFloat');
    if (fl) {
      if (!has) fl.hidden = true;
      else fl.href = waUrl('Hola BEGA, quiero cotizar mi UTV');
    }
  }

  /* ---------- Cargador: arranque de motor ---------- */
  const loader = $('#loader');
  let readyDone = false;
  function setReady() {
    if (readyDone) return;
    readyDone = true;
    root.classList.add('is-ready');
    root.classList.remove('is-loading');
    startReveal();
  }
  function runLoader() {
    if (!loader) { setReady(); return; }
    root.classList.add('is-loading');
    const ring = $('#loaderRing'), pct = $('#loaderPct');
    const lamps = $$('#loaderLamps .lamp');
    $$('.slat', loader).forEach((s, i) => s.style.setProperty('--k', i));
    const C = 2 * Math.PI * 64;
    const dur = reduced ? 300 : 1600;
    const t0 = performance.now();
    function frame(now) {
      const t = clamp((now - t0) / dur);
      const e = 1 - Math.pow(1 - t, 2.2);
      const v = Math.round(e * 100);
      if (ring) ring.style.strokeDashoffset = String(C * (1 - e));
      if (pct) pct.textContent = String(v);
      lamps.forEach((l, i) => l.classList.toggle('on', v >= (i + 1) * 16.6));
      if (t < 1) requestAnimationFrame(frame);
      else finish();
    }
    function finish() {
      if (reduced) { close(); return; }
      loader.classList.add('is-flash');
      setTimeout(() => {
        loader.classList.remove('is-flash');
        loader.classList.add('is-open');
        setTimeout(setReady, 300);
        setTimeout(close, 700);
      }, 150);
    }
    function close() {
      loader.classList.add('is-gone');
      setReady();
    }
    requestAnimationFrame(frame);
    // Seguro: pase lo que pase, el cargador desaparece
    setTimeout(() => { loader.classList.add('is-gone'); setReady(); }, 2450);
  }

  /* ---------- Revelado + respaldo por geometría ---------- */
  let revealStarted = false;
  function revealEl(el) { el.classList.add('is-in'); }
  function geometryReveal() {
    const vh = window.innerHeight;
    $$('[data-reveal]:not(.is-in)').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.95 && r.bottom > 0) revealEl(el);
    });
  }
  function startReveal() {
    if (revealStarted) return;
    revealStarted = true;
    if (reduced || !('IntersectionObserver' in window)) {
      $$('[data-reveal]').forEach(revealEl);
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { revealEl(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    $$('[data-reveal]').forEach((el) => io.observe(el));
    geometryReveal();
    setTimeout(geometryReveal, 2000);
    setTimeout(() => { // último recurso: nada se queda oculto
      $$('[data-reveal]:not(.is-in)').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 1.2) revealEl(el);
      });
    }, 4500);
  }

  /* ---------- Scroll: un solo listener + rAF ---------- */
  const scrubItems = [];
  let ticking = false, lastY = window.scrollY, vel = 0;
  function registerScrub(el, fn) {
    scrubItems.push({ el, fn, last: -1, pin: el.classList.contains('pin') });
  }
  function computeP(it) {
    const r = it.el.getBoundingClientRect();
    const vh = window.innerHeight;
    if (it.pin && root.classList.contains('js-on') && it.el.getBoundingClientRect().height > vh * 1.2) {
      return clamp(-r.top / (r.height - vh));
    }
    return clamp((vh - r.top) / (vh + r.height));
  }
  function updateScrub() {
    if (!root.classList.contains('js-on')) return;
    for (const it of scrubItems) {
      const p = computeP(it);
      if (Math.abs(p - it.last) > 0.0005) {
        it.last = p;
        it.el.style.setProperty('--p', p.toFixed(4));
        if (it.fn) it.fn(p);
      }
    }
  }
  const header = $('.site-header');
  const totop = $('#totop');
  function onScroll() {
    ticking = false;
    const y = window.scrollY;
    const dy = y - lastY;
    vel = vel * 0.8 + dy * 0.2;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    root.style.setProperty('--page-p', max > 0 ? clamp(y / max).toFixed(4) : '0');
    if (header) {
      header.classList.toggle('is-solid', y > 40);
      const menuOpen = $('#menu') && $('#menu').classList.contains('is-open');
      header.classList.toggle('is-hidden', dy > 4 && y > 300 && !menuOpen);
      if (dy < -4) header.classList.remove('is-hidden');
    }
    if (totop) totop.classList.toggle('show', y > window.innerHeight * 1.2);
    lastY = y;
    updateScrub();
    updateMarquee();
    geometryReveal();
  }
  function requestTick() { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }

  /* ---------- Marquee: velocidad según scroll ---------- */
  let rateCur = 1;
  function updateMarquee() {
    if (reduced) return;
    const target = 1 + Math.min(Math.abs(vel) * 0.35, 5);
    rateCur += (target - rateCur) * 0.25;
    $$('.marq__track').forEach((t) => {
      if (t.getAnimations) t.getAnimations().forEach((a) => { a.playbackRate = rateCur; });
    });
    vel *= 0.9;
  }
  function marqLoop() {
    if (Math.abs(vel) > 0.05 || rateCur > 1.02) {
      updateMarquee();
    }
    requestAnimationFrame(marqLoop);
  }

  /* ---------- Manifiesto: palabras que se encienden ---------- */
  function initManifesto() {
    const p = $('#maniTxt');
    if (!p) return;
    const words = [];
    const wrapText = (node, hl) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((tok) => {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { frag.appendChild(document.createTextNode(tok)); return; }
            const s = document.createElement('span');
            s.className = 'w';
            s.textContent = tok;
            words.push({ el: s, hl: hl });
            frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) {
          wrapText(n, n.classList.contains('hl') ? n : hl);
        }
      });
    };
    wrapText(p, null);
    const mani = $('#manifiesto');
    const n = words.length;
    registerScrub(mani, (pr) => {
      const q = clamp((pr - 0.2) / 0.5);
      words.forEach((w, i) => {
        const on = q > i / n;
        w.el.classList.toggle('on', on);
      });
      $$('.hl', p).forEach((h) => {
        const ws = words.filter((w) => w.hl === h);
        h.classList.toggle('is-lit', ws.length > 0 && ws.every((w) => w.el.classList.contains('on')));
      });
    });
    if (!root.classList.contains('js-on')) words.forEach((w) => w.el.classList.add('on'));
  }

  /* ---------- Anatomía ---------- */
  function initAnatomy() {
    const sec = $('#anatomia');
    if (!sec) return;
    const steps = $$('.astep', sec), hs = $$('.hs', sec), ticks = $$('.anat__ticks li', sec);
    const cta = $('#anatCta'), num = $('#anatN');
    let cur = -1;
    function setStep(i, show) {
      steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
      hs.forEach((h, k) => {
        h.classList.toggle('is-active', show && k === i);
        h.classList.toggle('is-seen', show && k < i);
      });
      ticks.forEach((t, k) => t.classList.toggle('on', k <= i));
      if (num) num.textContent = '0' + (i + 1);
    }
    registerScrub(sec, (p) => {
      sec.style.setProperty('--c', clamp(p / 0.2).toFixed(3));
      sec.classList.toggle('is-past', p > 0.05);
      const idx = p < 0.2 ? 0 : Math.min(4, Math.floor((p - 0.2) / 0.16));
      const show = p > 0.12;
      const key = idx + (show ? 10 : 0);
      if (key !== cur) { cur = key; setStep(idx, show); }
      if (cta) cta.classList.toggle('show', p > 0.92);
    });
    // clic en puntos calientes (táctil / accesibilidad)
    hs.forEach((h) => h.addEventListener('click', () => {
      const i = +h.dataset.i;
      const r = sec.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const top = window.scrollY + r.top + total * (0.2 + i * 0.16 + 0.04);
      window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    }));
    setStep(0, false);
    if (!root.classList.contains('js-on')) { sec.style.setProperty('--c', '1'); }
    sec.style.setProperty('--c', root.classList.contains('js-on') ? '0' : '1');
  }

  /* ---------- Ruta: imagen que se abre ---------- */
  function initRuta() {
    const sec = $('#ruta');
    if (!sec) return;
    registerScrub(sec, (p) => {
      const open = clamp((p - 0.05) / 0.65);
      const e = 1 - Math.pow(1 - open, 3);
      sec.style.setProperty('--open', e.toFixed(4));
      sec.style.setProperty('--copy', clamp((p - 0.68) / 0.18).toFixed(3));
    });
  }

  /* ---------- Proceso: camino SVG ---------- */
  function initRoad() {
    const wrap = $('#roadWrap');
    if (!wrap) return;
    const svg = $('#road'), base = $('#roadBase'), prog = $('#roadProg'), badge = $('#roadBadge');
    const steps = $$('.pstep', wrap);
    let L = 0, pts = [];
    function build() {
      const w = wrap.clientWidth, h = wrap.clientHeight;
      svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      const desk = isDesk();
      const x0 = desk ? w / 2 : 22;
      const amp = desk ? 46 : 12;
      let d = 'M' + x0 + ' 0';
      const seg = 6;
      for (let i = 0; i < seg; i++) {
        const y1 = (h / seg) * i, y2 = (h / seg) * (i + 1);
        const dir = i % 2 === 0 ? 1 : -1;
        d += ' C' + (x0 + amp * dir) + ' ' + (y1 + (y2 - y1) * 0.35) + ' ' + (x0 + amp * dir) + ' ' + (y1 + (y2 - y1) * 0.65) + ' ' + x0 + ' ' + y2;
      }
      base.setAttribute('d', d);
      prog.setAttribute('d', d);
      L = prog.getTotalLength();
      prog.style.strokeDasharray = L;
      prog.style.strokeDashoffset = L;
      pts = steps.map((s) => s.offsetTop + s.offsetHeight / 2);
    }
    build();
    window.addEventListener('resize', () => { build(); lastP = -1; update(root.classList.contains('js-on') ? parseFloat(wrap.style.getPropertyValue('--p')) || 0 : 1); }, { passive: true });
    let lastP = -1;
    function update(p) {
      lastP = p;
      const len = L * p;
      prog.style.strokeDashoffset = String(L - len);
      const pt = prog.getPointAtLength(len);
      badge.style.transform = 'translate(' + pt.x + 'px,' + pt.y + 'px)';
      steps.forEach((s, i) => s.classList.toggle('is-lit', pt.y >= pts[i] - 20));
    }
    if (root.classList.contains('js-on')) {
      registerScrub(wrap, (p) => update(clamp((p - 0.15) / 0.7)));
      update(0);
    } else {
      update(1);
      steps.forEach((s) => s.classList.add('is-lit'));
    }
    // si cambian imágenes/fuentes, remedir
    window.addEventListener('load', () => { build(); update(lastP < 0 ? 0 : lastP); });
  }

  /* ---------- Bitácora: galería 3D horizontal ---------- */
  function initBitacora() {
    const sec = $('#bitacora');
    if (!sec) return;
    const track = $('#bitaTrack'), cards = $$('.card', sec);
    const mq = window.matchMedia('(min-width:900px) and (hover:hover) and (pointer:fine)');
    let maxX = 0, desk = false;
    function measure() {
      desk = mq.matches && root.classList.contains('js-on');
      if (!desk) {
        sec.style.removeProperty('--pin-h');
        track.style.transform = '';
        cards.forEach((c) => { c.style.transform = ''; c.style.removeProperty('--px'); });
        sec.classList.remove('is-desk');
        return;
      }
      sec.classList.add('is-desk');
      maxX = Math.max(0, track.scrollWidth - window.innerWidth);
      sec.style.setProperty('--pin-h', (maxX + window.innerHeight * 1.2) + 'px');
    }
    measure();
    window.addEventListener('resize', () => { measure(); lastKey = -1; }, { passive: true });
    window.addEventListener('load', measure);
    let lastKey = -1;
    registerScrub(sec, (p) => {
      if (!desk) return;
      const x = -maxX * p;
      track.style.transform = 'translate3d(' + x + 'px,0,0)';
      const cx = window.innerWidth / 2;
      cards.forEach((c) => {
        const r = c.getBoundingClientRect();
        const mid = r.left + r.width / 2;
        const d = clamp((mid - cx) / (window.innerWidth * 0.55), -1, 1);
        const sc = 1 - Math.abs(d) * 0.08;
        c.style.transform = 'rotateY(' + (-d * 10).toFixed(2) + 'deg) scale(' + sc.toFixed(3) + ')';
        c.style.setProperty('--px', (d * -40).toFixed(1) + 'px');
      });
    });
  }

  /* ---------- Taller: cortina metálica ---------- */
  function initTaller() {
    const sec = $('#taller');
    if (!sec) return;
    const slats = $$('.slat', $('#slats'));
    registerScrub(sec, (p) => {
      const q = clamp((p - 0.05) / 0.55);
      slats.forEach((s, i) => {
        const local = clamp(q * (slats.length + 2) - i * 0.9, 0, 1);
        const e = local * local * (3 - 2 * local);
        s.style.transform = 'translateY(' + (-101 * e).toFixed(2) + '%)';
      });
      sec.style.setProperty('--card', clamp((p - 0.55) / 0.2).toFixed(3));
    });
  }

  /* ---------- Contadores ---------- */
  function initCounters() {
    const els = $$('[data-count]');
    if (!els.length) return;
    const run = (el) => {
      if (el.dataset.done) return;
      el.dataset.done = '1';
      const end = parseFloat(el.dataset.count), suf = el.dataset.suffix || '';
      if (reduced) { el.textContent = end.toLocaleString('es-MX') + suf; return; }
      const t0 = performance.now(), dur = 1600;
      (function f(now) {
        const t = clamp((now - t0) / dur);
        const e = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
        el.textContent = Math.round(end * e).toLocaleString('es-MX') + suf;
        if (t < 1) requestAnimationFrame(f);
      })(t0);
    };
    if (!('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: 0.4 });
    els.forEach((el) => io.observe(el));
  }

  /* ---------- Tilt 3D + spotlight ---------- */
  function initTilt() {
    if (!fine || reduced) return;
    $$('[data-tilt]').forEach((el) => {
      const kit = $('.tile__kit', el);
      el.addEventListener('pointermove', (e) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.transform = 'perspective(900px) rotateX(' + ((0.5 - y) * 16).toFixed(2) + 'deg) rotateY(' + ((x - 0.5) * 16).toFixed(2) + 'deg)';
        el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
        if (kit) kit.style.setProperty('--kx', ((x - 0.5) * 60).toFixed(1) + 'px');
      });
      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
        if (kit) kit.style.setProperty('--kx', '0px');
      });
    });
  }

  /* ---------- Cursor halo + parallax del hero ---------- */
  function initPointer() {
    const halo = $('.halo');
    const depthEls = $$('[data-depth]');
    let mx = window.innerWidth / 2, my = window.innerHeight / 2, hx = mx, hy = my, px = 0, py = 0, ox = 0, oy = 0;
    if (fine) {
      window.addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; if (halo) halo.classList.add('on'); }, { passive: true });
      document.addEventListener('pointerleave', () => halo && halo.classList.remove('on'));
    }
    const hero = $('.hero');
    let heroVis = true;
    if ('IntersectionObserver' in window && hero) new IntersectionObserver((e) => { heroVis = e[0].isIntersecting; }).observe(hero);
    function loop(t) {
      hx += (mx - hx) * 0.12; hy += (my - hy) * 0.12;
      if (halo && fine) halo.style.transform = 'translate3d(' + hx + 'px,' + hy + 'px,0)';
      if (heroVis && !reduced) {
        let tx, ty;
        if (fine) { tx = (mx / window.innerWidth - 0.5) * 2; ty = (my / window.innerHeight - 0.5) * 2; }
        else { tx = Math.sin(t * 0.0003); ty = Math.cos(t * 0.00023) * 0.6; }
        px += (tx - px) * 0.08; py += (ty - py) * 0.08;
        depthEls.forEach((el) => {
          const d = parseFloat(el.dataset.depth) || 0;
          el.style.transform = 'translate3d(' + (-px * d).toFixed(2) + 'px,' + (-py * d).toFixed(2) + 'px,0)';
        });
      }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  /* ---------- Hero: tacómetro y partículas ---------- */
  function initTacho() {
    const g = $('#tachoTicks');
    if (!g) return;
    const ns = 'http://www.w3.org/2000/svg';
    for (let i = 0; i <= 8; i++) {
      const a = (-120 + (240 / 8) * i) * Math.PI / 180;
      const x1 = 100 + Math.sin(a) * 70, y1 = 100 - Math.cos(a) * 70;
      const x2 = 100 + Math.sin(a) * 80, y2 = 100 - Math.cos(a) * 80;
      const l = document.createElementNS(ns, 'line');
      l.setAttribute('x1', x1); l.setAttribute('y1', y1); l.setAttribute('x2', x2); l.setAttribute('y2', y2);
      g.appendChild(l);
      const t = document.createElementNS(ns, 'text');
      t.setAttribute('x', 100 + Math.sin(a) * 58); t.setAttribute('y', 100 - Math.cos(a) * 58 + 3);
      t.setAttribute('text-anchor', 'middle');
      t.textContent = i;
      g.appendChild(t);
    }
  }

  function initFx() {
    const cv = $('#fx');
    if (!cv || !cv.getContext) return;
    const ctx = cv.getContext('2d');
    let w = 0, h = 0, dpr = 1, parts = [], sparks = [], running = false, vis = true, last = 0, sparkT = 0;
    const mobile = () => window.innerWidth < 900;
    function size() {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, mobile() ? 1.5 : 2);
      w = r.width; h = r.height;
      cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    }
    function mk(type, init) {
      const p = { type: type };
      reset(p, init);
      return p;
    }
    function reset(p, init) {
      p.x = Math.random() * w;
      p.y = init ? Math.random() * h : h + 10;
      p.ph = Math.random() * 6.28;
      if (p.type === 'ember') {
        p.r = 1 + Math.random() * 1.4; p.vy = 0.2 + Math.random() * 0.5; p.c = Math.random() > 0.5 ? '92,141,255' : '41,196,255'; p.a = Math.random();
      } else {
        p.r = 1 + Math.random() * 2; p.vy = -0.05 - Math.random() * 0.1; p.vx = 0.15 + Math.random() * 0.25; p.y = init ? Math.random() * h : h * (0.5 + Math.random() * 0.5);
      }
    }
    function build() {
      const n = mobile() ? 38 : 90;
      parts = [];
      for (let i = 0; i < n; i++) parts.push(mk(i % 3 === 2 ? 'dust' : 'ember', true));
    }
    function spawnSpark() {
      const ox = mobile() ? w * 0.55 : w * 0.62;
      const oy = mobile() ? h * 0.78 : h * 0.6;
      for (let i = 0; i < 4; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
        const s = 1.5 + Math.random() * 2.5;
        sparks.push({ x: ox + (Math.random() - 0.5) * 20, y: oy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1 });
      }
    }
    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      parts.forEach((p) => {
        if (p.type === 'ember') {
          p.y -= p.vy; p.x += Math.sin(t * 0.001 + p.ph) * 0.35;
          if (p.y < -10) reset(p, false);
          const al = 0.25 + 0.55 * Math.abs(Math.sin(t * 0.002 + p.ph));
          ctx.fillStyle = 'rgba(' + p.c + ',' + al.toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        } else {
          p.x += p.vx; p.y += p.vy;
          if (p.x > w + 10) { p.x = -10; p.y = Math.random() * h; }
          ctx.fillStyle = 'rgba(138,122,98,.25)';
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        }
      });
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx; s.y += s.vy; s.vy += 0.08; s.life -= 0.02;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.strokeStyle = 'rgba(255,180,20,' + s.life.toFixed(2) + ')';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 2.2, s.y - s.vy * 2.2); ctx.stroke();
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    function loop(t) {
      if (!running) return;
      if (t - sparkT > 1600) { sparkT = t; spawnSpark(); }
      draw(t);
      requestAnimationFrame(loop);
    }
    function setRun() {
      const should = vis && !document.hidden && !reduced;
      if (should && !running) { running = true; requestAnimationFrame(loop); }
      else if (!should) running = false;
    }
    size();
    if (reduced) { draw(0); }
    window.addEventListener('resize', size, { passive: true });
    document.addEventListener('visibilitychange', setRun);
    if ('IntersectionObserver' in window) new IntersectionObserver((e) => { vis = e[0].isIntersecting; setRun(); }).observe(cv);
    else setRun();
  }

  /* ---------- Menú móvil ---------- */
  function initMenu() {
    const b = $('#burger'), m = $('#menu');
    if (!b || !m) return;
    $$('li', m).forEach((li, i) => li.style.setProperty('--i', i));
    const set = (open) => {
      b.setAttribute('aria-expanded', open);
      b.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      m.classList.toggle('is-open', open);
      m.setAttribute('aria-hidden', !open);
      root.style.overflow = open ? 'hidden' : '';
    };
    b.addEventListener('click', () => set(b.getAttribute('aria-expanded') !== 'true'));
    $$('a', m).forEach((a) => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', () => { if (isDesk()) set(false); }, { passive: true });
  }

  /* ---------- FAQ: abrir uno cierra los demás ---------- */
  function initFaq() {
    const ds = $$('.faq details');
    ds.forEach((d) => d.addEventListener('toggle', () => {
      if (d.open) ds.forEach((o) => { if (o !== d) o.open = false; });
    }));
  }

  /* ---------- Formulario → WhatsApp ---------- */
  function initForm() {
    const f = $('#form');
    if (!f) return;
    const msg = $('#formMsg'), btn = $('#formBtn');
    if (!WHATSAPP_NUMBER) {
      if (btn) btn.hidden = true;
      if (msg) { msg.textContent = 'Estamos habilitando este canal.'; msg.classList.add('is-ok'); }
    }
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!WHATSAPP_NUMBER) return;
      const nombre = $('#fNombre').value.trim();
      if (!nombre) {
        msg.classList.remove('is-ok');
        msg.textContent = 'Cuéntanos tu nombre para poder atenderte.';
        $('#fNombre').focus();
        return;
      }
      const modelo = $('#fModelo').value;
      const ciudad = $('#fCiudad').value.trim();
      const busco = $$('input[name="busco"]:checked', f).map((i) => i.value);
      const extra = $('#fMsg').value.trim();
      let t = 'Hola BEGA UTV 👋 Soy ' + nombre + '.';
      if (modelo) t += ' Tengo ' + modelo + (ciudad ? ' en ' + ciudad : '') + '.';
      else if (ciudad) t += ' Estoy en ' + ciudad + '.';
      if (busco.length) t += ' Me interesa: ' + busco.join(', ') + '.';
      if (extra) t += ' ' + extra + (/[.!?]$/.test(extra) ? '' : '.');
      t += ' ¿Me ayudan con una cotización?';
      msg.classList.add('is-ok');
      msg.textContent = 'Abriendo WhatsApp…';
      window.open(waUrl(t), '_blank', 'noopener');
    });
  }

  /* ---------- Contacto: puntos flotantes ---------- */
  function initDots() {
    const c = $('#dots');
    if (!c) return;
    for (let i = 0; i < 30; i++) {
      const s = document.createElement('i');
      s.style.left = (Math.random() * 100).toFixed(1) + '%';
      s.style.animationDuration = (8 + Math.random() * 12).toFixed(1) + 's';
      s.style.animationDelay = (-Math.random() * 14).toFixed(1) + 's';
      s.style.opacity = '0';
      c.appendChild(s);
    }
  }

  /* ---------- Botón flotante: tooltip y volver arriba ---------- */
  function initFloat() {
    const tip = $('#waTip');
    if (tip && WHATSAPP_NUMBER) {
      setTimeout(() => { tip.classList.add('show'); setTimeout(() => tip.classList.remove('show'), 5000); }, 6000);
    }
    const t = $('#totop');
    if (t) t.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));
  }

  /* ---------- Arranque ---------- */
  function init() {
    initWA();
    initTacho();
    initManifesto();
    initAnatomy();
    initRuta();
    initRoad();
    initBitacora();
    initTaller();
    // escenas sin lógica propia pero con --p (parallax)
    $$('[data-scrub]').forEach((el) => {
      if (!scrubItems.some((s) => s.el === el)) registerScrub(el, null);
    });
    initCounters();
    initTilt();
    initPointer();
    initFx();
    initMenu();
    initFaq();
    initForm();
    initDots();
    initFloat();
    runLoader();
    window.addEventListener('scroll', requestTick, { passive: true });
    window.addEventListener('resize', requestTick, { passive: true });
    requestTick();
    updateScrub();
    if (!reduced) requestAnimationFrame(marqLoop);
    // respaldo: tras 2 s de carga se revela todo lo visible
    window.addEventListener('load', () => { setTimeout(() => { requestTick(); geometryReveal(); }, 2000); });
  }

  try { init(); } catch (err) {
    // Si algo falla, el contenido debe verse completo
    root.classList.remove('rv', 'js-on', 'is-loading');
    if (loader) loader.style.display = 'none';
    $$('[data-reveal]').forEach(revealEl);
    if (window.console) console.error(err);
  }
})();
