// Every page: once the visitor scrolls down, mark the body as "scrolled" so the back-to-top button appears
// (on the home page this also fades the About me cue and darkens behind the pinned nav).
// On short pages the threshold drops so the button still shows up before the visitor reaches the bottom.
(() => {
  const update = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const threshold = Math.min(window.innerHeight * 0.35, maxScroll * 0.5);
    document.body.classList.toggle('scrolled', maxScroll > 0 && window.scrollY > threshold);
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
})();
