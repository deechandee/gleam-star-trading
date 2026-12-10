(function () {
  const EMAIL = 'hello@gleamstartrading.com';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  /* Year */
  $('#year').textContent = new Date().getFullYear();

  /* Header shadow */
  const header = $('#header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Mobile menu */
  const burger = $('#burger');
  const nav = $('#nav');
  const closeMenu = () => { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('a, button', nav).forEach(el => el.addEventListener('click', closeMenu));

  /* Active nav link */
  const links = $$('.nav a[href^="#"]');
  const sections = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const navObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => navObs.observe(s));

  /* Reveal on scroll */
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); revObs.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach((el, i) => {
    el.style.transitionDelay = (i % 4) * 70 + 'ms';
    revObs.observe(el);
  });

  /* Product filters */
  const filters = $$('.filter');
  const products = $$('.product');
  function applyFilter(cat) {
    filters.forEach(f => {
      const on = f.dataset.filter === cat;
      f.classList.toggle('is-active', on);
      f.setAttribute('aria-selected', String(on));
    });
    products.forEach(p => {
      const show = cat === 'all' || p.dataset.cat === cat || p.dataset.cat === 'all';
      p.classList.toggle('is-hidden', !show);
      if (show) p.classList.add('is-in');
    });
  }
  filters.forEach(f => f.addEventListener('click', () => applyFilter(f.dataset.filter)));
  $$('[data-filter-link]').forEach(a => a.addEventListener('click', () => applyFilter(a.dataset.filterLink)));

  /* Product page image gallery */
  const ppMain = $('#ppMain');
  $$('.pp-thumb').forEach(t => t.addEventListener('click', () => {
    if (!ppMain) return;
    ppMain.src = t.dataset.src;
    ppMain.alt = t.dataset.alt;
    $$('.pp-thumb').forEach(o => o.classList.toggle('is-active', o === t));
  }));

  /* Modals */
  let lastFocus = null;
  function openModal(m) {
    lastFocus = document.activeElement;
    m.classList.add('is-open');
    m.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => { const f = $('input:not([type=hidden]), button', m); f && f.focus(); }, 60);
  }
  function closeModal(m) {
    m.classList.remove('is-open');
    m.setAttribute('aria-hidden', 'true');
    if (!$('.modal.is-open')) document.body.style.overflow = '';
    lastFocus && lastFocus.focus();
  }
  $$('.modal').forEach(m => $$('[data-close]', m).forEach(b => b.addEventListener('click', () => closeModal(m))));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') $$('.modal.is-open').forEach(closeModal);
  });

  /* Inquire Now */
  const inqModal = $('#inquiryModal');
  const inqForm = $('#inquiryForm');
  function openInquiry(product) {
    $('#inqProduct').textContent = product;
    inqForm.elements.product.value = product;
    $$('.modal.is-open').forEach(m => { if (m !== inqModal) closeModal(m); });
    openModal(inqModal);
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-inquire]');
    if (btn) { e.preventDefault(); openInquiry(btn.dataset.inquire); }
  });

  /* Details popup */
  const DETAILS = {
    evac: {
      title: 'Evacuation Chair', tag: 'Safety & Emergency', page: 'evacuation-chair-dubai',
      intro: [
        'Ensure safer and more efficient emergency evacuation with our professional Evacuation Chairs, designed to assist in moving individuals with limited mobility during emergency situations.',
        'They provide a practical solution for transporting individuals down staircases when lifts and elevators cannot be used, such as during fire alarms, power failures and other building emergencies.'
      ],
      features: [
        ['Staircase Evacuation', 'Controlled movement of individuals down staircases.'],
        ['Compact & Foldable Design', 'Space-saving storage near emergency exits.'],
        ['Safety Restraint Belts', 'Helps secure the occupant during evacuation.'],
        ['Controlled Descent System', 'Selected models feature tracks or braking mechanisms.'],
        ['Lightweight Construction', 'Easy handling by trained personnel.'],
        ['Quick Deployment', 'Designed for access when emergencies arise.']
      ],
      apps: ['Hospitals & medical centres', 'Hotels & hospitality buildings', 'Commercial office towers', 'Shopping malls & retail centres', 'Schools & universities', 'Airports & transport facilities', 'Government buildings', 'Residential towers'],
      note: 'Features, weight capacity and operating mechanisms vary depending on the selected model.'
    },
    lifeguard: {
      title: 'Lifeguard Chair', tag: 'Pool & Leisure', page: 'lifeguard-chair-dubai',
      intro: [
        'Ensure better poolside supervision with our professional Lifeguard Chairs, designed for swimming pools, hotels, resorts, water parks and commercial aquatic facilities.',
        'An elevated viewing position gives lifeguards improved visibility across swimming areas, helping staff monitor swimmers and maintain effective pool safety supervision.'
      ],
      features: [
        ['Heavy-Duty Construction', 'Built for regular commercial pool use.'],
        ['Elevated Seating Position', 'A better viewing angle for monitoring swimmers.'],
        ['Anti-Slip Steps', 'Supports safer climbing and access.'],
        ['Corrosion-Resistant Materials', 'Suited to moisture and pool chemicals.'],
        ['Comfortable Seating', 'Practical for extended supervision duties.'],
        ['Low Maintenance', 'Practical construction for long-term use.']
      ],
      table: {
        title: 'Hexa Lifeguard Chair Series',
        head: ['', '1 Step', '2 Steps', '3 Steps', '4 Steps'],
        rows: [
          ['Weight', '35 kg', '50 kg', '70 kg', '86 kg'],
          ['Seat height', '80 cm', '100 cm', '127 cm', '152 cm'],
          ['Dimensions', '75×80×140 cm', '80×105×155 cm', '90×140×180 cm', '105×170×210 cm'],
          ['Material', 'Recycled PP', 'Recycled PP', 'Recycled PP', 'Recycled PP']
        ]
      },
      apps: ['Hotel & resort pools', 'Public swimming pools', 'Water parks & aquatic centres', 'Community pools', 'Sports clubs & fitness centres', 'Schools & universities', 'Beach clubs', 'Swimming academies'],
      note: 'Actual material, finish and accessories depend on the selected model.'
    },
    polisher: {
      title: 'Automatic Shoe Shine Machine', tag: 'Hospitality', page: 'automatic-shoe-shine-machine-dubai',
      intro: [
        'Maintain a professional appearance with our Automatic Shoe Shine Machines, designed for convenient and efficient shoe cleaning and polishing in commercial and hospitality environments.',
        'Equipped with rotating polishing brushes and easy-to-use controls, they provide quick shoe care for employees, guests and visitors.'
      ],
      features: [
        ['Automatic Operation', 'Quick and easy shoe polishing.'],
        ['Rotating Polishing Brushes', 'Clean and polish footwear surfaces.'],
        ['Integrated Polish Dispenser', 'Automatic or manual on selected models.'],
        ['Powerful Electric Motor', 'Consistent brush rotation for everyday use.'],
        ['Compact Design', 'Fits lobbies, entrances and receptions.'],
        ['Durable Construction', 'Made for regular commercial use.']
      ],
      table: {
        title: 'HY-01 Model Specifications',
        head: ['Specification', 'Value'],
        rows: [
          ['Voltage', '220 V AC'], ['Frequency', '50–60 Hz'], ['Power', '100 W'], ['Speed', '1,200–1,400 RPM'],
          ['Dimensions (W×D×H)', '50 × 29 × 83 cm'], ['Net weight', '13.9 kg'], ['Sensor', 'Infrared, automatic shut-off'],
          ['Brushes', 'Dual brushes + integrated liquid-polish tank']
        ]
      },
      apps: ['Luxury hotels & resorts', 'Corporate offices', 'Shopping malls', 'Airports & lounges', 'Banks & financial institutions', 'Residential buildings', 'Clubs & hospitality venues', 'Conference & exhibition centres'],
      note: 'Available features, brush configurations, polish dispensers and finishes vary according to the selected model.'
    }
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const detModal = $('#detailsModal');
  $$('[data-details]').forEach(b => b.addEventListener('click', () => {
    const d = DETAILS[b.dataset.details];
    if (!d || !detModal) return;
    let html = `<div class="dm">
      <span class="product__tag">${esc(d.tag)}</span>
      <h3 id="detTitle" class="dm__title">${esc(d.title)}</h3>
      ${d.intro.map(t => `<p class="dm__intro">${esc(t)}</p>`).join('')}
      <h4 class="dm__h">Key features</h4>
      <ul class="dm__feats">${d.features.map(([t, x]) => `<li><strong>${esc(t)}</strong><span>${esc(x)}</span></li>`).join('')}</ul>`;
    if (d.table) {
      html += `<h4 class="dm__h">${esc(d.table.title)}</h4><div class="table-scroll"><table class="spec-table"><thead><tr>${d.table.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${
        d.table.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    }
    html += `<h4 class="dm__h">Applications</h4>
      <ul class="dm__apps">${d.apps.map(a => `<li>${esc(a)}</li>`).join('')}</ul>
      <p class="dm__note">${esc(d.note)}</p>
      <div class="dm__actions">
        <button class="btn btn--gold btn--lg" data-inquire="${esc(d.title)}">Inquire Now</button>
        <a class="btn btn--text" href="${d.page}">Full product page →</a>
      </div></div>`;
    $('#detailsContent').innerHTML = html;
    openModal(detModal);
    const dlg = $('.modal__dialog', detModal); if (dlg) dlg.scrollTop = 0;
  }));

  /* Forms -> mailto */
  function validate(form) {
    let ok = true;
    $$('[required]', form).forEach(el => {
      const bad = !el.value.trim() || (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim()));
      el.classList.toggle('is-invalid', bad);
      if (bad && ok) { el.focus(); ok = false; }
    });
    return ok;
  }
  function sendMail(form) {
    const v = n => (form.elements[n] && form.elements[n].value.trim()) || '';
    const opt = (label, n) => (v(n) ? `${label}: ${v(n)}` : null);
    const product = v('product') || 'General inquiry';
    const subject = `Inquiry: ${product}${v('company') ? ' — ' + v('company') : ''}`;
    const lines = [
      'Hello Gleam Star Trading LLC,', '',
      `I would like to inquire about: ${product}`, '',
      `Name: ${v('name')}`,
      opt('Company', 'company'),
      `Email: ${v('email')}`,
      opt('Phone', 'phone'),
      opt('Quantity', 'quantity'),
      '', 'Message:', v('message'), '', 'Thank you.'
    ].filter(l => l !== null);
    const body = lines.join('\n');
    const ready = $('#readyModal');
    $('#readyMailto').href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    $('#readySubject').textContent = subject;
    $('#readyBody').value = body;
    $$('.modal.is-open').forEach(m => { if (m !== ready) closeModal(m); });
    openModal(ready);
  }
  $('#readyCopy').addEventListener('click', () => {
    const text = `To: ${EMAIL}\nSubject: ${$('#readySubject').textContent}\n\n${$('#readyBody').value}`;
    const fallback = () => { $('#readyBody').select(); toast('Select the text and copy it manually.'); };
    try {
      navigator.clipboard.writeText(text).then(() => toast('Inquiry copied. Paste it into an email to ' + EMAIL), fallback);
    } catch (e) { fallback(); }
  });
  $('#readyCopyEmail').addEventListener('click', () => {
    try { navigator.clipboard.writeText(EMAIL).then(() => toast('Email address copied.'), () => {}); } catch (e) {}
  });
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('is-show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('is-show'), 4200);
  }
  [$('#contactForm'), inqForm].forEach(form => {
    if (!form) return;
    const hp = document.createElement('input');
    hp.type = 'text'; hp.name = 'website'; hp.tabIndex = -1; hp.autocomplete = 'off';
    hp.setAttribute('aria-hidden', 'true');
    hp.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
    form.appendChild(hp);
    form.addEventListener('input', e => e.target.classList.remove('is-invalid'));
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!validate(form)) { toast('Please fill in the required fields.'); return; }
      const btn = $('button[type=submit]', form);
      const label = btn.textContent;
      btn.disabled = true; btn.textContent = 'Sending…';
      const data = new FormData(form);
      data.append('page', location.href);
      let ok = false;
      try {
        const res = await fetch('send.php', { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        const json = await res.json().catch(() => ({}));
        ok = res.ok && json.ok === true;
      } catch (err) { ok = false; }
      btn.disabled = false; btn.textContent = label;
      if (ok) {
        $$('.modal.is-open').forEach(closeModal);
        form.reset();
        openModal($('#sentModal'));
      } else {
        // Fallback: let the visitor send it from their own email app
        sendMail(form);
        form.reset();
      }
    });
  });
})();
