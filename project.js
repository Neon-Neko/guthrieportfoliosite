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
