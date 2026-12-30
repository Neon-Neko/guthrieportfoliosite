// Reveals each timeline card as it scrolls into view.
document.documentElement.classList.add('js');
const cards = document.querySelectorAll('.card');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  cards.forEach((c) => io.observe(c));
} else {
  cards.forEach((c) => c.classList.add('in'));
}

// Development progress reels on timeline cards: crossfade through build stages,
// with a segmented progress bar. Pauses on hover/focus and while off screen.
document.querySelectorAll('.reel[data-frames]').forEach((reel) => {
  let frames;
  try { frames = JSON.parse(reel.dataset.frames); } catch (e) { return; }
  if (!frames.length) return;
  const stack = reel.querySelector('.reel-frames');
  const num = reel.querySelector('[data-reel-num]');
  const label = reel.querySelector('[data-reel-label]');
  const bar = reel.querySelector('.reel-bar');
  const total = frames.length;
  bar.innerHTML = frames.map(() => '<i></i>').join('');
  const segs = bar.querySelectorAll('i');

  const layers = [stack.querySelector('img'), document.createElement('img')];
  layers[1].alt = ''; layers[1].width = 960; layers[1].height = 540;
  stack.appendChild(layers[1]);
  let front = 0, i = 0, timer = null, paused = false, visible = false;

  const mark = () => {
    num.textContent = String(i + 1).padStart(2, '0');
    label.textContent = frames[i][1];
    segs.forEach((s, n) => s.classList.toggle('done', n <= i));
  };
  const go = (n) => {
    i = (n + total) % total;
    const next = layers[1 - front];
    const show = () => { next.classList.add('on'); layers[front].classList.remove('on'); front = 1 - front; mark(); };
    next.onload = show;
    next.src = frames[i][0];
    if (next.complete && next.naturalWidth) { next.onload = null; show(); }
  };
  const tick = () => { if (!paused && visible && !document.hidden) go(i + 1); };

  mark();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  frames.forEach(([src]) => { const im = new Image(); im.src = src; }); // small files; warm the cache

  timer = setInterval(tick, 2600);
  ['mouseenter', 'focusin'].forEach((ev) => reel.addEventListener(ev, () => { paused = true; }));
  ['mouseleave', 'focusout'].forEach((ev) => reel.addEventListener(ev, () => { paused = false; }));
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.3 }).observe(reel);
  } else { visible = true; }
});

// Timeline controls: which projects to show, and which order they go in.
// Choices are kept in the address (?show=ux&sort=oldest), so they survive a trip to a project page and back,
// and a filtered timeline can be shared as a link. projects.html lists the cards newest first, which is the default.
(() => {
  const bar = document.querySelector('.timeline-controls');
  if (!bar) return;
  const list = document.querySelector('.timeline');
  const status = document.querySelector('[data-filter-status]');
  const newest = [...list.querySelectorAll('.card')];
  const defaults = { show: 'all', sort: 'newest' };
  const btns = (key) => [...bar.querySelectorAll(`[data-${key}]`)];
  const asked = new URLSearchParams(location.search);
  const state = {};
  Object.keys(defaults).forEach((key) => {
    const v = asked.get(key);
    state[key] = btns(key).some((b) => b.dataset[key] === v) ? v : defaults[key];
  });

  const apply = () => {
    Object.keys(defaults).forEach((key) => btns(key).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset[key] === state[key]))));
    const order = state.sort === 'oldest' ? [...newest].reverse() : newest;
    if (order.some((c, n) => list.children[n] !== c)) list.append(...order);
    let year = '', count = 0;
    order.forEach((c) => {
      c.hidden = state.show !== 'all' && !c.dataset.type.split(' ').includes(state.show);
      if (c.hidden) return;
      count += 1;
      const y = c.querySelector('.year');
      y.hidden = y.textContent === year; // each year shows once, on its first visible card
      year = y.textContent;
    });
    return count;
  };
  Object.keys(defaults).forEach((key) => btns(key).forEach((b) => b.addEventListener('click', () => {
    state[key] = b.dataset[key];
    const url = new URL(location.href);
    if (state[key] === defaults[key]) url.searchParams.delete(key); else url.searchParams.set(key, state[key]);
    history.replaceState(null, '', url);
    const count = apply();
    status.textContent = `Showing ${count} ${count === 1 ? 'project' : 'projects'}, ${state.sort} first`;
  })));
  bar.hidden = false;
  apply();
})();
