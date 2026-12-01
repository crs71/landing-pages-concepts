// Molarbay Dental — tot comportamentul paginii. Fără biblioteci.
// Pagina funcționează și fără JavaScript (meniul, FAQ-ul, linkurile); scriptul doar adaugă confort.
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* ---------- meniul de pe telefon ---------- */
  const menuBtn = $('[data-menu-btn]');
  const nav = $('[data-nav]');
  const setMenu = open => {
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); }
  });
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-header]')) setMenu(false);
  });

  /* ---------- umbra headerului după primul scroll ---------- */
  const header = $('[data-header]');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 8);
  // prima citire după primul cadru: citit imediat, scrollY ar forța layoutul înainte de afișare
  requestAnimationFrame(onScroll);
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------- butonul fix de pe telefon: dispare cât timp formularul e pe ecran ---------- */
  const sticky = $('[data-sticky-cta]');
  const book = $('#book');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => sticky.classList.toggle('is-hidden', entry.isIntersecting), { threshold: 0.1 })
      .observe(book);
  }

  /* ---------- apariția secțiunilor la scroll (doar ce e sub ecranul inițial) ---------- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    // întâi citim toate pozițiile, apoi schimbăm clasele: altfel browserul recalculează layoutul la fiecare element
    const below = $$('.section-head, .card, .steps li, .person, .quote, .table-wrap, .faq, .map')
      .filter(el => el.getBoundingClientRect().top >= innerHeight);
    below.forEach(el => { el.classList.add('reveal'); io.observe(el); });
  }

  /* ---------- formularul de programare ---------- */
  const form = $('[data-form]');
  const fields = {
    service: $('#f-service'),
    date: $('#f-date'),
    time: $('#f-time'),
    name: $('#f-name'),
    email: $('#f-email')
  };
  const labels = { service: 'Service', date: 'Preferred day', time: 'Preferred time', name: 'Full name', email: 'Email' };
  const summary = $('[data-error-summary]');
  const summaryList = $('[data-error-list]');
  const success = $('[data-success]');

  // ziua de azi în format yyyy-mm-dd (ora locală), ca minim pentru calendar
  const today = new Date();
  const iso = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  fields.date.min = iso(today);

  // cardurile de servicii aleg direct serviciul din formular
  $$('[data-service]').forEach(link => link.addEventListener('click', () => {
    fields.service.value = link.dataset.service;
    validate('service');
  }));

  const rules = {
    service: v => v ? '' : 'Choose the service you need.',
    date: v => {
      if (!v) return 'Choose a day for your visit.';
      const day = new Date(v + 'T12:00:00');
      if (v < fields.date.min) return 'Choose today or a later day.';
      if (day.getDay() === 0) return 'We are closed on Sundays. Choose Monday to Saturday.';
      return '';
    },
    time: v => {
      if (!v) return 'Choose a time of day.';
      const d = fields.date.value && new Date(fields.date.value + 'T12:00:00');
      if (d && d.getDay() === 6 && v === 'evening') return 'On Saturdays we close at 14:00. Choose morning or midday.';
      return '';
    },
    name: v => v.trim().length >= 2 ? '' : 'Enter your full name.',
    email: v => {
      if (!v.trim()) return 'Enter your email so we can confirm the time.';
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter an email like name@example.com.';
    }
  };

  const touched = new Set();
  function validate(key) {
    const msg = rules[key](fields[key].value);
    fields[key].setAttribute('aria-invalid', msg ? 'true' : 'false');
    $('#e-' + key).textContent = msg;
    return msg;
  }

  // validăm câmpul după ce omul a terminat cu el, nu la fiecare tastă
  Object.keys(fields).forEach(key => {
    fields[key].addEventListener('blur', () => { touched.add(key); validate(key); });
    fields[key].addEventListener('input', () => { if (touched.has(key)) validate(key); });
    fields[key].addEventListener('change', () => { touched.add(key); validate(key); });
  });
  // schimbarea zilei poate face ora aleasă invalidă (sâmbăta)
  fields.date.addEventListener('change', () => { if (fields.time.value) validate('time'); });

  form.addEventListener('submit', e => {
    e.preventDefault();
    success.hidden = true;
    const errors = Object.keys(fields).map(key => [key, validate(key)]).filter(([, msg]) => msg);
    Object.keys(fields).forEach(k => touched.add(k));

    if (errors.length) {
      summaryList.replaceChildren(...errors.map(([key, msg]) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = '#' + fields[key].id;
        a.textContent = labels[key] + ': ' + msg;
        a.addEventListener('click', ev => { ev.preventDefault(); fields[key].focus(); });
        li.append(a);
        return li;
      }));
      summary.hidden = false;
      summary.focus();
      return;
    }

    // Demo: nu trimitem nimic. Doar confirmăm ce s-ar fi întâmplat.
    summary.hidden = true;
    const service = fields.service.selectedOptions[0].textContent;
    const day = new Date(fields.date.value + 'T12:00:00')
      .toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
    $('[data-success-text]').textContent =
      `${service}, ${day}, ${fields.time.selectedOptions[0].textContent.toLowerCase()}. ` +
      'On a real site, the clinic would now email you to confirm the exact time. In this concept, nothing was sent or stored.';
    success.hidden = false;
    success.focus();
    form.reset();
    touched.clear();
    Object.keys(fields).forEach(k => fields[k].removeAttribute('aria-invalid'));
  });

  /* ---------- harta: se încarcă doar la cerere ---------- */
  const mapBtn = $('[data-map-btn]');
  mapBtn.addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.title = 'Map of the sample clinic location in Lisbon (OpenStreetMap)';
    frame.loading = 'lazy';
    frame.referrerPolicy = 'no-referrer';
    frame.src = 'https://www.openstreetmap.org/export/embed.html?bbox=-9.1500%2C38.7080%2C-9.1320%2C38.7180&layer=mapnik&marker=38.7130%2C-9.1410';
    const box = $('[data-map]');
    box.replaceChildren(frame);
    frame.focus();
  });
})();
