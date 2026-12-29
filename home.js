// Home page: About photo slideshow and the pinned nav height (back-to-top logic lives in totop.js).
(() => {
  const box = document.querySelector('.about-photos');
  if (!box) return;
  const imgs = [...box.querySelectorAll('img')];
  if (!imgs.length) return; // no photos yet: the STANDBY placeholder shows
  box.classList.add('has-photos');
  if (!imgs.some((i) => i.classList.contains('on'))) imgs[0].classList.add('on');

  // Caption under the frame: the number comes from the photo's file name (3.jpg -> 3), the text from data-cap.
  const cap = document.querySelector('.about-cap');
  const capNo = cap && cap.querySelector('.cap-no');
  const capTxt = cap && cap.querySelector('.cap-txt');
  const caption = (im, fade) => {
    if (!cap) return;
    const m = im.getAttribute('src').match(/(\d+)\.\w+$/);
    const set = () => {
      capNo.textContent = m ? String(parseInt(m[1], 10)) : '';
      capTxt.textContent = im.dataset.cap || '';
      cap.classList.remove('swap');
    };
    if (!fade) return set();
    cap.classList.add('swap');
    setTimeout(set, 400);
  };

  // Counter ("PHOTO 3 / 7") and the progress bar that fills until the next photo.
  const feed = box.closest('.about-feed') || box;
  const cur = document.querySelector('.cap-cur');
  const max = document.querySelector('.cap-max');
  const bar = document.querySelector('.cap-bar i');
  const pad = (n) => String(n);
  if (max) max.textContent = pad(imgs.length);

  let i = imgs.findIndex((im) => im.classList.contains('on'));
  const show = (fade) => {
    if (cur) cur.textContent = pad(i + 1);
    caption(imgs[i], fade);
  };
  show(false);
  if (imgs.length < 2) return;

  const auto = !!bar && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // The bar's 10s fill animation is the timer: when it finishes, the next photo comes in and the bar restarts.
  const restart = () => { if (!auto) return; bar.classList.remove('run'); void bar.offsetWidth; bar.classList.add('run'); };
  const watched = new Set([i]); // Photo Feed achievement once every photo has been on screen
  const go = (n) => {
    imgs[i].classList.remove('on');
    i = (n + imgs.length) % imgs.length;
    imgs[i].classList.add('on');
    show(true);
    watched.add(i);
    if (watched.size === imgs.length && window.KGAch) window.KGAch.unlock('photo-feed');
    restart(); // a manual change gives the new photo its full 10 seconds
  };

  // arrow buttons on each side of the frame let visitors flip through the photos themselves
  const prev = document.querySelector('.about-prev');
  const next = document.querySelector('.about-next');
  if (prev && next) {
    prev.hidden = next.hidden = false;
    prev.addEventListener('click', () => go(i - 1));
    next.addEventListener('click', () => go(i + 1));
  }

  if (!auto) return;
  bar.addEventListener('animationend', () => go(i + 1));

  // Hold the timer while the photos are off screen or the tab is in the background.
  let visible = true;
  const sync = () => feed.classList.toggle('paused', !visible || document.hidden);
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }).observe(box);
  document.addEventListener('visibilitychange', sync);
  restart();
})();

// Share the pinned nav's height with CSS so the back-to-top button always sits just above it.
(() => {
  const nav = document.querySelector('.hero-foot');
  if (nav && 'ResizeObserver' in window) {
    new ResizeObserver(() => document.documentElement.style.setProperty('--nav-h', nav.offsetHeight + 'px')).observe(nav);
  }
})();

// Home menu: close it on Escape, on a click outside, and after a link is picked.
(() => {
  const menu = document.querySelector('.menu');
  if (!menu) return;
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
  });
  document.addEventListener('click', (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
    menu.open = false;
    // on phones these links stand in for the section index, so they earn the same achievement
    if (a.closest('.menu-sections') && window.KGAch) window.KGAch.unlock('index');
  }));
})();
