// Mobile nav
const toggle = document.getElementById('nav-toggle');
const links = document.getElementById('nav-links');
toggle.addEventListener('click', () => {
  const open = links.classList.toggle('is-open');
  toggle.setAttribute('aria-expanded', String(open));
});
links.addEventListener('click', e => {
  if (e.target.closest('a')) {
    links.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  }
});

// Pop each block in the first time it scrolls into view
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        reveal.unobserve(entry.target);
      });
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  document.querySelectorAll('.rv, .rvi, .xp__head, .xp__win').forEach(el => {
    if (el.querySelector('.rvi')) return; // its children pop in on their own
    // cards sharing a row follow one another
    if (el.parentElement.classList.contains('grid')) {
      el.style.animationDelay = `${[...el.parentElement.children].indexOf(el) * 0.12}s`;
    }
    el.classList.add('pop');
    reveal.observe(el);
  });
}

// Card spotlight follows the cursor
document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('pointermove', e => {
    const box = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - box.left}px`);
    card.style.setProperty('--my', `${e.clientY - box.top}px`);
  });
});

// Highlight the nav link for the section in view
const navObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      const link = links.querySelector(`a[href="#${entry.target.id}"]`);
      if (link) link.classList.toggle('is-active', entry.isIntersecting);
    });
  },
  { rootMargin: '-45% 0px -45% 0px' },
);
document.querySelectorAll('#work, #experience').forEach(section => navObserver.observe(section));

// Count the big numbers up the first time they appear
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const countObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        countObserver.unobserve(entry.target);
        const el = entry.target;
        const final = el.textContent;
        const [, number, suffix] = final.match(/^([\d,.]+)(.*)$/) || [];
        if (!number) return;
        const target = Number(number.replace(/,/g, ''));
        const decimals = (number.split('.')[1] || '').length;
        const start = performance.now();
        const tick = now => {
          const t = Math.min((now - start) / 1200, 1);
          const value = target * (1 - Math.pow(1 - t, 3));
          el.textContent =
            t < 1 ? value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix : final;
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    },
    { threshold: 0.6 },
  );
  document.querySelectorAll('.stat').forEach(el => countObserver.observe(el));
}

// Custom cursor, only where there is a real mouse and motion is welcome
if (window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) {
  const dot = document.createElement('div');
  const ring = document.createElement('div');
  dot.className = 'cursor-dot';
  ring.className = 'cursor-ring';
  dot.setAttribute('aria-hidden', 'true');
  ring.setAttribute('aria-hidden', 'true');
  document.body.append(dot, ring);

  let x = 0;
  let y = 0;
  let ringX = 0;
  let ringY = 0;
  let frame = 0;
  const follow = () => {
    ringX += (x - ringX) * 0.18;
    ringY += (y - ringY) * 0.18;
    ring.style.transform = `translate(${ringX}px, ${ringY}px)`;
    frame = Math.abs(x - ringX) + Math.abs(y - ringY) > 0.1 ? requestAnimationFrame(follow) : 0;
  };
  const show = visible => {
    dot.classList.toggle('is-visible', visible);
    ring.classList.toggle('is-visible', visible);
  };

  document.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    if (!document.documentElement.classList.contains('has-cursor')) {
      document.documentElement.classList.add('has-cursor');
      ringX = e.clientX;
      ringY = e.clientY;
    }
    x = e.clientX;
    y = e.clientY;
    dot.style.transform = `translate(${x}px, ${y}px)`;
    show(true);
    if (!frame) frame = requestAnimationFrame(follow);
  });
  document.addEventListener('pointerover', e => ring.classList.toggle('is-hover', !!e.target.closest('a, button')));
  document.addEventListener('pointerdown', () => ring.classList.add('is-down'));
  document.addEventListener('pointerup', () => ring.classList.remove('is-down'));
  document.documentElement.addEventListener('pointerleave', () => show(false));
}
