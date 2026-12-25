(() => {
  const header = document.querySelector('.global-header');
  const showcase = document.querySelector('.showcase');
  const background = showcase?.querySelector('.showcase-background');
  let glow = showcase?.querySelector('.showcase-glow');
  const desktopMotion = matchMedia(
    '(min-width: 821px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
  );
  let frame = 0;
  let scrolled;
  let progress = 0;
  let visible = false;
  let start;
  let distance;
  let intersection;
  let resize;

  function renderScroll() {
    frame = 0;
    const y = scrollY;
    const nextScrolled = y > 0;
    if (nextScrolled !== scrolled) {
      scrolled = nextScrolled;
      header.toggleAttribute('data-scrolled', scrolled);
    }
    if (!visible || showcase.hasAttribute('data-changing')) return;
    const next = Math.min(1, Math.max(0, (y - start) / distance));
    if (next === progress) return;
    progress = next;
    background.style.transform = next ? `translateY(${(-14 * next).toFixed(2)}px)` : '';
    glow.style.transform = next ? `translateY(${(-7 * next).toFixed(2)}px)` : '';
  }

  function requestFrame() {
    if (!frame) frame = requestAnimationFrame(renderScroll);
  }

  function resetParallax() {
    if (!progress) return;
    progress = 0;
    background.style.removeProperty('transform');
    for (const light of showcase.querySelectorAll('.showcase-glow')) light.style.removeProperty('transform');
  }

  function measure() {
    start = showcase.offsetTop;
    distance = Math.max(1, showcase.offsetHeight);
    requestFrame();
  }

  function watchParallax() {
    if (!showcase || !('IntersectionObserver' in window)) return;
    intersection?.disconnect();
    resize?.disconnect();
    visible = false;
    resetParallax();
    if (!desktopMotion.matches) return;
    intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && desktopMotion.matches;
      if (!visible) resetParallax();
      else measure();
    });
    intersection.observe(showcase);
    if ('ResizeObserver' in window) {
      resize = new ResizeObserver(measure);
      resize.observe(showcase);
      resize.observe(header);
    }
  }

  desktopMotion.addEventListener('change', watchParallax);
  showcase?.addEventListener('showcase:settled', () => {
    glow = showcase.querySelector('.showcase-glow');
    requestFrame();
  });
  window.addEventListener('scroll', requestFrame, { passive: true });
  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    intersection?.disconnect();
    resize?.disconnect();
    visible = false;
    resetParallax();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) watchParallax();
    requestFrame();
  });
  renderScroll();
  watchParallax();
})();
