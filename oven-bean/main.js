// Oven & Bean / Cuptor & Bob — comportamentul paginii. Fără biblioteci.
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const root = document.documentElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { RO, UI } = window.OB_I18N;
  let lang = window.OB_I18N.lang;
  root.classList.add('js');

  const fill = (str, data) => str.replace(/\{(\w+)\}/g, (_, k) => data[k]);
  const ui = key => UI[lang][key];

  /* ================= limba ================= */
  // Engleza din HTML se salvează o singură dată; româna vine din RO. Comutarea refolosește ambele.
  const textNodes = $$('[data-i18n]');
  const english = new Map(textNodes.map(el => [el, el.innerHTML]));
  const attrNodes = $$('[data-i18n-attr]').map(el => {
    const [attr, key] = el.dataset.i18nAttr.split(':');
    return { el, attr, key, en: el.getAttribute(attr) };
  });
  const metaDesc = $('meta[name="description"]');
  const langBtn = $('[data-lang-btn]');
  const listeners = [];

  function applyLang(next, fromUser) {
    lang = next;
    root.lang = lang;
    try { localStorage.setItem('ob-lang', lang); } catch (e) { /* fără stocare */ }
    textNodes.forEach(el => {
      const key = el.dataset.i18n;
      el.innerHTML = lang === 'ro' && RO[key] ? RO[key] : english.get(el);
    });
    attrNodes.forEach(({ el, attr, key, en }) => el.setAttribute(attr, lang === 'ro' && RO[key] ? RO[key] : en));
    document.title = ui('title');
    metaDesc.content = ui('description');
    langBtn.textContent = ui('langBtn');
    langBtn.setAttribute('aria-label', ui('langLabel'));
    if (fromUser) {
      const url = new URL(location.href);
      url.searchParams.set('lang', lang);
      history.replaceState(history.state, '', url.pathname + url.search + url.hash);
    }
    listeners.forEach(fn => fn());
    root.classList.remove('i18n-pending');
  }
  langBtn.addEventListener('click', () => applyLang(lang === 'en' ? 'ro' : 'en', true));
  const onLang = fn => listeners.push(fn);

  /* ================= prețurile, formatate după limbă ================= */
  // engleză: „RON 15” (standardul Intl); română: „15 lei”, cum scrie orice meniu din țară
  const prices = $$('[data-price]');
  onLang(() => {
    const money = new Intl.NumberFormat(ui('locale'), { style: 'currency', currency: 'RON', maximumFractionDigits: 0 });
    const number = new Intl.NumberFormat('ro-RO');
    prices.forEach(el => {
      const n = Number(el.dataset.price);
      const text = lang === 'ro' ? number.format(n) + ' lei' : money.format(n);
      el.textContent = (el.hasAttribute('data-plus') ? '+ ' : '') + text;
    });
  });

  /* ================= programul și „deschis acum” ================= */
  // 0 = duminică … 6 = sâmbătă; ore în minute de la miezul nopții
  const HOURS = day => (day === 0 || day === 6) ? { from: 8 * 60, to: 18 * 60 } : { from: 7 * 60, to: 20 * 60 };
  const hhmm = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');

  const openText = $('[data-open-text]');
  onLang(() => {
    const now = new Date();
    const mins = now.getHours() * 60 + now.getMinutes();
    const h = HOURS(now.getDay());
    if (mins >= h.from && mins < h.to) {
      openText.textContent = fill(ui('openNow'), { to: hhmm(h.to) });
    } else {
      const next = mins < h.from ? now : new Date(now.getTime() + 864e5);
      openText.textContent = fill(ui('closedNow'), {
        day: mins < h.from ? ui('today') : ui('tomorrow'),
        from: hhmm(HOURS(next.getDay()).from)
      });
    }
  });

  /* ================= meniul de pe telefon ================= */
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

  /* ================= taburile meniului (model WAI-ARIA: săgeți, Home, End) ================= */
  const tabs = $$('[role="tab"]');
  const selectTab = (tab, focus) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', e => {
      const moves = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
      if (!(e.key in moves)) return;
      e.preventDefault();
      selectTab(tabs[(moves[e.key] + tabs.length) % tabs.length], true);
    });
  });

  /* ================= rezervarea ================= */
  const form = $('[data-form]');
  const f = { date: $('#r-date'), time: $('#r-time'), people: $('#r-people'), name: $('#r-name'), email: $('#r-email') };
  const summary = $('[data-error-summary]');
  const summaryList = $('[data-error-list]');
  const success = $('[data-success]');
  const hoursHint = $('[data-hours-hint]');
  const iso = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  const dayOf = v => new Date(v + 'T12:00:00');
  f.date.min = iso(new Date());

  // numărul de persoane: 1–8, cu „persoană/persoane” în limba curentă
  onLang(() => {
    const keep = f.people.value;
    f.people.replaceChildren(...Array.from({ length: 8 }, (_, i) => {
      const n = i + 1;
      return new Option(n + ' ' + (n === 1 ? ui('person') : ui('people')), String(n));
    }));
    f.people.value = keep || '2';
  });

  // orele posibile se generează din programul zilei alese, din jumătate în jumătate de oră
  function buildTimes() {
    const keep = f.time.value;
    if (!f.date.value) {
      f.time.replaceChildren(new Option(ui('chooseDayFirst'), ''));
      hoursHint.textContent = '';
      return;
    }
    const h = HOURS(dayOf(f.date.value).getDay());
    const opts = [new Option(ui('chooseTime'), '')];
    for (let m = h.from; m <= h.to - 60; m += 30) opts.push(new Option(hhmm(m), hhmm(m)));
    f.time.replaceChildren(...opts);
    f.time.value = [...f.time.options].some(o => o.value === keep) ? keep : '';
    hoursHint.textContent = fill(ui('hoursHint'), { from: hhmm(h.from), to: hhmm(h.to) });
  }
  f.date.addEventListener('change', buildTimes);
  onLang(buildTimes);

  const rules = {
    date: v => !v ? ui('eDate') : v < f.date.min ? ui('ePast') : '',
    time: v => v ? '' : ui('eTime'),
    people: v => v ? '' : ui('ePeople'),
    name: v => v.trim().length >= 2 ? '' : ui('eName'),
    email: v => !v.trim() ? ui('eEmail') : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : ui('eEmailBad')
  };
  const touched = new Set();
  const validate = key => {
    const msg = rules[key](f[key].value);
    f[key].setAttribute('aria-invalid', msg ? 'true' : 'false');
    $('#e-' + key).textContent = msg;
    return msg;
  };
  Object.keys(f).forEach(key => {
    f[key].addEventListener('blur', () => { touched.add(key); validate(key); });
    f[key].addEventListener('change', () => { touched.add(key); validate(key); });
    f[key].addEventListener('input', () => { if (touched.has(key)) validate(key); });
  });
  // la schimbarea limbii, mesajele de eroare deja afișate se traduc și ele
  onLang(() => touched.forEach(validate));

  form.addEventListener('submit', e => {
    e.preventDefault();
    success.hidden = true;
    Object.keys(f).forEach(k => touched.add(k));
    const errors = Object.keys(f).map(k => [k, validate(k)]).filter(([, m]) => m);
    if (errors.length) {
      summaryList.replaceChildren(...errors.map(([key, msg]) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = '#' + f[key].id;
        a.textContent = $('label[for="' + f[key].id + '"]').textContent + ': ' + msg;
        a.addEventListener('click', ev => { ev.preventDefault(); f[key].focus(); });
        li.append(a);
        return li;
      }));
      summary.hidden = false;
      summary.focus();
      return;
    }
    summary.hidden = true;
    $('[data-success-text]').textContent = fill(ui('ok'), {
      people: f.people.selectedOptions[0].textContent,
      day: dayOf(f.date.value).toLocaleDateString(ui('locale'), { weekday: 'long', day: 'numeric', month: 'long' }),
      time: f.time.value
    });
    success.hidden = false;
    success.focus();
    form.reset();
    touched.clear();
    Object.values(f).forEach(el => el.removeAttribute('aria-invalid'));
    buildTimes();
    f.people.value = '2';
  });

  /* ================= butonul fix de pe telefon și apariția la scroll ================= */
  const sticky = $('[data-sticky-cta]');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => sticky.classList.toggle('is-hidden', en.isIntersecting), { threshold: 0.1 })
      .observe($('#reserve'));
    if (!reduceMotion) {
      const io = new IntersectionObserver((entries, obs) => entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-visible');
        obs.unobserve(en.target);
      }), { rootMargin: '0px 0px -8% 0px' });
      // întâi citim pozițiile, apoi schimbăm clasele (fără recalculări de layout repetate)
      const below = $$('.section-head, .story-grid > *, .tile, .tabs, .map, .form')
        .filter(el => el.getBoundingClientRect().top >= innerHeight);
      below.forEach(el => { el.classList.add('reveal'); io.observe(el); });
    }
  }

  /* ================= harta, doar la cerere ================= */
  $('[data-map-btn]').addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.title = ui('mapTitle');
    frame.referrerPolicy = 'no-referrer';
    frame.src = 'https://www.openstreetmap.org/export/embed.html?bbox=21.2170%2C45.7500%2C21.2370%2C45.7600&layer=mapnik&marker=45.7550%2C21.2270';
    $('[data-map]').replaceChildren(frame);
    frame.focus();
  });

  applyLang(lang, false);
})();
