/* Motion layer: word reveal, spotlight cards, magnetic buttons, hero tilt, scroll progress */
(function () {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Stagger reveal animations using the delays main.js assigns */
  $$('.reveal').forEach(el => { el.style.animationDelay = el.style.transitionDelay; });

  /* Hero headline: split into words that blur-fade upward */
  const h1 = $('.hero h1');
  if (h1 && !reduce) {
    let i = 0;
    const wrap = (text, extra) => {
      const frag = document.createDocumentFragment();
      text.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
        const w = document.createElement('span');
        w.className = 'w' + (extra ? ' ' + extra : '');
        w.style.setProperty('--i', i++);
        w.textContent = part;
        frag.appendChild(w);
      });
      return frag;
    };
    Array.from(h1.childNodes).forEach(node => {
      if (node.nodeType === 3) h1.replaceChild(wrap(node.textContent), node);
      else if (node.classList && node.classList.contains('gold-text')) h1.replaceChild(wrap(node.textContent, 'gold-text'), node);
    });
    h1.classList.add('is-split');
    document.documentElement.style.setProperty('--hero-words', i);
  }

  /* Scroll progress bar */
  const bar = $('#scrollProgress');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  /* Process line draws in when visible */
  const steps = $('.steps');
  if (steps) {
    new IntersectionObserver((entries, obs) => {
      entries.forEach(e => { if (e.isIntersecting) { steps.classList.add('is-drawn'); obs.disconnect(); } });
    }, { threshold: 0.3 }).observe(steps);
  }

  if (reduce || !finePointer) return;

  /* Spotlight: glow follows the cursor across cards */
  $$('.cat:not(.cat--feature), .product:not(.product--more), .why__list li, .strip__item, .step, .pillar').forEach(card => {
    card.classList.add('spot');
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  /* Magnetic buttons */
  $$('.hero .btn, .cta-band .btn, .why__intro .btn, .nav__cta').forEach(btn => {
    btn.classList.add('magnetic');
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.25;
      const y = (e.clientY - r.top - r.height / 2) * 0.35;
      btn.style.transform = `translate(${x}px, ${y}px)`;
    });
    btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
  });

  /* Hero: product collage tilts toward the cursor */
  const hero = $('.hero');
  const visual = $('.hero__visual');
  if (hero && visual) {
    let raf = 0;
    hero.addEventListener('pointermove', e => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = hero.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        visual.style.transform = `perspective(1200px) rotateY(${px * 8}deg) rotateX(${-py * 6}deg)`;
        hero.style.setProperty('--hx', `${(px + 0.5) * 100}%`);
        hero.style.setProperty('--hy', `${(py + 0.5) * 100}%`);
      });
    });
    hero.addEventListener('pointerleave', () => { visual.style.transform = ''; });
  }
})();
