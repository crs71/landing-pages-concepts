// Paywren — pachetul Premium. Efecte comune din ../shared/fx.js; GSAP după ecranul de încărcare.
(() => {
  const { $, $$, reduce } = FX;
  const eur = n => '€' + Math.round(n).toLocaleString('en-GB');
  const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));

  FX.loader(); FX.progress(); FX.cursor(); FX.magnetic(); FX.tilt(); FX.modals();
  FX.exitIntent('offer', 'pw-offer');
  FX.playInView('.p-dark, #features, #pricing, .p-cta');

  /* ---------- meniu și header ---------- */
  const menuBtn = $('[data-menu-btn]'), nav = $('[data-nav]');
  const setMenu = o => { nav.classList.toggle('is-open', o); menuBtn.setAttribute('aria-expanded', String(o)); };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a, button')) setMenu(false); });
  document.addEventListener('click', e => { if (!e.target.closest('[data-header]')) setMenu(false); });
  const header = $('[data-header]');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  requestAnimationFrame(onScroll);

  // lumina de pe carduri și de pe mockup urmărește mouse-ul (variabilele --mx / --my)
  if (FX.finePointer) $$('.spot').forEach(c => c.addEventListener('pointermove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));

  /* ---------- fraza care se schimbă în titlu ---------- */
  // frazele stau suprapuse în aceeași celulă (vezi .swap în CSS): titlul nu se mută când se schimbă
  const phrases = $$('[data-swap] > span');
  let pi = 0;
  if (!reduce) setInterval(() => {
    if (document.hidden) return;
    phrases[pi].classList.remove('is-on');
    pi = (pi + 1) % phrases.length;
    phrases[pi].classList.add('is-on');
  }, 3200);

  /* ---------- demo-ul live: factura ---------- */
  const df = $('[data-demo-form]');
  const d = k => df.querySelector(`[data-d="${k}"]`);
  const inv = k => $(`[data-inv="${k}"]`);
  let shownTotal = 0;
  function renderInvoice() {
    const hours = Math.max(0, Number(d('hours').value) || 0), rate = Math.max(0, Number(d('rate').value) || 0);
    const sub = hours * rate, vat = d('vat').checked ? sub * 0.19 : 0, total = sub + vat;
    inv('client').textContent = d('client').value.trim() || 'Your client';
    inv('project').textContent = d('project').value.trim() || 'Project';
    inv('hours').textContent = hours + ' h';
    inv('sub').textContent = eur(sub);
    inv('vat').textContent = eur(vat);
    const from = shownTotal; shownTotal = total;
    const el = inv('total');
    // la prima afișare scriem direct totalul: fără animație și fără citirea offsetWidth (care ar forța layoutul)
    if (reduce || !from) { el.textContent = eur(total); return total; }
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    const t0 = performance.now();
    (function step(now) { const k = Math.min(1, (now - t0) / 450); el.textContent = eur(from + (total - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0);
    return total;
  }
  df.addEventListener('input', renderInvoice);
  renderInvoice();

  const statusEl = $('[data-inv-status]'), stamp = $('[data-stamp]'), invoice = $('[data-invoice]');
  const stages = $$('[data-pipeline] li');
  const sendBtn = $('[data-send]');
  const setStage = (i, label, cls) => {
    stages.forEach((s, k) => { s.classList.toggle('is-on', k <= i); s.classList.toggle('is-current', k === i); });
    statusEl.textContent = label; statusEl.className = 'inv-status' + (cls ? ' ' + cls : '');
  };
  let running = false;
  df.addEventListener('submit', async e => {
    e.preventDefault();
    if (running) return;
    const err = $('[data-demo-error]');
    const total = shownTotal;
    if (!d('client').value.trim() || total <= 0) { err.textContent = 'Add a client and at least one hour.'; return; }
    err.textContent = '';
    running = true; sendBtn.disabled = true;
    stamp.classList.remove('is-on'); setStage(0, 'Draft');
    invoice.classList.add('is-flying');
    await wait(600);
    setStage(1, 'Sent', 's-sent');
    FX.toast(`<strong>Invoice sent</strong>${inv('client').textContent} · ${eur(total)}`, { icon: '✈', timeout: 2600 });
    await wait(1600);
    setStage(2, 'Reminder sent', 's-reminder');
    FX.toast('<strong>Friendly reminder sent</strong>“Just a nudge — here is the payment link.”', { icon: '🔔', timeout: 2600 });
    await wait(1800);
    setStage(3, 'Paid', 's-paid');
    invoice.classList.remove('is-flying');
    stamp.classList.add('is-on');
    FX.toast(`<strong>Payment received</strong>${inv('client').textContent} paid ${eur(total)} (demo)`, { icon: '€', timeout: 4200 });
    const r = stamp.getBoundingClientRect();
    FX.confetti(r.left + r.width / 2, r.top + r.height / 2, ['#C6F432', '#5B4BFF', '#1FA971', '#FFFFFF']);
    // și mockup-ul din hero „află” de plată
    const paid = $('[data-live-paid]'); paid.textContent = eur(8420 + total);
    sendBtn.innerHTML = 'Send another <svg aria-hidden="true"><use href="#i-send"/></svg>';
    running = false; sendBtn.disabled = false;
  });

  /* ---------- „cum funcționează”: pasul activ schimbă ecranul telefonului ---------- */
  const screens = $$('[data-screen]'), sSteps = $$('[data-s]');
  const activate = n => {
    screens.forEach(s => s.classList.toggle('is-on', s.dataset.screen === String(n)));
    sSteps.forEach(s => s.classList.toggle('is-active', s.dataset.s === String(n)));
  };
  activate(1);
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) activate(en.target.dataset.s); }),
      { rootMargin: '-45% 0px -45% 0px' });
    sSteps.forEach(s => io.observe(s));
  }

  /* ---------- calculatorul de timp ---------- */
  const c = k => $(`[data-c="${k}"]`);
  const out = k => $(`[data-out="${k}"]`);
  let shownHours = 0;
  function calc() {
    const invs = Number(c('inv').value), mins = Number(c('min').value), rate = Number(c('rate').value);
    out('inv').textContent = invs; out('min').textContent = mins; out('rate').textContent = eur(rate);
    $$('input[type="range"]').forEach(r => r.style.setProperty('--fill', ((r.value - r.min) / (r.max - r.min)) * 100 + '%'));
    const hours = Math.round(invs * mins * 12 / 60);
    $('[data-r="money"]').textContent = eur(hours * rate);
    $('[data-r-bar]').style.width = Math.min(100, hours / 3) + '%';
    const el = $('[data-r="hours"]'), from = shownHours; shownHours = hours;
    if (reduce) { el.textContent = hours; return; }
    const t0 = performance.now();
    (function step(now) { const k = Math.min(1, (now - t0) / 400); el.textContent = Math.round(from + (hours - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0);
  }
  $$('[data-c]').forEach(r => r.addEventListener('input', calc));
  calc();

  /* ---------- prețuri lunar / anual ---------- */
  const billing = $('[data-billing]');
  function setBilling(annual) {
    billing.setAttribute('aria-checked', String(annual));
    $$('[data-bill-label]').forEach(l => l.classList.toggle('is-active', (l.dataset.billLabel === 'annual') === annual));
    $$('.amount').forEach(el => {
      const to = Number(annual ? el.dataset.annual : el.dataset.monthly);
      if (window.gsap && !reduce) {
        const st = { v: Number(el.textContent.replace(/\D/g, '')) || 0 };
        gsap.to(st, { v: to, duration: 0.5, ease: 'power2.out', onUpdate: () => { el.textContent = eur(st.v); } });
        gsap.fromTo(el.closest('.plan'), { rotateY: annual ? -8 : 8 }, { rotateY: 0, duration: 0.6, ease: 'back.out(2)', transformPerspective: 800 });
      } else el.textContent = eur(to);
    });
    $$('[data-billed]').forEach(el => {
      const y = Number(el.parentElement.querySelector('.amount').dataset.annual) * 12;
      el.textContent = annual ? `Billed yearly (${eur(y)})` : 'Billed monthly';
    });
    $('[data-billing-status]').textContent = annual ? 'Showing annual prices, two months free.' : 'Showing monthly prices.';
  }
  billing.addEventListener('click', () => setBilling(billing.getAttribute('aria-checked') !== 'true'));
  $$('[data-bill-label]').forEach(l => l.addEventListener('click', () => setBilling(l.dataset.billLabel === 'annual')));

  /* ---------- înscrierea în doi pași ---------- */
  const su = $('[data-su]');
  const suErr = $('[data-su-error]'), suNext = $('[data-su-next]'), suTitle = $('[data-su-title]');
  let suStep = 1;
  const suShow = n => {
    suStep = n;
    $$('[data-su-step]', su).forEach(s => { s.hidden = s.dataset.suStep !== String(n); });
    suNext.hidden = n === 'done';
    suNext.textContent = n === 2 ? 'Create account' : 'Continue';
    suTitle.textContent = n === 'done' ? 'Welcome to Paywren!' : n === 2 ? 'Almost there' : 'Create your free account';
    const f = n === 'done' ? $('[data-su-step="done"]') : $(`[data-su-step="${n}"] input`);
    if (f) setTimeout(() => f.focus(), 30);
  };
  su.addEventListener('submit', e => {
    e.preventDefault();
    if (suStep === 1) {
      const v = $('#su-email').value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { suErr.textContent = v ? 'Enter an email like you@studio.com.' : 'Enter your email to start.'; $('#su-email').setAttribute('aria-invalid', 'true'); return; }
      $('#su-email').setAttribute('aria-invalid', 'false'); suErr.textContent = ''; suShow(2); return;
    }
    const name = $('#su-name').value.trim();
    if (name.length < 2) { suErr.textContent = 'Tell us your name.'; $('#su-name').setAttribute('aria-invalid', 'true'); return; }
    suErr.textContent = '';
    $('[data-su-done]').textContent = `Nice to meet you, ${name.split(' ')[0]}. This is a demo, so no account was created and nothing was stored.`;
    suShow('done');
    const r = $('.su-big').getBoundingClientRect();
    FX.confetti(r.left + r.width / 2, r.top + r.height / 2, ['#C6F432', '#5B4BFF', '#1FA971', '#14123A']);
  });
  $('#signup').addEventListener('fx:open', () => { if (suStep === 'done') { su.reset(); suShow(1); } setTimeout(() => { if (suStep === 1) $('#su-email').focus(); }, 20); });

  // un singur mesaj de ajutor, când cineva trece de hero fără să încerce demo-ul
  let hinted = false;
  if ('IntersectionObserver' in window) new IntersectionObserver(([en], obs) => {
    if (!en.isIntersecting || hinted) return;
    hinted = true; obs.disconnect();
    FX.toast('<strong>Try it</strong>Change the hours and press “Send invoice”.', { icon: '👇', timeout: 4500 });
  }, { threshold: 0.5 }).observe($('#demo'));

  /* ---------- GSAP ---------- */
  // intrarea din hero e în CSS; GSAP vine la primul scroll, pentru secțiunile de sub ecran
  FX.onIntent(() => {
    FX.gsap(['ScrollTrigger', 'SplitText']).then(gsap => {
      const ST = window.ScrollTrigger;

      // titlurile apar cuvânt cu cuvânt, împărțite abia când se apropie de ecran
      FX.lazySplit(gsap, ST, '[data-split]');
      const batch = sel => {
        const els = $$(sel).filter(el => el.getBoundingClientRect().top > innerHeight);
        gsap.set(els, { y: 40, opacity: 0, scale: 0.97 });
        ST.batch(els, { start: 'top 92%', once: true, onEnter: b => gsap.to(b, { y: 0, opacity: 1, scale: 1, stagger: 0.08, duration: 0.6, ease: 'power3.out', clearProps: 'transform' }) });
      };
      batch('[data-feature]');
      batch('.plans > li');
      gsap.from('.invoice-stage', { x: 60, opacity: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '#demo', start: 'top 70%' } });
      gsap.from('.result', { scale: 0.9, opacity: 0, duration: 0.7, ease: 'back.out(1.6)', scrollTrigger: { trigger: '#calc', start: 'top 70%' } });
      // fundalul hero-ului se îndepărtează la scroll
      gsap.to('.mesh', { yPercent: 25, ease: 'none', scrollTrigger: { trigger: '.p-dark', start: 'top top', end: 'bottom top', scrub: true } });
    }).catch(() => { /* fără GSAP: pagina e completă */ });
  });
})();
