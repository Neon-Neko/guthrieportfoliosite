// Reveals each timeline card with a hard-cut flicker as it scrolls into view.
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
