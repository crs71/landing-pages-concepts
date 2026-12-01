// Molarbay Dental — pachetul Premium. Folosește efectele comune din ../shared/fx.js (FX)
// și GSAP (încărcat după ecranul de încărcare). Totul funcționează și fără animații.
(() => {
  const { $, $$, reduce } = FX;

  FX.loader();
  FX.progress();
  FX.cursor();
  FX.magnetic();
  FX.tilt();
  FX.counters();
  FX.modals();
  FX.exitIntent('offer', 'mb-offer');
  FX.playInView('.p-hero, .p-marquee, .p-final');

  /* ---------- meniul și headerul (ca la Basic) ---------- */
  const menuBtn = $('[data-menu-btn]');
  const nav = $('[data-nav]');
  const setMenu = open => { nav.classList.toggle('is-open', open); menuBtn.setAttribute('aria-expanded', String(open)); };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e => { if (e.target.closest('a, button')) setMenu(false); });
  document.addEventListener('click', e => { if (!e.target.closest('[data-header]')) setMenu(false); });
  const header = $('[data-header]');
  const toTop = $('[data-to-top]');
  const ring = $('[data-top-ring]');
  let ticking = false;
  const onScroll = () => {
    header.classList.toggle('is-scrolled', scrollY > 8);
    const max = document.documentElement.scrollHeight - innerHeight;
    toTop.classList.toggle('is-visible', scrollY > innerHeight * 0.8);
    ring.style.strokeDashoffset = String(100 - (max > 0 ? (scrollY / max) * 100 : 0));
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  requestAnimationFrame(onScroll);

  /* ---------- cuvântul care se schimbă în titlu ---------- */
  // toate cuvintele stau suprapuse în aceeași celulă (vezi .rotator în CSS): lățimea e a celui mai lung,
  // deci titlul nu se mai mută când se schimbă cuvântul (fără „layout shift”)
  const rotWords = $$('[data-rotator] span');
  let wi = 0;
  if (!reduce) setInterval(() => {
    if (document.hidden) return;
    rotWords[wi].classList.remove('is-on');
    wi = (wi + 1) % rotWords.length;
    rotWords[wi].classList.add('is-on');
  }, 2800);

  /* ---------- glisorul înainte / după ---------- */
  const compare = $('[data-compare]');
  const range = $('[data-range]');
  const setPos = v => compare.style.setProperty('--pos', v + '%');
  range.addEventListener('input', () => setPos(range.value));
  setPos(range.value);
  // o mică „demonstrație” când glisorul intră prima dată în ecran
  if (!reduce && 'IntersectionObserver' in window) {
    new IntersectionObserver(([en], obs) => {
      if (!en.isIntersecting) return;
      obs.disconnect();
      const t0 = performance.now();
      (function wave(now) {
        const k = Math.min(1, (now - t0) / 1800);
        const v = 50 + Math.sin(k * Math.PI * 2) * 30 * (1 - k);
        range.value = v; setPos(v);
        if (k < 1) requestAnimationFrame(wave);
      })(t0);
    }, { threshold: 0.6 }).observe(compare);
  }

  /* ---------- calculatorul de cost ---------- */
  const boxes = $$('[data-calc] input');
  const totalEl = $('[data-total]');
  const listEl = $('[data-calc-list]');
  const monthly = $('[data-monthly]');
  const eur = n => '€' + Math.round(n).toLocaleString('en-GB');
  let shown = 30;
  function updateCalc() {
    const picked = boxes.filter(b => b.checked);
    const total = picked.reduce((s, b) => s + Number(b.value), 0);
    listEl.replaceChildren(...picked.map(b => {
      const li = document.createElement('li');
      li.innerHTML = `<span>${b.dataset.name}</span><span>${eur(b.value)}</span>`;
      return li;
    }));
    monthly.textContent = total > 500
      ? `Or 6 × ${eur(total / 6)} a month, at no extra cost.`
      : 'Too much at once? Split anything over €500 into 6 payments.';
    const from = shown;
    shown = total;
    if (reduce) { totalEl.textContent = eur(total); return; }
    const t0 = performance.now();
    (function step(now) {
      const k = Math.min(1, (now - t0) / 500), e = 1 - Math.pow(1 - k, 3);
      totalEl.textContent = eur(from + (total - from) * e);
      if (k < 1) requestAnimationFrame(step);
    })(t0);
  }
  boxes.forEach(b => b.addEventListener('change', updateCalc));
  updateCalc();
  let calcTip = false;
  if ('IntersectionObserver' in window) new IntersectionObserver(([en], obs) => {
    if (!en.isIntersecting || calcTip) return;
    calcTip = true; obs.disconnect();
    FX.toast('<strong>Tip</strong>Tick the treatments you think you need: the estimate updates as you go.', { icon: '€' });
  }, { threshold: 0.4 }).observe($('#calculator'));

  /* ---------- cărțile echipei ---------- */
  $$('[data-flip]').forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'))));

  /* ---------- caruselul ---------- */
  const car = $('[data-carousel]');
  const track = $('[data-track]');
  const slides = $$('.slide', track);
  const dotsBox = $('[data-dots]');
  const pauseBtn = $('[data-pause]');
  let ci = 0, timer = null, paused = reduce;
  const dots = slides.map((_, i) => {
    const d = document.createElement('button');
    d.type = 'button'; d.setAttribute('aria-label', `Show testimonial ${i + 1}`);
    d.addEventListener('click', () => go(i));
    dotsBox.append(d);
    return d;
  });
  function go(i) {
    ci = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${ci * 100}%)`;
    slides.forEach((s, k) => s.setAttribute('aria-hidden', String(k !== ci)));
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === ci)));
  }
  const play = () => { clearInterval(timer); if (!paused) timer = setInterval(() => go(ci + 1), 5000); };
  $('[data-prev]').addEventListener('click', () => { go(ci - 1); play(); });
  $('[data-next]').addEventListener('click', () => { go(ci + 1); play(); });
  pauseBtn.addEventListener('click', () => {
    paused = !paused;
    pauseBtn.textContent = paused ? '▶' : '❚❚';
    pauseBtn.setAttribute('aria-label', paused ? 'Play the carousel' : 'Pause the carousel');
    play();
  });
  if (reduce) { pauseBtn.textContent = '▶'; pauseBtn.setAttribute('aria-label', 'Play the carousel'); }
  car.addEventListener('mouseenter', () => clearInterval(timer));
  car.addEventListener('mouseleave', play);
  car.addEventListener('focusin', () => clearInterval(timer));
  // pe telefon: glisare cu degetul
  let sx = null;
  track.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 40) { go(ci + (dx < 0 ? 1 : -1)); play(); }
    sx = null;
  });
  go(0); play();

  /* ---------- asistentul de programare ---------- */
  const wiz = $('[data-wizard]');
  const stepsEl = $$('[data-wz]', wiz);
  const bar = $('[data-wizard-bar]');
  const stepLabel = $('[data-step-label]');
  const back = $('[data-wz-back]');
  const next = $('[data-wz-next]');
  const navBox = $('[data-wz-nav]');
  const SERVICE = { cleaning: 'Cleaning & check-up', whitening: 'Teeth whitening', filling: 'Filling', implant: 'Implant consultation', kids: "Children's check-up", emergency: 'Emergency visit' };
  let step = 1, day = null, slot = null;
  // câmpurile se iau din elements: „form.name” ar putea fi confundat cu numele formularului
  const fName = wiz.elements.namedItem('name'), fEmail = wiz.elements.namedItem('email');

  // următoarele 10 zile deschise (fără duminică), ca „cipuri” de ales
  const daysBox = $('[data-days]');
  const slotsBox = $('[data-slots]');
  const openDays = [];
  for (let d = new Date(), n = 0; openDays.length < 10 && n < 20; n++) {
    d = new Date(Date.now() + (n + 1) * 864e5);
    if (d.getDay() !== 0) openDays.push(d);
  }
  const chip = (label, sub, value, group) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false');
    b.dataset.value = value; b.dataset.group = group;
    b.innerHTML = sub ? `<span>${label}</span><small>${sub}</small>` : label;
    return b;
  };
  daysBox.append(...openDays.map(d => chip(d.toLocaleDateString('en-GB', { weekday: 'short' }), d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), d.toISOString(), 'day')));
  function buildSlots() {
    const sat = day && new Date(day).getDay() === 6;
    const times = sat ? ['9:00', '9:45', '10:30', '11:15', '12:00', '12:45'] : ['8:30', '9:15', '10:00', '10:45', '11:30', '14:00', '15:30', '16:15', '17:00', '17:45'];
    slotsBox.replaceChildren(...times.map(t => chip(t, '', t, 'slot')));
    slot = null;
  }
  buildSlots();
  // un grup de tip radio: săgețile mută selecția, ca la butoanele radio
  function radioGroup(box, onPick) {
    box.addEventListener('click', e => {
      const b = e.target.closest('.chip'); if (!b) return;
      $$('.chip', box).forEach(c => { c.setAttribute('aria-checked', String(c === b)); c.tabIndex = c === b ? 0 : -1; });
      onPick(b.dataset.value);
    });
    box.addEventListener('keydown', e => {
      if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
      e.preventDefault();
      const all = $$('.chip', box), i = all.indexOf(document.activeElement);
      const n = all[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length];
      n.focus(); n.click();
    });
  }
  radioGroup(daysBox, v => { day = v; buildSlots(); $('[data-wz-error="2"]').textContent = ''; });
  radioGroup(slotsBox, v => { slot = v; $('[data-wz-error="2"]').textContent = ''; });

  function show(n) {
    step = n;
    stepsEl.forEach(s => { s.hidden = s.dataset.wz !== String(n); });
    const done = n === 'done';
    navBox.hidden = done;
    back.hidden = n === 1 || done;
    next.textContent = n === 3 ? 'Confirm booking' : 'Continue';
    bar.style.width = done ? '100%' : (n / 3) * 100 + '%';
    stepLabel.textContent = done ? 'Done' : `Step ${n} of 3`;
    const first = done ? $('[data-wz="done"]') : $(`[data-wz="${n}"]`).querySelector('input, .chip');
    if (first) setTimeout(() => first.focus(), 30);
    if (n === 3) {
      const svc = wiz.service.value;
      $('[data-summary]').innerHTML = `<strong>${SERVICE[svc]}</strong><br>${new Date(day).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} at ${slot}`;
    }
  }
  function validate() {
    const err = $(`[data-wz-error="${step}"]`);
    let msg = '';
    if (step === 1 && !wiz.service.value) msg = 'Choose the service you need.';
    if (step === 2) msg = !day ? 'Choose a day.' : !slot ? 'Choose a time.' : '';
    if (step === 3) {
      const name = fName.value.trim(), email = fEmail.value.trim();
      msg = name.length < 2 ? 'Enter your full name.' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? 'Enter an email like name@example.com.' : '';
      fName.setAttribute('aria-invalid', String(name.length < 2));
      fEmail.setAttribute('aria-invalid', String(!!msg && name.length >= 2));
    }
    err.textContent = msg;
    return !msg;
  }
  wiz.addEventListener('submit', e => {
    e.preventDefault();
    if (!validate()) return;
    if (step < 3) { show(step + 1); return; }
    $('[data-done-text]').textContent = `${SERVICE[wiz.service.value]}, ${new Date(day).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} at ${slot}. A real clinic would now email you a confirmation. Nothing was sent or stored.`;
    show('done');
    const r = $('.done-badge').getBoundingClientRect();
    FX.confetti(r.left + r.width / 2, r.top + r.height / 2);
  });
  wiz.addEventListener('change', e => { if (e.target.name === 'service') { $('[data-wz-error="1"]').textContent = ''; } });
  back.addEventListener('click', () => show(step - 1));
  // la redeschidere, după o programare reușită, începem de la capăt
  $('#booking').addEventListener('fx:open', () => {
    if (step === 'done') { wiz.reset(); day = slot = null; $$('.chip', daysBox).forEach(c => c.setAttribute('aria-checked', 'false')); buildSlots(); show(1); }
    // focusul merge pe prima alegere din pasul curent, nu pe butonul de închidere
    setTimeout(() => { const t = $('[data-wz="' + step + '"]').querySelector('input, .chip'); if (t) t.focus(); }, 20);
  });
  $('#booking').addEventListener('fx:close', () => {
    if (step === 'done') FX.toast('<strong>Request saved (demo)</strong>See you soon at Molarbay.', { icon: '✓' });
  });
  // orice buton „Book …” deschide asistentul cu serviciul deja ales
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-book], [data-book-plan]');
    if (!b) return;
    let svc = b.dataset.book;
    if (b.hasAttribute('data-book-plan')) {
      const names = boxes.filter(x => x.checked).map(x => x.dataset.name);
      svc = names.some(n => /implant/i.test(n)) ? 'implant' : names.some(n => /whitening/i.test(n)) ? 'whitening' : names.some(n => /filling|canal/i.test(n)) ? 'filling' : 'cleaning';
    }
    wiz.reset(); day = slot = null; $$('.chip', daysBox).forEach(c => c.setAttribute('aria-checked', 'false')); buildSlots();
    const radio = wiz.querySelector(`input[name="service"][value="${svc}"]`);
    if (radio) radio.checked = true;
    FX.open('booking');
    show(radio ? 2 : 1);
  });

  /* ---------- chatul cu întrebări rapide ---------- */
  const log = $('[data-chat-log]');
  const ANSWERS = {
    price: 'A professional cleaning starts at €45, and the consultation & check-up at €30. You get the exact price before we start.',
    saturday: 'Yes! Saturdays 9:00–14:00, weekdays 8:30–19:00. Sundays we rest.',
    pain: 'Most treatments use local anaesthetic, and you can raise a hand to pause any time. Many patients say it was easier than they expected.',
    kids: "Yes — Dr. Mei Laurent sees children, and check-ups under 12 are free. She'll introduce your child to Molar the puppet."
  };
  $('[data-chat-chips]').addEventListener('click', e => {
    const b = e.target.closest('[data-q]'); if (!b) return;
    const me = document.createElement('p'); me.className = 'msg me'; me.textContent = b.textContent;
    const bot = document.createElement('p'); bot.className = 'msg bot'; bot.innerHTML = '<span class="typing" aria-label="typing"><i></i><i></i><i></i></span>';
    log.append(me, bot); log.scrollTop = log.scrollHeight;
    setTimeout(() => {
      bot.textContent = ANSWERS[b.dataset.q];
      if (b.dataset.q === 'price') {
        const a = document.createElement('button'); a.type = 'button'; a.className = 'btn btn-cta btn-sm'; a.textContent = 'Book a cleaning'; a.dataset.book = 'cleaning';
        const wrap = document.createElement('p'); wrap.className = 'msg bot'; wrap.append(a); log.append(wrap);
      }
      log.scrollTop = log.scrollHeight;
    }, reduce ? 0 : 900);
  });

  /* ---------- animațiile GSAP ---------- */
  // intrarea din hero e în CSS (clasele fx-in / fx-rise3d); GSAP vine abia când vizitatorul începe să deruleze,
  // pentru secțiunile de sub ecran
  FX.onIntent(() => {
    FX.gsap(['ScrollTrigger', 'SplitText']).then(gsap => {
      const ST = window.ScrollTrigger;

      // paralaxă: bulele din hero urcă mai repede decât pagina
      gsap.to('.hero-bubbles', { yPercent: -30, ease: 'none', scrollTrigger: { trigger: '.p-hero', start: 'top top', end: 'bottom top', scrub: true } });

      // titlurile secțiunilor apar cuvânt cu cuvânt; fiecare titlu se împarte abia când se apropie de ecran,
      // nu toate la încărcare (altfel pagina ar construi sute de elemente de la început)
      FX.lazySplit(gsap, ST, '[data-split]');
      $$('[data-reveal] > :not(h2)').forEach(el => {
        gsap.from(el, { y: 24, opacity: 0, duration: 0.6, ease: 'power2.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
      });

      // cardurile și pașii, în grupuri
      const batchIn = sel => {
        const els = $$(sel).filter(el => el.getBoundingClientRect().top > innerHeight);
        gsap.set(els, { y: 40, opacity: 0, rotate: 1.5 });
        ST.batch(els, { start: 'top 92%', once: true, onEnter: b => gsap.to(b, { y: 0, opacity: 1, rotate: 0, stagger: 0.1, duration: 0.7, ease: 'power3.out', clearProps: 'transform' }) });
      };
      batchIn('.p-cards .card');
      batchIn('.p-team li');
      batchIn('.calc-item');
      batchIn('[data-step]');
      gsap.fromTo('[data-timeline-fill]', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '[data-timeline]', start: 'top 75%', end: 'bottom 60%', scrub: 0.5 } });
      gsap.from('.stat', { y: 30, opacity: 0, stagger: 0.1, duration: 0.6, scrollTrigger: { trigger: '.stats', start: 'top 90%' } });
    }).catch(() => { /* fără GSAP: pagina rămâne completă, doar fără animații */ });
  });
})();
