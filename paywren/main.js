// Paywren — comportamentul paginii.
// Tot ce ține de folosire (meniu, prețuri, formular) merge fără biblioteci. GSAP + ScrollTrigger
// (din vendor/, fără CDN) se încarcă abia după evenimentul „load”, doar pentru animațiile la scroll:
// dacă lipsesc sau vizitatorul a cerut mai puțină mișcare, pagina e identică, doar fără animații.
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- meniul de pe telefon și headerul ---------- */
  const menuBtn = $('[data-menu-btn]');
  const nav = $('[data-nav]');
  const setMenu = open => { nav.classList.toggle('is-open', open); menuBtn.setAttribute('aria-expanded', String(open)); };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('[data-header]')) setMenu(false); });

  const header = $('[data-header]');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 8);
  // prima citire după primul cadru: citit imediat, scrollY ar forța layoutul înainte de afișare
  requestAnimationFrame(onScroll);
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------- comutatorul lunar / anual ---------- */
  const billing = $('[data-billing]');
  const amounts = $$('.amount');
  const status = $('[data-billing-status]');
  const euro = n => '€' + n;

  function setBilling(annual) {
    billing.setAttribute('aria-checked', String(annual));
    $$('[data-bill-label]').forEach(l => l.classList.toggle('is-active', (l.dataset.billLabel === 'annual') === annual));
    const gsap = !reduceMotion && window.gsap;
    amounts.forEach(el => {
      const to = Number(annual ? el.dataset.annual : el.dataset.monthly);
      if (gsap) {
        // prețul „se rostogolește” până la valoarea nouă
        const state = { v: Number(el.textContent.replace(/\D/g, '')) || 0 };
        gsap.to(state, { v: to, duration: 0.45, ease: 'power2.out', onUpdate: () => { el.textContent = euro(Math.round(state.v)); } });
      } else {
        el.textContent = euro(to);
      }
    });
    $$('[data-billed]').forEach(el => {
      const yearly = Number(el.parentElement.querySelector('.amount').dataset.annual) * 12;
      el.textContent = annual ? `Billed yearly (${euro(yearly)})` : 'Billed monthly';
    });
    status.textContent = annual ? 'Showing annual prices, two months free.' : 'Showing monthly prices.';
  }
  billing.addEventListener('click', () => setBilling(billing.getAttribute('aria-checked') !== 'true'));
  $$('[data-bill-label]').forEach(l => l.addEventListener('click', () => setBilling(l.dataset.billLabel === 'annual')));

  /* ---------- formularul de înscriere (demo) ---------- */
  const signup = $('[data-signup]');
  const email = $('#s-email');
  const err = $('[data-signup-error]');
  const note = $('[data-signup-note]');
  signup.addEventListener('submit', e => {
    e.preventDefault();
    const v = email.value.trim();
    const msg = !v ? 'Enter your email to create the account.'
      : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter an email like you@studio.com.';
    email.setAttribute('aria-invalid', msg ? 'true' : 'false');
    err.textContent = msg;
    if (msg) { email.focus(); return; }
    note.textContent = 'Demo only — on a real site you would now get a welcome email. Nothing was sent or stored.';
    note.classList.add('is-success');
    signup.reset();
  });

  if (reduceMotion) return;

  /* ---------- animațiile la scroll (GSAP, încărcat târziu) ---------- */
  const loadScript = src => new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src; s.onload = resolve; s.onerror = reject;
    document.head.append(s);
  });

  function scrollAnimations() {
    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);

    // linia dintre pași se umple pe măsură ce derulezi prin secțiune (doar pe ecrane late, unde se vede)
    gsap.fromTo('[data-steps-fill]', { scaleX: 0 }, {
      scaleX: 1, ease: 'none',
      scrollTrigger: { trigger: '[data-steps]', start: 'top 75%', end: 'bottom 55%', scrub: 0.6 }
    });

    // elementele de sub ecran pornesc ascunse și apar în grupuri când ajung în ecran;
    // ce e deja vizibil la încărcare rămâne pe loc
    const below = $$('.step, [data-feature], .plan').filter(el => el.getBoundingClientRect().top > innerHeight);
    gsap.set(below, { y: 26, opacity: 0 });
    ScrollTrigger.batch(below, {
      start: 'top 92%',
      once: true,
      onEnter: batch => gsap.to(batch, { y: 0, opacity: 1, stagger: 0.09, duration: 0.6, ease: 'power2.out', clearProps: 'transform' })
    });
  }

  const start = () => loadScript('vendor/gsap.min.js')
    .then(() => loadScript('vendor/ScrollTrigger.min.js'))
    .then(scrollAnimations)
    .catch(() => { /* fără GSAP: pagina rămâne complet funcțională, doar fără animații */ });

  // GSAP se cere abia la primul semn că vizitatorul derulează (sau după 4 s de liniște):
  // animațiile sunt pentru secțiunile de sub ecran, deci nu se pierde nimic, iar încărcarea rămâne ușoară
  let started = false;
  const once = () => {
    if (started) return;
    started = true;
    ['scroll', 'wheel', 'touchstart', 'keydown'].forEach(ev => removeEventListener(ev, once));
    start();
  };
  ['scroll', 'wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, once, { passive: true }));
  addEventListener('load', () => setTimeout(once, 4000), { once: true });
})();
