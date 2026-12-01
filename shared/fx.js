// FX — biblioteca de efecte comună celor trei pagini „Premium”.
// Fiecare efect e opțional și se oprește singur când vizitatorul a cerut mai puțină mișcare
// (prefers-reduced-motion) sau când dispozitivul nu are mouse (cursorul, efectul magnetic, înclinarea 3D).
// Ferestrele pop-up sunt accesibile: focus prins înăuntru, Escape închide, focusul revine unde era.
window.FX = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { /* fără stocare */ } }
  };

  /* ---------------- ecranul de încărcare ---------------- */
  // dispare la „load” sau după cel mult 1,6 s: animația nu ține pe nimeni pe loc
  function loader() {
    const el = $('[data-loader]');
    if (!el) return;
    // clasa fx-ready pornește intrarea din hero, scrisă în CSS (nu așteaptă niciun script)
    const ready = () => { document.documentElement.classList.add('fx-ready'); document.dispatchEvent(new Event('fx:ready')); };
    const hide = () => { el.classList.add('is-done'); setTimeout(() => el.remove(), 700); ready(); };
    if (reduce) { el.remove(); requestAnimationFrame(ready); return; }
    let done = false;
    const once = () => { if (!done) { done = true; hide(); } };
    if (document.readyState === 'complete') setTimeout(once, 500);
    else addEventListener('load', () => setTimeout(once, 400), { once: true });
    setTimeout(once, 1600);
  }

  /* ---------------- bara de progres a lecturii ---------------- */
  function progress() {
    const bar = document.createElement('div');
    bar.className = 'fx-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.append(bar);
    let ticking = false;
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    requestAnimationFrame(update);
  }

  /* ---------------- cursorul personalizat (doar cu mouse) ---------------- */
  function cursor() {
    if (!finePointer || reduce) return;
    const dot = document.createElement('div');
    const ring = document.createElement('div');
    dot.className = 'fx-cursor-dot'; ring.className = 'fx-cursor-ring';
    [dot, ring].forEach(e => { e.setAttribute('aria-hidden', 'true'); document.body.append(e); });
    document.documentElement.classList.add('fx-has-cursor');
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px, ${y}px)`; }, { passive: true });
    (function loop() {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(loop);
    })();
    // inelul se mărește peste orice se poate apăsa; textul din data-cursor apare în el
    document.addEventListener('pointerover', e => {
      const t = e.target.closest('a, button, [data-cursor], input, select, label, summary');
      ring.classList.toggle('is-hover', !!t);
      ring.textContent = t && t.dataset.cursor ? t.dataset.cursor : '';
      ring.classList.toggle('has-text', !!(t && t.dataset.cursor));
    });
    document.addEventListener('pointerdown', () => ring.classList.add('is-down'));
    document.addEventListener('pointerup', () => ring.classList.remove('is-down'));
    document.addEventListener('pointerleave', () => { dot.style.opacity = 0; ring.style.opacity = 0; });
    document.addEventListener('pointerenter', () => { dot.style.opacity = 1; ring.style.opacity = 1; });
  }

  /* ---------------- butoanele „magnetice” ---------------- */
  function magnetic(sel = '[data-magnetic]') {
    if (!finePointer || reduce) return;
    $$(sel).forEach(el => {
      const strength = Number(el.dataset.magnetic) || 0.35;
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${dx * strength}px, ${dy * strength}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------------- înclinarea 3D după mouse ---------------- */
  function tilt(sel = '[data-tilt]') {
    if (!finePointer || reduce) return;
    $$(sel).forEach(el => {
      const max = Number(el.dataset.tilt) || 10;
      el.style.transformStyle = 'preserve-3d';
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateX(${-py * max}deg) rotateY(${px * max}deg)`;
        el.style.setProperty('--mx', (px + 0.5) * 100 + '%');
        el.style.setProperty('--my', (py + 0.5) * 100 + '%');
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------------- cifre care „urcă” când apar în ecran ---------------- */
  function counters(sel = '[data-counter]') {
    const els = $$(sel);
    const fmt = el => n => (el.dataset.prefix || '') + Math.round(n).toLocaleString(el.dataset.locale || 'en-GB') + (el.dataset.suffix || '');
    if (reduce || !('IntersectionObserver' in window)) { els.forEach(el => { el.textContent = fmt(el)(Number(el.dataset.counter)); }); return; }
    const io = new IntersectionObserver((entries, obs) => entries.forEach(en => {
      if (!en.isIntersecting) return;
      obs.unobserve(en.target);
      const el = en.target, to = Number(el.dataset.counter), f = fmt(el), t0 = performance.now(), dur = 1400;
      (function step(now) {
        const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = f(to * e);
        if (k < 1) requestAnimationFrame(step);
      })(t0);
    }), { threshold: 0.6 });
    els.forEach(el => { el.textContent = fmt(el)(0); io.observe(el); });
  }

  /* ---------------- confetti (canvas, fără bibliotecă) ---------------- */
  function confetti(x = innerWidth / 2, y = innerHeight / 2, colors = ['#F26B4F', '#0E7C86', '#FFD166', '#CFEFEA']) {
    if (reduce) return;
    const cv = document.createElement('canvas');
    cv.className = 'fx-confetti'; cv.setAttribute('aria-hidden', 'true');
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    document.body.append(cv);
    const g = cv.getContext('2d'); g.scale(dpr, dpr);
    const parts = Array.from({ length: 140 }, () => ({
      x, y, vx: (Math.random() - 0.5) * 14, vy: Math.random() * -14 - 4, r: Math.random() * 360,
      vr: (Math.random() - 0.5) * 20, w: 6 + Math.random() * 6, h: 4 + Math.random() * 4,
      c: colors[(Math.random() * colors.length) | 0], life: 0
    }));
    const t0 = performance.now();
    (function frame(now) {
      g.clearRect(0, 0, innerWidth, innerHeight);
      parts.forEach(p => {
        p.vy += 0.38; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        g.save(); g.translate(p.x, p.y); g.rotate(p.r * Math.PI / 180);
        g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore();
      });
      if (now - t0 < 2600) requestAnimationFrame(frame); else cv.remove();
    })(t0);
  }

  /* ---------------- notificările (toast) ---------------- */
  let region;
  function toast(html, { timeout = 5200, icon = '' } = {}) {
    if (!region) {
      region = document.createElement('div');
      region.className = 'fx-toasts';
      region.setAttribute('role', 'status');
      region.setAttribute('aria-live', 'polite');
      document.body.append(region);
    }
    const t = document.createElement('div');
    t.className = 'fx-toast';
    t.innerHTML = (icon ? `<span class="fx-toast-icon" aria-hidden="true">${icon}</span>` : '') + `<div>${html}</div>` +
      '<button type="button" class="fx-toast-x" aria-label="Dismiss">×</button>';
    region.append(t);
    requestAnimationFrame(() => t.classList.add('is-in'));
    const close = () => { t.classList.remove('is-in'); setTimeout(() => t.remove(), 400); };
    t.querySelector('.fx-toast-x').addEventListener('click', close);
    if (timeout) setTimeout(close, timeout);
    return close;
  }

  /* ---------------- ferestrele pop-up (dialog accesibil) ---------------- */
  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  let openModal = null, lastFocus = null;

  function trap(e) {
    if (!openModal) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const items = $$(FOCUSABLE, openModal).filter(el => el.offsetParent !== null);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function open(id) {
    const m = document.getElementById(id);
    if (!m) return;
    if (openModal) close(true);
    lastFocus = document.activeElement;
    openModal = m;
    m.hidden = false;
    document.documentElement.classList.add('fx-modal-open');
    requestAnimationFrame(() => m.classList.add('is-open'));
    const target = m.querySelector('[autofocus]') || $$(FOCUSABLE, m)[0];
    // dacă pagina a pus deja focusul înăuntru (de ex. pe primul câmp), nu-l mutăm
    setTimeout(() => { if (target && !m.contains(document.activeElement)) target.focus(); }, 60);
    document.addEventListener('keydown', trap);
    m.dispatchEvent(new CustomEvent('fx:open'));
  }

  function close(silent) {
    const m = openModal;
    if (!m) return;
    openModal = null;
    m.classList.remove('is-open');
    document.documentElement.classList.remove('fx-modal-open');
    document.removeEventListener('keydown', trap);
    setTimeout(() => { m.hidden = true; }, reduce ? 0 : 300);
    if (!silent && lastFocus) lastFocus.focus();
    m.dispatchEvent(new CustomEvent('fx:close'));
  }

  function modals() {
    document.addEventListener('click', e => {
      const opener = e.target.closest('[data-open-modal]');
      if (opener) { e.preventDefault(); open(opener.dataset.openModal); return; }
      if (e.target.closest('[data-close-modal]') || e.target.classList.contains('fx-modal')) close();
    });
  }

  /* ---------------- „înainte să pleci” (o dată pe sesiune) ---------------- */
  // pe calculator: când mouse-ul iese spre bara de sus; pe telefon: după ce ai derulat 70% din pagină
  function exitIntent(id, key = 'fx-exit') {
    if (store.get(key)) return;
    const fire = () => {
      if (store.get(key) || openModal) return;
      store.set(key, '1');
      open(id);
      document.removeEventListener('mouseout', onOut);
      removeEventListener('scroll', onScroll);
    };
    const onOut = e => { if (!e.relatedTarget && e.clientY <= 0) fire(); };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (max > 0 && scrollY / max > 0.7) fire();
    };
    // nu-l arătăm în primele 8 secunde: nimeni nu vrea un pop-up imediat ce intră
    setTimeout(() => {
      if (finePointer) document.addEventListener('mouseout', onOut);
      else addEventListener('scroll', onScroll, { passive: true });
    }, 8000);
  }

  /* ---------------- încărcarea GSAP și a pluginurilor ---------------- */
  const loadScript = src => new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.append(s);
  });
  function gsap(plugins = [], base = '../shared/vendor/') {
    if (reduce) return Promise.reject(new Error('reduced motion'));
    return loadScript(base + 'gsap.min.js')
      .then(() => Promise.all(plugins.map(p => loadScript(base + p + '.min.js'))))
      .then(() => {
        const reg = plugins.map(p => window[p] || window[p + 'Plugin']).filter(Boolean);
        window.gsap.registerPlugin(...reg);
        return window.gsap;
      });
  }

  /* ---------- „când vizitatorul începe să se uite” ---------- */
  // rulează cb o singură dată: la primul scroll, rotiță, atingere sau tastă, ori la 4 s după încărcare.
  // Așa GSAP (de care e nevoie doar pentru secțiunile de sub ecran) nu încetinește prima afișare.
  function onIntent(cb) {
    let done = false;
    const evs = ['scroll', 'wheel', 'touchstart', 'keydown', 'pointerdown'];
    const fire = () => { if (done) return; done = true; evs.forEach(e => removeEventListener(e, fire)); cb(); };
    evs.forEach(e => addEventListener(e, fire, { passive: true }));
    const later = () => setTimeout(fire, 4000);
    if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
  }

  /* ---------- titluri care apar cuvânt cu cuvânt (SplitText, la cerere) ---------- */
  // împărțirea se face când titlul ajunge la 200px sub ecran; animația pornește când intră în ecran
  function lazySplit(gsap, ST, sel) {
    $$(sel).forEach(h => {
      if (h.getBoundingClientRect().top < innerHeight) return;   // ce se vede deja rămâne pe loc
      ST.create({
        trigger: h, start: 'top bottom+=200', once: true,
        onEnter: () => {
          const s = new window.SplitText(h, { type: 'words', wordsClass: 'fx-w' });
          gsap.set(s.words, { yPercent: 60, opacity: 0, rotateX: -40 });
          ST.create({ trigger: h, start: 'top 90%', once: true,
            onEnter: () => gsap.to(s.words, { yPercent: 0, opacity: 1, rotateX: 0, stagger: 0.06, duration: 0.6, ease: 'power3.out' }) });
        }
      });
    });
  }

  /* ---------- animațiile decorative merg doar cât sunt pe ecran ---------- */
  // unele animații CSS (culori, gradiente, chenare care se rotesc) se recalculează la fiecare cadru,
  // chiar și când nu se văd; le oprim în afara ecranului
  function playInView(sel) {
    const els = $$(sel);
    els.forEach(el => el.classList.add('fx-pause-offscreen'));
    if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('fx-playing')); return; }
    const io = new IntersectionObserver(entries => entries.forEach(en => en.target.classList.toggle('fx-playing', en.isIntersecting)), { rootMargin: '100px 0px' });
    els.forEach(el => io.observe(el));
  }

  return { playInView, onIntent, lazySplit, reduce, finePointer, $, $$, loader, progress, cursor, magnetic, tilt, counters, confetti, toast, open, close, modals, exitIntent, gsap, store };
})();
