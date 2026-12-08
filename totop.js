// Every page: scroll-driven UI.
// 1. Once the visitor scrolls down, mark the body as "scrolled" so the back-to-top button appears
//    (on the home page this also fades the About me cue and darkens behind the pinned nav).
//    On short pages the threshold drops so the button still shows up before the visitor reaches the bottom.
// 2. A "SYNC RATE" meter on the left edge fills from 0% to 100% as the visitor scrolls to the bottom.
(() => {
  const sync = document.createElement('div');
  sync.className = 'sync';
  sync.setAttribute('aria-hidden', 'true'); // decorative: the browser's own scrollbar already conveys position
  sync.innerHTML = '<span class="sync-val">0.0%</span><span class="sync-track"><i class="sync-fill"></i></span><span class="sync-label">SYNC RATE</span>';
  document.body.appendChild(sync);
  const val = sync.querySelector('.sync-val');

  const update = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const threshold = Math.min(window.innerHeight * 0.35, maxScroll * 0.5);
    document.body.classList.toggle('scrolled', maxScroll > 0 && window.scrollY > threshold);

    // within 2px of the bottom counts as fully synced (browsers can stop a fraction short)
    const p = maxScroll <= 2 || window.scrollY >= maxScroll - 2 ? 1 : Math.max(0, window.scrollY / maxScroll);
    sync.style.setProperty('--p', p.toFixed(4));
    val.textContent = (p * 100).toFixed(1) + '%';
    sync.classList.toggle('full', p === 1);
  };

  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('load', update); // images can change the page height after first paint
})();
