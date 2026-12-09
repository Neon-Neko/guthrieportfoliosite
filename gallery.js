// Gallery lightbox: opens a tile full size; arrows, keyboard (← → Esc) and swipe move through images.
(function () {
  const tiles = [...document.querySelectorAll('.gallery .tile')];
  const box = document.querySelector('.lightbox');
  if (!tiles.length || !box || typeof box.showModal !== 'function') return; // no <dialog>: links open the image directly
  const img = box.querySelector('[data-lb-img]');
  const cap = box.querySelector('[data-lb-cap]');
  const count = box.querySelector('[data-lb-count]');
  let i = 0, opener = null;

  const preload = (n) => { const im = new Image(); im.src = tiles[(n + tiles.length) % tiles.length].href; };
  const show = (n) => {
    i = (n + tiles.length) % tiles.length;
    const t = tiles[i];
    img.src = t.href;
    img.alt = t.dataset.cap;
    cap.textContent = t.dataset.cap;
    count.textContent = `${String(i + 1).padStart(2, '0')} / ${tiles.length}`;
    preload(i + 1); preload(i - 1);
  };

  tiles.forEach((t, n) => t.addEventListener('click', (e) => {
    e.preventDefault();
    opener = t;
    show(n);
    box.showModal();
    document.body.classList.add('lb-open');
    if (window.KGAch) window.KGAch.unlock('gallery');
  }));

  box.querySelector('[data-lb-prev]').addEventListener('click', () => show(i - 1));
  box.querySelector('[data-lb-next]').addEventListener('click', () => show(i + 1));
  box.querySelector('[data-lb-close]').addEventListener('click', () => box.close());
  box.addEventListener('close', () => { document.body.classList.remove('lb-open'); if (opener) opener.focus(); });
  // clicking the dark backdrop (not the image or buttons) closes
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1); }
  });

  let x0 = null;
  box.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) show(dx < 0 ? i + 1 : i - 1);
    x0 = null;
  });
})();
