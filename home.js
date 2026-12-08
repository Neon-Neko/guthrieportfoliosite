// Home page: About photo slideshow and the pinned nav height (back-to-top logic lives in totop.js).
(() => {
  const box = document.querySelector('.about-photos');
  if (!box) return;
  const imgs = [...box.querySelectorAll('img')];
  if (!imgs.length) return; // no photos yet: the STANDBY placeholder shows
  box.classList.add('has-photos');
  if (!imgs.some((i) => i.classList.contains('on'))) imgs[0].classList.add('on');
  if (imgs.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let i = imgs.findIndex((im) => im.classList.contains('on'));
  let visible = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(box);
  setInterval(() => {
    if (!visible || document.hidden) return;
    imgs[i].classList.remove('on');
    i = (i + 1) % imgs.length;
    imgs[i].classList.add('on');
  }, 4000);
})();

// Share the pinned nav's height with CSS so the back-to-top button always sits just above it.
(() => {
  const nav = document.querySelector('.hero-foot');
  if (nav && 'ResizeObserver' in window) {
    new ResizeObserver(() => document.documentElement.style.setProperty('--nav-h', nav.offsetHeight + 'px')).observe(nav);
  }
})();
