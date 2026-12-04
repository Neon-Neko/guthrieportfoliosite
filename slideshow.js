// Background slideshow for the homepage hero: crossfades through the level design screenshots.
(function () {
  const host = document.querySelector('.slideshow');
  if (!host) return;
  const COUNT = 47, HOLD = 5000;
  const srcs = Array.from({ length: COUNT }, (_, i) => `images/slideshow/slide-${String(i + 1).padStart(2, '0')}.jpg`);
  const layers = [document.createElement('div'), document.createElement('div')];
  layers.forEach((l) => { l.className = 'slide'; host.appendChild(l); });

  let i = 0, front = 0;
  const show = (src) => {
    const next = layers[1 - front];
    next.style.backgroundImage = `url("${src}")`;
    next.classList.add('on');
    layers[front].classList.remove('on');
    front = 1 - front;
  };
  const preload = (src) => new Promise((res) => { const im = new Image(); im.onload = im.onerror = res; im.src = src; });

  show(srcs[0]);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const advance = async () => {
    const n = (i + 1) % COUNT;
    await preload(srcs[n]);
    if (!document.hidden) { i = n; show(srcs[i]); }
    setTimeout(advance, HOLD);
  };
  setTimeout(advance, HOLD);
})();
