/* ==========================================================================
   ANIMATION.JS — supplemental motion effects (parallax hero)
   Loaded on pages that use .parallax-bg (home hero, page heroes).
   Kept separate from main.js so pages that don't need it can omit it.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const parallaxEls = document.querySelectorAll('.parallax-bg');
  if (!parallaxEls.length) return;

  let ticking = false;

  function updateParallax() {
    const scrollY = window.scrollY;
    parallaxEls.forEach(el => {
      const speed = parseFloat(el.getAttribute('data-speed')) || 0.3;
      el.style.transform = `translateY(${scrollY * speed}px)`;
    });
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateParallax);
      ticking = true;
    }
  }, { passive: true });
});
