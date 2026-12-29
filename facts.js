// Home page FUN FACTS: draws a random fact from the hidden list in index.html (.fact-data),
// with no repeats until every fact has been shown. Each fact shows its picture (data-img) and a credit line (data-credit, data-src).
(() => {
  const sec = document.querySelector('.facts');
  if (!sec) return;
  const facts = [...sec.querySelectorAll('.fact-data > li')];
  const btn = sec.querySelector('.fact-draw');
  const card = sec.querySelector('.fact-card');
  const pic = sec.querySelector('.fact-pic');
  const tag = sec.querySelector('.fact-tag');
  const credit = sec.querySelector('.fact-credit');
  const seenBox = sec.querySelector('.fact-seen');
  const seenBar = sec.querySelector('.fact-seen-bar i');
  const txt = sec.querySelector('.fact-txt');
  if (!facts.length || !btn) return;


  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ach = (id) => window.KGAch && window.KGAch.unlock(id);

  // shuffle bag: every fact shows once before any repeats, and the same fact never shows twice in a row
  let bag = [];
  let cur = -1;
  const seen = new Set();
  const next = () => {
    if (!bag.length) {
      bag = facts.map((_, i) => i).filter((i) => i !== cur);
      for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    }
    return bag.pop();
  };

  const show = (i) => {
    const f = facts[i];
    cur = i;
    seen.add(i);
    const pct = Math.round((seen.size / facts.length) * 100);
    seenBar.style.transform = 'scaleX(' + seen.size / facts.length + ')';
    seenBox.setAttribute('aria-valuenow', pct);
    seenBox.classList.toggle('full', seen.size === facts.length);
    if (seen.size === facts.length) setTimeout(() => ach('all-facts'), 900);
    tag.textContent = f.dataset.tag || 'FACT';
    txt.innerHTML = f.innerHTML;
    // credit line under the fact: sourced pictures link to their page (Commons ones say so), Keyan's own photos are plain text
    credit.textContent = '';
    if (f.dataset.credit && f.dataset.src) {
      const a = document.createElement('a');
      a.href = f.dataset.src;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = f.dataset.credit + (f.dataset.src.includes('commons.wikimedia.org') ? ', via Wikimedia Commons' : '');
      credit.appendChild(a);
    } else if (f.dataset.credit) {
      credit.textContent = f.dataset.credit;
    }
    // logos sit whole on a light or dark panel; photos fill the frame
    pic.className = 'fact-pic' + (f.dataset.fit ? ' fit-' + f.dataset.fit : '');
    pic.innerHTML = '';
    if (f.dataset.img) {
      const img = new Image();
      img.src = f.dataset.img;
      img.alt = '';
      pic.appendChild(img);
    }
  };

  // a press during the swap animation skips straight to the next fact instead of being ignored
  let t1 = 0, t2 = 0, pending = -1;
  const draw = () => {
    clearTimeout(t1); clearTimeout(t2);
    if (pending >= 0) bag.push(pending); // a fact that was about to appear goes back on the deck
    card.classList.remove('swap', 'in');
    const i = next();
    if (reduce) return show(i);
    pending = i;
    void card.offsetWidth;
    card.classList.add('swap');
    t1 = setTimeout(() => {
      pending = -1;
      show(i);
      card.classList.remove('swap');
      card.classList.add('in');
      t2 = setTimeout(() => card.classList.remove('in'), 450);
    }, 260);
  };

  // Nothing loads or runs until the visitor presses the button for the first time.
  btn.addEventListener('click', () => {
    if (!sec.classList.contains('started')) {
      sec.classList.add('started');
      ach('first-fact');
      btn.dataset.code = 'Random ▶';
      btn.querySelector('span').textContent = 'New fact';
    }
    draw();
  });
})();
