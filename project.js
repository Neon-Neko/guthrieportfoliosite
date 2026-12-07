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
  btns.forEach((b) => b.addEventListener('click', () => {
    btns.forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    img.src = b.dataset.src;
    img.alt = 'Scene composition, ' + b.textContent.toLowerCase();
    cap.textContent = b.dataset.cap;
  }));
});
