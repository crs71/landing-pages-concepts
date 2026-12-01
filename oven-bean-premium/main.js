// Oven & Bean / Cuptor & Bob — pachetul Premium. Efecte comune din ../shared/fx.js, GSAP după încărcare.
(() => {
  const { $, $$, reduce } = FX;
  const root = document.documentElement;
  const { RO, UI } = window.OB_I18N;
  let lang = window.OB_I18N.lang;
  const ui = k => UI[lang][k];
  const fill = (s, d) => s.replace(/\{(\w+)\}/g, (_, k) => d[k]);

  FX.loader(); FX.progress(); FX.cursor(); FX.magnetic(); FX.tilt(); FX.modals();
  FX.exitIntent('offer', 'ob-offer');
  FX.playInView('.p-hero, .p-marquee');

  /* ================= limba ================= */
  const textNodes = $$('[data-i18n]');
  const english = new Map(textNodes.map(el => [el, el.innerHTML]));
  const attrNodes = $$('[data-i18n-attr]').map(el => { const [attr, key] = el.dataset.i18nAttr.split(':'); return { el, attr, key, en: el.getAttribute(attr) }; });
  const langBtn = $('[data-lang-btn]');
  const listeners = [];
  const onLang = fn => listeners.push(fn);
  function applyLang(next, fromUser) {
    lang = next; root.lang = lang;
    try { localStorage.setItem('ob-lang', lang); } catch (e) { /* fără stocare */ }
    textNodes.forEach(el => { const k = el.dataset.i18n; el.innerHTML = lang === 'ro' && RO[k] ? RO[k] : english.get(el); });
    attrNodes.forEach(({ el, attr, key, en }) => el.setAttribute(attr, lang === 'ro' && RO[key] ? RO[key] : en));
    document.title = ui('title');
    $('meta[name="description"]').content = ui('description');
    langBtn.textContent = ui('langBtn'); langBtn.setAttribute('aria-label', ui('langLabel'));
    if (fromUser) { const u = new URL(location.href); u.searchParams.set('lang', lang); history.replaceState(history.state, '', u.pathname + u.search + u.hash); }
    listeners.forEach(fn => fn());
    root.classList.remove('i18n-pending');
  }
  langBtn.addEventListener('click', () => applyLang(lang === 'en' ? 'ro' : 'en', true));

  const money = n => lang === 'ro' ? new Intl.NumberFormat('ro-RO').format(n) + ' lei'
    : new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'RON', maximumFractionDigits: 0 }).format(n);
  onLang(() => $$('[data-price-label]').forEach(el => { el.textContent = money(Number(el.dataset.priceLabel)); }));

  /* ================= meniul de navigare ================= */
  const menuBtn = $('[data-menu-btn]'), nav = $('[data-nav]');
  const setMenu = o => { nav.classList.toggle('is-open', o); menuBtn.setAttribute('aria-expanded', String(o)); };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a, button')) setMenu(false); });
  document.addEventListener('click', e => { if (!e.target.closest('[data-header]')) setMenu(false); });
  const header = $('[data-header]');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  requestAnimationFrame(onScroll);

  /* ================= programul, cerul și numărătoarea până la următoarea tavă ================= */
  const HOURS = d => (d === 0 || d === 6) ? { from: 8 * 60, to: 18 * 60 } : { from: 7 * 60, to: 20 * 60 };
  const hhmm = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
  // tăvile ies la deschidere și apoi din două în două ore
  const batchBox = $('[data-batch]'), batchLabel = $('[data-batch-label]'), batchTime = $('[data-batch-time]');
  let outUntil = 0;
  function tick() {
    const now = new Date(), mins = now.getHours() * 60 + now.getMinutes(), secs = now.getSeconds();
    $('[data-sky]').classList.toggle('is-night', now.getHours() < 6 || now.getHours() >= 19);
    const h = HOURS(now.getDay());
    if (Date.now() < outUntil) return;
    batchBox.classList.remove('is-out');
    let next = null;
    for (let m = h.from; m < h.to; m += 120) if (m > mins) { next = m; break; }
    if (next === null) {
      batchLabel.textContent = ui('batchClosed');
      batchTime.textContent = hhmm(HOURS((now.getDay() + 1) % 7).from);
      return;
    }
    const left = (next - mins) * 60 - secs;
    batchLabel.textContent = ui('batchNext');
    batchTime.textContent = Math.floor(left / 3600) + ':' + String(Math.floor(left / 60) % 60).padStart(2, '0') + ':' + String(left % 60).padStart(2, '0');
    if (left <= 1) {
      outUntil = Date.now() + 60000;
      batchBox.classList.add('is-out');
      batchLabel.textContent = ui('batchOut'); batchTime.textContent = '';
      FX.toast('<strong>' + ui('batchOut') + '</strong>', { icon: '🥐' });
    }
  }
  onLang(tick);
  setInterval(tick, 1000);

  /* ================= paralaxa scenei din hero, după mouse ================= */
  if (FX.finePointer && !reduce) {
    const hero = $('[data-hero]'), layers = $$('[data-depth]');
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      layers.forEach(l => { const d = Number(l.dataset.depth); l.style.translate = `${-px * d * 40}px ${-py * d * 40}px`; });
    });
    hero.addEventListener('pointerleave', () => layers.forEach(l => { l.style.translate = '0 0'; }));
  }

  /* ================= coșul de comandă ================= */
  const cart = new Map();          // id -> { name (cheie i18n sau text), price, qty }
  const countEl = $('[data-cart-count]'), cartBtn = $('[data-cart-open]');
  const listEl = $('[data-cart-list]'), emptyEl = $('[data-cart-empty]'), footEl = $('[data-cart-foot]'), totalEl = $('[data-cart-total]');
  const pickup = $('[data-pickup]'), doneEl = $('[data-order-done]');
  const nameOf = item => item.key ? (lang === 'ro' && RO[item.key] ? RO[item.key] : item.en) : item.label[lang];

  function renderCart() {
    const items = [...cart.entries()];
    const n = items.reduce((s, [, it]) => s + it.qty, 0);
    countEl.textContent = n;
    cartBtn.setAttribute('aria-label', ui('cartLabel')(n));
    emptyEl.hidden = n > 0 || !doneEl.hidden;
    footEl.hidden = n === 0;
    totalEl.textContent = money(items.reduce((s, [, it]) => s + it.qty * it.price, 0));
    listEl.replaceChildren(...items.map(([id, it]) => {
      const li = document.createElement('li');
      li.innerHTML = `<span class="ci-name"></span><span class="ci-price">${money(it.price * it.qty)}</span>
        <span class="qty"><button type="button" data-dec aria-label="${ui('less')}">−</button><span>${it.qty}</span><button type="button" data-inc aria-label="${ui('more')}">+</button></span>`;
      li.querySelector('.ci-name').textContent = nameOf(it);
      li.querySelector('[data-dec]').addEventListener('click', () => { it.qty--; if (!it.qty) cart.delete(id); renderCart(); });
      li.querySelector('[data-inc]').addEventListener('click', () => { it.qty++; renderCart(); });
      return li;
    }));
    // orele de ridicare: „cât mai repede” + din sfert în sfert de oră, cât e deschis azi
    if (!pickup.options.length || pickup.dataset.lang !== lang) {
      const now = new Date(), mins = now.getHours() * 60 + now.getMinutes(), h = HOURS(now.getDay());
      const opts = [];
      for (let m = Math.max(h.from, Math.ceil((mins + 30) / 15) * 15); m < h.to; m += 15) opts.push(new Option(hhmm(m), hhmm(m)));
      // deschis acum → „cât mai repede”; închis sau prea târziu → ridicare mâine, de la deschidere
      const openNow = mins >= h.from && mins < h.to - 30;
      if (openNow) opts.unshift(new Option(ui('asap'), 'asap'));
      else if (!opts.length) opts.push(new Option(ui('tomorrow') + ' ' + hhmm(HOURS((now.getDay() + 1) % 7).from), 'tomorrow'));
      pickup.replaceChildren(...opts); pickup.dataset.lang = lang;
    }
  }
  onLang(renderCart);

  function addToCart(id, item, fromEl) {
    const cur = cart.get(id);
    if (cur) cur.qty++; else cart.set(id, { ...item, qty: 1 });
    doneEl.hidden = true;
    renderCart();
    FX.toast(ui('added')(nameOf(item)), { icon: '+', timeout: 2600 });
    // un punct „zboară” de la buton la coș, apoi numărul din coș sare
    const bump = () => { countEl.classList.remove('bump'); void countEl.offsetWidth; countEl.classList.add('bump'); };
    if (reduce || !fromEl) { bump(); return; }
    const a = fromEl.getBoundingClientRect(), b = cartBtn.getBoundingClientRect();
    const dot = document.createElement('span'); dot.className = 'fly-dot'; document.body.append(dot);
    const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
    dot.animate([
      { transform: `translate(${x0}px, ${y0}px) scale(1)` },
      { transform: `translate(${(x0 + x1) / 2}px, ${Math.min(y0, y1) - 120}px) scale(1.3)`, offset: 0.5 },
      { transform: `translate(${x1}px, ${y1}px) scale(.4)` }
    ], { duration: 700, easing: 'cubic-bezier(.5, 0, .5, 1)' }).onfinish = () => { dot.remove(); bump(); };
  }

  $$('[data-add]').forEach(btn => btn.addEventListener('click', () => {
    const li = btn.closest('.dish'), h = li.querySelector('h3');
    addToCart(li.dataset.id, { key: h.dataset.i18n, en: english.get(h), price: Number(li.dataset.price) }, btn);
    btn.classList.add('added'); btn.textContent = '✓';
    setTimeout(() => { btn.classList.remove('added'); btn.textContent = '+'; }, 1200);
  }));
  cartBtn.addEventListener('click', () => { renderCart(); FX.open('cart'); });

  $('[data-checkout]').addEventListener('click', () => {
    const n = [...cart.values()].reduce((s, it) => s + it.qty, 0);
    $('[data-order-text]').textContent = ui('orderText')(n, totalEl.textContent, pickup.selectedOptions[0].textContent);
    cart.clear();
    doneEl.hidden = false;
    renderCart();
    doneEl.focus();
    const r = doneEl.getBoundingClientRect();
    FX.confetti(r.left + r.width / 2, r.top + 60, ['#B5532E', '#E3B887', '#7C8B6F', '#2B1D16']);
  });

  /* ================= filtrele meniului (GSAP Flip, dacă e încărcat) ================= */
  const grid = $('[data-menu-grid]'), dishes = $$('.dish', grid);
  $('[data-filters]').addEventListener('click', e => {
    const b = e.target.closest('[data-filter]'); if (!b) return;
    $$('[data-filter]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    const f = b.dataset.filter;
    const Flip = window.Flip;
    const state = Flip && !reduce ? Flip.getState(dishes) : null;
    dishes.forEach(d => { d.hidden = f !== 'all' && !d.dataset.cat.split(' ').includes(f); });
    if (state) Flip.from(state, { duration: 0.55, ease: 'power2.inOut', scale: true, absolute: true,
      onEnter: els => gsap.fromTo(els, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.45 }),
      onLeave: els => gsap.to(els, { opacity: 0, scale: 0.8, duration: 0.3 }) });
  });

  /* ================= construiește-ți cafeaua ================= */
  const builder = $('[data-builder]');
  const layersC = { shot: $('[data-l="shot"]'), syrup: $('[data-l="syrup"]'), milk: $('[data-l="milk"]'), foam: $('[data-l="foam"]') };
  function drink() {
    const f = new FormData(builder);
    const shots = f.get('shots'), milk = f.get('milk'), syrup = f.has('syrup'), foam = f.has('foam');
    const price = 12 + $$('input:checked', builder).reduce((s, i) => s + Number(i.dataset.cost), 0);
    layersC.shot.style.height = shots === '2' ? '24%' : '13%';
    layersC.syrup.style.height = syrup ? '7%' : '0';
    layersC.milk.style.height = milk === 'none' ? '0' : '40%';
    layersC.foam.style.height = foam ? '12%' : '0';
    const d = ui('drink');
    const name = d[shots] + ' ' + d[milk] + (syrup ? d.syrup : '');
    $('[data-drink-name]').textContent = name;
    $('[data-drink-price]').textContent = money(price);
    return { name, price, id: 'drink-' + shots + milk + (syrup ? 's' : '') + (foam ? 'f' : '') };
  }
  builder.addEventListener('change', drink);
  onLang(drink);
  builder.addEventListener('submit', e => {
    e.preventDefault();
    const d = drink();
    // numele băuturii se reconstruiește la schimbarea limbii, așa că îl ținem în ambele limbi
    const f = new FormData(builder), parts = l => UI[l].drink[f.get('shots')] + ' ' + UI[l].drink[f.get('milk')] + (f.has('syrup') ? UI[l].drink.syrup : '');
    addToCart(d.id, { label: { en: parts('en'), ro: parts('ro') }, price: d.price }, builder.querySelector('[type="submit"]'));
  });

  /* ================= rezervarea (fereastră pop-up) ================= */
  const form = $('[data-form]');
  const fDate = $('#r-date'), fTime = $('#r-time'), fName = $('#r-name'), fEmail = $('#r-email');
  const peopleBox = $('[data-people]');
  let people = 2;
  const iso = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  fDate.min = iso(new Date());
  peopleBox.append(...Array.from({ length: 8 }, (_, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = i + 1; b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(i + 1 === people));
    b.addEventListener('click', () => { people = i + 1; $$('button', peopleBox).forEach((x, k) => x.setAttribute('aria-checked', String(k === i))); });
    return b;
  }));
  function buildTimes() {
    const keep = fTime.value;
    if (!fDate.value) { fTime.replaceChildren(new Option(ui('chooseDayFirst'), '')); return; }
    const h = HOURS(new Date(fDate.value + 'T12:00').getDay()), opts = [new Option(ui('chooseTime'), '')];
    for (let m = h.from; m <= h.to - 60; m += 30) opts.push(new Option(hhmm(m), hhmm(m)));
    fTime.replaceChildren(...opts);
    fTime.value = [...fTime.options].some(o => o.value === keep) ? keep : '';
  }
  fDate.addEventListener('change', buildTimes);
  onLang(buildTimes);
  const rules = {
    date: () => !fDate.value ? ui('eDate') : fDate.value < fDate.min ? ui('ePast') : '',
    time: () => fTime.value ? '' : ui('eTime'),
    name: () => fName.value.trim().length >= 2 ? '' : ui('eName'),
    email: () => !fEmail.value.trim() ? ui('eEmail') : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(fEmail.value.trim()) ? '' : ui('eEmailBad')
  };
  const fields = { date: fDate, time: fTime, name: fName, email: fEmail };
  const check = k => { const m = rules[k](); fields[k].setAttribute('aria-invalid', String(!!m)); $('#e-' + k).textContent = m; return m; };
  Object.keys(fields).forEach(k => fields[k].addEventListener('change', () => check(k)));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const bad = Object.keys(fields).filter(k => check(k));
    if (bad.length) { fields[bad[0]].focus(); return; }
    const day = new Date(fDate.value + 'T12:00').toLocaleDateString(ui('locale'), { weekday: 'long', day: 'numeric', month: 'long' });
    $('[data-res-text]').textContent = fill(ui('resOk'), { people: people + ' ' + (people === 1 ? ui('person') : ui('people')), day, time: fTime.value });
    form.hidden = true;
    const done = $('[data-res-done]'); done.hidden = false; done.focus();
    const r = done.getBoundingClientRect();
    FX.confetti(r.left + r.width / 2, r.top + 60, ['#B5532E', '#E3B887', '#7C8B6F', '#2B1D16']);
  });
  $('#reserve').addEventListener('fx:close', () => {
    if (!form.hidden) return;
    FX.toast(ui('toastRes'), { icon: '✓' });
    form.reset(); form.hidden = false; $('[data-res-done]').hidden = true; buildTimes();
  });

  applyLang(lang, false);

  /* ================= animațiile GSAP ================= */
  // intrarea din hero (textul și straturile scenei) e în CSS; GSAP vine la primul scroll
  FX.onIntent(() => {
    FX.gsap(['ScrollTrigger', 'Flip', 'SplitText']).then(gsap => {
      const ST = window.ScrollTrigger;
      gsap.to('.l-croissant', { rotate: 8, y: -8, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      gsap.to('.l-beans', { rotate: -10, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });

      // povestea pe orizontală: doar pe ecrane late, unde are sens
      const mm = gsap.matchMedia();
      mm.add('(min-width: 900px)', () => {
        root.classList.add('js-hstory');
        const inner = $('[data-hstory-inner]');
        const dist = () => inner.scrollWidth - innerWidth;
        const tween = gsap.to(inner, { x: () => -dist(), ease: 'none',
          scrollTrigger: { trigger: '[data-hstory]', pin: true, scrub: 0.8, end: () => '+=' + dist(), invalidateOnRefresh: true } });
        $$('.panel-h').forEach(p => gsap.from(p.querySelector('svg'), { rotate: -25, scale: 0.6, opacity: 0, scrollTrigger: { trigger: p, containerAnimation: tween, start: 'left 85%', end: 'left 45%', scrub: true } }));
        ST.refresh();
        return () => root.classList.remove('js-hstory');
      });
      mm.add('(max-width: 899px)', () => {
        $$('.panel-h').forEach(p => gsap.from(p, { y: 40, opacity: 0, duration: 0.6, scrollTrigger: { trigger: p, start: 'top 88%' } }));
      });

      // titlurile apar cuvânt cu cuvânt, împărțite abia când se apropie de ecran
      FX.lazySplit(gsap, ST, '.section-head h2, .builder h2, .res-box h2');
      const below = dishes.filter(d => d.getBoundingClientRect().top > innerHeight);
      gsap.set(below, { y: 50, opacity: 0 });
      ST.batch(below, { start: 'top 92%', once: true, onEnter: b => gsap.to(b, { y: 0, opacity: 1, stagger: 0.08, duration: 0.6, ease: 'power3.out', clearProps: 'transform,opacity' }) });
      gsap.from('.builder-cup', { rotate: -12, y: 40, opacity: 0, duration: 0.8, ease: 'back.out(1.6)', scrollTrigger: { trigger: '#builder', start: 'top 75%' } });
    }).catch(() => { /* fără GSAP: totul rămâne funcțional */ });
  });
})();
