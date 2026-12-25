(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cards = [...document.querySelectorAll('.product-grid .product-card:not([hidden])')];
  if (!cards.length || reduced.matches || !('IntersectionObserver' in window)) return;
  const active = new Set();
  const easing = getComputedStyle(document.documentElement).getPropertyValue('--ease').trim();
  let scrolling = false;

  // Layout is already present. Only play the entrance after a row scrolls into view.
  window.addEventListener('scroll', () => { scrolling = true; }, { once: true, passive: true });
  const observer = new IntersectionObserver(entries => {
    const entering = entries.filter(entry => entry.isIntersecting && !entry.target.hidden);
    entering.sort((left, right) => left.boundingClientRect.top - right.boundingClientRect.top ||
      left.boundingClientRect.left - right.boundingClientRect.left);
    entering.forEach((entry, index) => {
      observer.unobserve(entry.target);
      if (!scrolling || reduced.matches || document.activeElement?.closest('.product-card') === entry.target) return;
      const effect = entry.target.animate(
        [{ transform: 'translateY(16px)', opacity: .77 }, { transform: 'none', opacity: 1 }],
        { duration: 400, delay: Math.min(index, 3) * 60, easing, fill: 'backwards' }
      );
      active.add(effect);
      effect.finished.then(() => active.delete(effect), () => active.delete(effect));
    });
  }, { threshold: .12 });

  for (const card of cards) {
    if (card.getBoundingClientRect().top >= innerHeight) observer.observe(card);
  }
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      observer.disconnect();
      for (const effect of active) effect.cancel();
    }
  });
})();
