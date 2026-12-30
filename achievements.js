// Achievements: shared by every page. Progress is saved in this browser (localStorage), so it carries across pages and visits.
// Other scripts unlock one with window.KGAch.unlock('id'). Each new unlock shows an "Achievement Get!" popup for 8 seconds.
// The achievements page (achievements.html) draws its grid from the LIST below.
(() => {
  const KEY = 'kg-achievements';
  const VISITED = 'kg-visited';
  const PAGES = ['index.html', 'projects.html', 'nitroguzzler.html', 'nitroguzzler-gallery.html', 'minecraft.html', 'nightreign.html', 'envi.html', 'gallery.html', 'contact.html'];

  // id, title, what the popup says, and the hint shown while it is still locked
  const LIST = [
    { id: 'first-fact', title: 'Opening the File', msg: 'You opened the fun fact file!', hint: 'There is a locked file on the home page.' },
    { id: 'all-facts', title: 'Fact Finder', msg: "You read all of Keyan's Fun Facts!", hint: 'Read every fun fact on the home page.' },
    { id: 'photo-feed', title: 'Photo Feed', msg: 'You watched every photo in the About Me slideshow!', hint: 'Keep watching the About Me photos.' },
    { id: 'full-sync', title: 'Full Sync', msg: 'You reached a 100% sync rate!', hint: 'Push a sync rate all the way up.' },
    { id: 'case-closed', title: 'Case Closed', msg: 'You read a case study to the end!', hint: 'Read a case study to the very end.' },
    { id: 'index', title: 'Index Operator', msg: 'You jumped to a section with the index!', hint: 'Try the INDEX beside the sync meter.' },
    { id: 'passes', title: 'Iteration Station', msg: 'You viewed every scene composition pass!', hint: 'Some case study images have more than one version.' },
    { id: 'gallery', title: 'Photo Mode', msg: 'You opened a level screenshot full size!', hint: 'Visit the level gallery and take a closer look.' },
    { id: 'explorer', title: 'Explorer', msg: 'You visited every page of the portfolio!', hint: 'Visit every page of the portfolio.' },
    { id: 'return', title: 'Return to Base', msg: 'You used the Back to Top button!', hint: 'Scroll down, then find a quick way back up.' },
    { id: 'contact', title: "Let's Talk", msg: 'You opened a way to contact Keyan!', hint: 'Reach out.' },
    { id: 'complete', title: 'Completionist', msg: 'You unlocked every achievement!', hint: 'Unlock every other achievement.' }
  ];

  const read = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) || fallback; } catch (e) { return fallback; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: progress lasts for this page only */ } };
  let got = read(KEY, {});

  // popups wait their turn so two unlocks never overlap
  const queue = [];
  let showing = false;
  const popup = (a) => {
    queue.push(a);
    if (!showing) nextPopup();
  };
  const nextPopup = () => {
    const a = queue.shift();
    if (!a) { showing = false; return; }
    showing = true;
    const box = document.createElement('div');
    box.className = 'achieve';
    box.setAttribute('role', 'status');
    document.body.appendChild(box); // added empty first so screen readers announce the text when it arrives
    setTimeout(() => {
      box.innerHTML = '<svg class="achieve-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v3a5 5 0 0 1-10 0z"/><path d="M7 5H4v1a3 3 0 0 0 3 3M17 5h3v1a3 3 0 0 1-3 3M12 12v4M8 20h8M9.5 16h5l.5 4h-6z"/></svg>'
        + '<span class="achieve-text"><b>Achievement Get!</b><span></span><a href="achievements.html">View achievements ▶</a></span>';
      box.querySelector('.achieve-text span').textContent = a.msg;
      box.classList.add('on');
    }, 60);
    setTimeout(() => box.classList.remove('on'), 7400); // starts leaving so it is gone at 8 seconds
    setTimeout(() => { box.remove(); nextPopup(); }, 8000);
  };

  const count = () => LIST.filter((a) => got[a.id]).length;

  // the toolbar button stays hidden until the first achievement is earned
  const revealButton = (animate) => {
    document.querySelectorAll('.ach-btn[hidden]').forEach((b) => {
      b.hidden = false;
      if (animate) b.classList.add('ach-new');
    });
  };

  const unlock = (id) => {
    const a = LIST.find((x) => x.id === id);
    if (!a || got[id]) return;
    got = read(KEY, {}); // another tab may have saved progress
    if (got[id]) return;
    got[id] = new Date().toISOString();
    write(KEY, got);
    popup(a);
    revealButton(true);
    document.dispatchEvent(new CustomEvent('kg-achievement', { detail: id }));
    if (id !== 'complete' && LIST.every((x) => x.id === 'complete' || got[x.id])) unlock('complete');
  };

  window.KGAch = { LIST, unlock, has: (id) => !!got[id], when: (id) => got[id], count, total: LIST.length,
    reset: () => { got = {}; write(KEY, {}); write(VISITED, []); } };

  if (count() > 0) revealButton(false);

  // Explorer: remember which pages this browser has opened
  const page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  if (PAGES.includes(page)) {
    const seen = read(VISITED, []);
    if (!seen.includes(page)) { seen.push(page); write(VISITED, seen); }
    if (PAGES.every((p) => seen.includes(p))) unlock('explorer');
  }

  // Full Sync / Case Closed: scrolling a long page to the bottom (the SYNC RATE meter turns full)
  let scrolled = false;
  const syncCheck = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (max < 200 || !scrolled) return;
    if (window.scrollY >= max - 2) {
      unlock('full-sync');
      if (['envi.html', 'minecraft.html', 'nightreign.html', 'nitroguzzler.html'].includes(page)) unlock('case-closed');
    }
  };
  window.addEventListener('scroll', () => { scrolled = true; syncCheck(); }, { passive: true });

  // Return to Base and Let's Talk: clicks on the back-to-top button, an email link or LinkedIn
  document.addEventListener('click', (e) => {
    const t = e.target.closest('a');
    if (!t) return;
    if (t.classList.contains('to-top')) unlock('return');
    const href = t.getAttribute('href') || '';
    if (href.startsWith('mailto:') || href.includes('linkedin.com')) unlock('contact');
  });
})();
