// Project pages: rotating background preview inside the gallery panel (crossfades a few shots).
document.querySelectorAll('.cta-bg[data-frames]').forEach((bg) => {
  let frames;
  try { frames = JSON.parse(bg.dataset.frames); } catch (e) { return; }
  if (frames.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layers = [bg.querySelector('img'), document.createElement('img')];
  layers[1].alt = ''; bg.appendChild(layers[1]);
  frames.forEach((src) => { const im = new Image(); im.src = src; });
  let i = 0, front = 0, visible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(bg);
  setInterval(() => {
    if (!visible || document.hidden) return;
    i = (i + 1) % frames.length;
    const next = layers[1 - front];
    next.src = frames[i];
    const swap = () => { next.classList.add('on'); layers[front].classList.remove('on'); front = 1 - front; };
    if (next.complete && next.naturalWidth) swap(); else next.onload = swap;
  }, 3000);
});

// Project pages: step-through viewer for iteration passes (buttons swap the image and caption).
document.querySelectorAll('[data-passes]').forEach((box) => {
  const img = box.querySelector('[data-pass-img]');
  const cap = box.querySelector('[data-pass-cap]');
  const btns = box.querySelectorAll('button[data-src]');
  // warm the cache so switching passes is instant
  btns.forEach((b) => { const im = new Image(); im.src = b.dataset.src; });
  // Iteration Station achievement once every pass has been viewed (the first pass shows from the start)
  const viewed = new Set([...btns].filter((b) => b.getAttribute('aria-pressed') === 'true'));
  btns.forEach((b) => b.addEventListener('click', () => {
    btns.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    img.src = b.dataset.src;
    img.alt = 'Scene composition, ' + b.textContent.toLowerCase();
    cap.textContent = b.dataset.cap;
    viewed.add(b);
    if (viewed.size === btns.length && window.KGAch) window.KGAch.unlock('passes');
  }));
});

// Project pages and home page: section index beside the SYNC RATE meter.
// Desktop opens it on hover/focus (CSS); the toggle button opens it on phones and for keyboard users.
// Highlights the section currently on screen, and closes after a section is picked.
(() => {
  const toc = document.querySelector('.toc');
  if (!toc) return;
  const btn = toc.querySelector('.toc-toggle');
  const links = [...toc.querySelectorAll('.toc-list a')];
  const ticks = [...toc.querySelectorAll('.toc-ticks i')];

  const setOpen = (open) => { toc.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); };
  btn.addEventListener('click', () => setOpen(!toc.classList.contains('open')));
  links.forEach((a) => a.addEventListener('click', () => { setOpen(false); btn.blur(); a.blur(); if (window.KGAch) window.KGAch.unlock('index'); }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && toc.classList.contains('open')) { setOpen(false); btn.focus(); } });
  document.addEventListener('click', (e) => { if (!toc.contains(e.target)) setOpen(false); });

  const sections = links.map((a) => document.querySelector(a.getAttribute('href')));
  // a section counts as current once its top passes the upper third of the screen
  const mark = () => {
    let current = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < window.innerHeight * 0.35) current = i; });
    links.forEach((a, j) => (j === current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    ticks.forEach((t, j) => t.classList.toggle('on', j === current));
  };
  mark();
  window.addEventListener('scroll', mark, { passive: true });
  window.addEventListener('resize', mark);
})();
