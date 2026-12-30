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

// Project pages: silent clips. Each one loads and plays only while it is on screen, so a page full of video stays light.
// Short loops swap the browser's controls for one pause button; long clips (data-long) keep the full controls.
// Visitors who ask for reduced motion start with everything paused, and a clip someone pauses stays paused.
(() => {
  const clips = [...document.querySelectorAll('video.clip')];
  if (!clips.length || !('IntersectionObserver' in window)) return;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3l15 9-15 9z"/></svg>';
  const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h5v18H5zM14 3h5v18h-5z"/></svg>';
  const start = (v) => { v.muted = true; const p = v.play(); if (p) p.catch(() => {}); };

  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    const v = e.target;
    v.seen = e.isIntersecting;
    if (!v.seen) { if (!v.paused) { v.auto = true; v.pause(); } }
    else if (!v.held) start(v);
  }), { threshold: 0.25 });

  clips.forEach((v) => {
    v.held = still; // held: the visitor wants this one paused
    if (!('long' in v.dataset)) {
      const box = document.createElement('div');
      box.className = 'clip-box';
      v.replaceWith(box);
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'clip-btn';
      box.append(v, b);
      v.controls = false;
      const draw = () => { b.innerHTML = v.paused ? PLAY : PAUSE; b.setAttribute('aria-label', (v.paused ? 'Play clip: ' : 'Pause clip: ') + v.getAttribute('aria-label')); };
      v.addEventListener('play', draw); v.addEventListener('pause', draw); draw();
      b.addEventListener('click', () => { if (v.paused) { v.held = false; start(v); } else { v.pause(); } });
    }
    // a pause that didn't come from scrolling away was the visitor's choice
    v.addEventListener('pause', () => { if (v.auto) v.auto = false; else if (v.seen && !document.hidden) v.held = true; });
    v.addEventListener('play', () => { v.held = false; });
    io.observe(v);
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) clips.forEach((v) => { if (v.seen && !v.held) start(v); }); });
})();

// Anything with data-zoom (a project page's article, or a gallery page's <main> full of .tile links): click any picture or clip to open it full size.
// Arrows, keyboard (← → Esc) and swipe move between them. Clicking an opened picture zooms in closer.
(() => {
  const body = document.querySelector('[data-zoom]');
  if (!body || !window.HTMLDialogElement) return;
  const items = [...body.querySelectorAll('figure img, figure video.clip, .process img, .tile')];
  const clips = [...body.querySelectorAll('video.clip')];
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h7v2.5H7.3l3.4 3.4-1.8 1.8-3.4-3.4V10H3zM21 21h-7v-2.5h2.7l-3.4-3.4 1.8-1.8 3.4 3.4V14H21z"/></svg>';

  const box = document.createElement('dialog');
  box.className = 'lightbox media-box';
  box.setAttribute('aria-label', 'Image and clip viewer');
  box.innerHTML = '<figure><div class="mb-stage"></div><figcaption><span class="lb-count"></span><span class="mb-cap"></span></figcaption></figure>'
    + '<button type="button" class="lb-btn lb-prev" aria-label="Previous">‹</button>'
    + '<button type="button" class="lb-btn lb-next" aria-label="Next">›</button>'
    + '<button type="button" class="lb-btn lb-close" aria-label="Close viewer">×</button>';
  document.body.appendChild(box);
  const stage = box.querySelector('.mb-stage');
  let i = 0, opener = null, resume = [];

  // gallery tiles link to the full file, so their details come from data attributes
  const about = (el) => (el.classList.contains('tile')
    ? { video: el.href.endsWith('.mp4'), src: el.href, w: +el.dataset.w, h: +el.dataset.h, alt: el.dataset.alt, poster: el.dataset.poster, at: 0 }
    : { video: el.tagName === 'VIDEO', src: el.currentSrc || el.src, w: +el.getAttribute('width'), h: +el.getAttribute('height'),
      alt: el.alt || el.getAttribute('aria-label') || '', poster: el.poster, at: el.currentTime || 0 });
  const captionOf = (el) => {
    if (el.dataset.cap) { const s = document.createElement('span'); s.textContent = el.dataset.cap; return s; }
    const fig = el.closest('figure');
    if (fig) return fig.querySelector('figcaption').cloneNode(true);
    return el.closest('li').querySelector('strong').cloneNode(true);
  };
  const show = (n) => {
    i = (n + items.length) % items.length;
    const el = items[i], m = about(el), { video, w, h } = m;
    const big = document.createElement(video ? 'video' : 'img');
    big.width = w; big.height = h;
    big.style.setProperty('--ratio', w / h);
    big.style.setProperty('--max', w * 2.5 + 'px'); // small originals stop growing before they turn blurry
    if (video) {
      big.muted = true; big.loop = true; big.controls = true; big.playsInline = true;
      big.poster = m.poster;
      big.setAttribute('aria-label', m.alt);
      big.src = m.src;
      if (m.at) big.currentTime = m.at;
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) { const p = big.play(); if (p) p.catch(() => {}); }
    } else { big.src = m.src; big.alt = m.alt; }
    stage.querySelectorAll('video').forEach((v) => { v.pause(); v.removeAttribute('src'); v.load(); });
    stage.classList.remove('zoomed');
    stage.replaceChildren(big);
    const cap = captionOf(el);
    cap.querySelectorAll('a').forEach((a) => a.remove());
    box.querySelector('.mb-cap').textContent = cap.textContent.trim();
    box.querySelector('.lb-count').textContent = `${String(i + 1).padStart(2, '0')} / ${items.length}`;
  };
  const open = (n, from) => {
    opener = from;
    resume = clips.filter((v) => !v.paused);
    resume.forEach((v) => { v.auto = true; v.pause(); }); // the page behind stays quiet while the viewer is open
    show(n);
    box.showModal();
    document.body.classList.add('lb-open');
  };

  items.forEach((el, n) => {
    if (el.classList.contains('tile')) { el.addEventListener('click', (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); open(n, el); }); return; }
    let wrap = el.closest('.clip-box');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'clip-box'; el.replaceWith(wrap); wrap.append(el); }
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'clip-btn zoom-btn'; b.innerHTML = ICON;
    b.setAttribute('aria-label', 'Expand: ' + captionOf(el).textContent.trim());
    b.addEventListener('click', () => open(n, b));
    wrap.append(b);
    el.classList.add('zoomable');
    el.addEventListener('click', (e) => {
      // long clips keep their own control bar along the bottom
      if (el.controls && e.offsetY > el.clientHeight - 72) return;
      e.preventDefault();
      open(n, b);
    });
  });

  box.querySelector('.lb-prev').addEventListener('click', () => show(i - 1));
  box.querySelector('.lb-next').addEventListener('click', () => show(i + 1));
  box.querySelector('.lb-close').addEventListener('click', () => box.close());
  box.addEventListener('close', () => {
    document.body.classList.remove('lb-open');
    stage.querySelectorAll('video').forEach((v) => { v.pause(); v.removeAttribute('src'); v.load(); });
    stage.replaceChildren();
    resume.forEach((v) => { if (v.seen) { const p = v.play(); if (p) p.catch(() => {}); } });
    if (opener) opener.focus({ preventScroll: true });
  });
  box.addEventListener('click', (e) => {
    if (e.target === box || e.target === stage) { box.close(); return; }
    if (e.target.tagName !== 'IMG') return;
    // zoom toward the spot that was clicked
    const r = e.target.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    if (stage.classList.toggle('zoomed')) {
      stage.scrollLeft = fx * stage.scrollWidth - stage.clientWidth / 2;
      stage.scrollTop = fy * stage.scrollHeight - stage.clientHeight / 2;
    }
  });
  box.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'VIDEO') return; // arrows seek when the clip itself has focus
    if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1); }
  });
  let x0 = null;
  box.addEventListener('touchstart', (e) => { x0 = e.touches.length === 1 && !stage.classList.contains('zoomed') && e.target.tagName !== 'VIDEO' ? e.touches[0].clientX : null; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) show(dx < 0 ? i + 1 : i - 1);
    x0 = null;
  });
})();
