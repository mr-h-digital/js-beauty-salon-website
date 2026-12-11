// Page behaviour: reveals, booking form, balloon promo, special-card tilt,
// and the 3D hair scene (loaded on demand from js/hair-scene.js).
(function () {
  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const booking = window.JSBooking;
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ── Reveals ── */
  const reveals = [...document.querySelectorAll('.reveal')];
  if (reduced.matches || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('visible'));
  } else {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('visible');
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    reveals.forEach((el) => io.observe(el));
  }

  /* ── Booking form: services come from the price lists, so prices live in one place ── */
  const form = document.getElementById('book-form');
  if (form && booking) {
    const select = form.elements.service;
    document.querySelectorAll('[data-service-group]').forEach((group) => {
      const optgroup = document.createElement('optgroup');
      optgroup.label = group.dataset.serviceGroup;
      group.querySelectorAll('[data-service]').forEach((item) => {
        const price = item.querySelector('b');
        const option = new Option(`${item.dataset.service}${price ? ` (${price.textContent})` : ''}`, item.dataset.service);
        optgroup.append(option);
      });
      select.append(optgroup);
    });
    const specials = document.createElement('optgroup');
    specials.label = 'Specials';
    document.querySelectorAll('.special-card[data-service]').forEach((card) => specials.append(new Option(card.dataset.service, card.dataset.service)));
    if (specials.children.length) select.append(specials);
    const other = new Option('Something else / not sure', 'Not sure yet');
    select.append(other);

    const status = document.getElementById('form-status');
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = form.elements.name.value;
      if (!name.trim()) {
        status.textContent = 'Please add your name so Jodine knows who is booking.';
        form.elements.name.focus();
        return;
      }
      const url = booking.whatsappUrl({
        name, service: select.value, when: form.elements.when.value, friend: form.elements.friend.checked,
      });
      status.textContent = 'Opening WhatsApp with your message. Just press send.';
      const opened = window.open(url, '_blank', 'noopener');
      if (!opened) window.location.href = url;
    });
  }

  /* ── Balloon promo ── */
  const promoStatus = document.getElementById('promo-status');
  const gifts = ['Ooh, a surprise!', 'Something lovely inside…', 'Bring a friend to find out!', 'Gifts are waiting at month end', 'Pop! See you at the salon ♥'];
  document.querySelectorAll('.balloon').forEach((balloon, index) => {
    balloon.addEventListener('click', () => {
      balloon.classList.add('popped');
      if (promoStatus) promoStatus.textContent = gifts[index % gifts.length];
      if (reduced.matches) return;
      const box = balloon.parentElement.getBoundingClientRect();
      const b = balloon.getBoundingClientRect();
      for (let i = 0; i < 18; i += 1) {
        const bit = document.createElement('span');
        bit.className = 'confetti';
        bit.style.left = `${b.left - box.left + b.width / 2}px`;
        bit.style.top = `${b.top - box.top + b.height / 2}px`;
        bit.style.background = ['#b8325f', '#e6c27a', '#ec9bb3', '#b9862e'][i % 4];
        bit.style.setProperty('--tx', `${(Math.random() - 0.5) * 220}px`);
        bit.style.setProperty('--ty', `${(Math.random() - 0.7) * 200}px`);
        balloon.parentElement.append(bit);
        setTimeout(() => bit.remove(), 1000);
      }
    });
  });

  /* ── Special cards tilt toward the cursor ── */
  if (finePointer.matches && !reduced.matches) {
    document.querySelectorAll('.tilt').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        card.style.transform = `rotateX(${(0.5 - y) * 12}deg) rotateY(${(x - 0.5) * 14}deg)`;
        card.style.setProperty('--gx', `${x * 100}%`);
        card.style.setProperty('--gy', `${y * 100}%`);
        card.classList.add('is-tilting');
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; card.classList.remove('is-tilting'); });
    });
  }

  /* ── Phone dock: highlight the section you're in ── */
  const dockLinks = [...document.querySelectorAll('.dock a[data-dock]')];
  if (dockLinks.length && 'IntersectionObserver' in window) {
    const watch = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        dockLinks.forEach((a) => a.classList.toggle('active', a.dataset.dock === e.target.id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    // Watch every section, so the highlight clears in ones the dock doesn't link to.
    document.querySelectorAll('section[id]').forEach((sec) => watch.observe(sec));
  }

  /* ── Gallery: the photos start stacked like a fanned deck and spread out as
        the section scrolls into view (--g goes 0 → 1). Tap to enlarge. ── */
  const stage = document.querySelector('.gallery-stage');
  if (stage && !reduced.matches) {
    let gFrame = 0;
    const setG = () => {
      gFrame = 0;
      const r = stage.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the stage's top enters the bottom of the screen, 1 once it's ~25% from the top.
      const g = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75)));
      stage.style.setProperty('--g', g.toFixed(3));
    };
    setG();
    window.addEventListener('scroll', () => { if (!gFrame) gFrame = requestAnimationFrame(setG); }, { passive: true });
    window.addEventListener('resize', setG);
  }
  const lightbox = document.getElementById('lightbox');
  if (lightbox && typeof lightbox.showModal === 'function') {
    const big = lightbox.querySelector('img');
    document.querySelectorAll('.shot button[data-full]').forEach((btn) => {
      btn.addEventListener('click', () => {
        big.src = btn.dataset.full;
        big.alt = btn.querySelector('img').alt;
        lightbox.showModal();
      });
    });
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.closest('.lightbox-close')) lightbox.close();
    });
  }

  /* ── 3D hair ── */
  const canvas = document.getElementById('hair-canvas');
  const toggle = document.getElementById('motion-toggle');
  const saveData = navigator.connection && navigator.connection.saveData;
  const webgl = !!(window.WebGLRenderingContext || window.WebGL2RenderingContext);
  if (!canvas || !webgl || saveData) { root.classList.add('no-3d'); return; }

  const prices = document.getElementById('prices');
  let scene = null;
  let paused = reduced.matches;

  // Scroll story: hair is wavy in the hero and straightened ("flat iron") by the
  // time the price list is centred; it stays sleek and drifts aside after that.
  function progress() {
    const vh = window.innerHeight;
    const toPrices = prices ? prices.getBoundingClientRect().top + prices.offsetHeight * 0.3 - vh * 0.5 : vh;
    const heroSpan = Math.max(1, (prices ? prices.offsetTop : vh) - vh * 0.2);
    const straighten = Math.min(1, Math.max(0, 1 - toPrices / heroSpan));
    const page = window.scrollY / Math.max(1, document.documentElement.scrollHeight - vh);
    return { straighten, page };
  }

  let frame = 0;
  function onScroll() {
    if (!scene || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const p = progress();
      scene.setScroll(p.straighten, p.page);
      // Fade the hair back once we're past the prices so cards stay easy to read.
      canvas.style.setProperty('--hair-opacity', String(1 - Math.min(0.55, Math.max(0, p.page - 0.35) * 1.2)));
    });
  }

  import('./hair-scene.js').then(({ createHairScene }) => {
    scene = createHairScene(canvas);
    const p = progress();
    scene.setScroll(p.straighten, p.page);
    canvas.classList.add('ready');
    if (paused) scene.renderStill(); else scene.start();
    toggle.hidden = false;
    toggle.textContent = paused ? 'Play animation' : 'Pause animation';
    onScroll();
  }).catch((error) => {
    root.classList.add('no-3d');
    console.warn('3D hair could not load; the page works without it.', error);
  });

  toggle.addEventListener('click', () => {
    if (!scene) return;
    paused = !paused;
    if (paused) scene.stop(); else scene.start();
    toggle.textContent = paused ? 'Play animation' : 'Pause animation';
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { if (scene) { scene.resize(); if (paused) scene.renderStill(); } });
  document.addEventListener('visibilitychange', () => {
    if (!scene || paused) return;
    if (document.hidden) scene.stop(); else scene.start();
  });
  window.addEventListener('pointermove', (e) => {
    if (scene && finePointer.matches) scene.setPointer(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5);
  }, { passive: true });
})();
