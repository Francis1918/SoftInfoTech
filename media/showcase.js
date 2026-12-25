(() => {
  const source = document.querySelector('#showcase-data');
  const showcase = document.querySelector('.showcase');
  if (!source || !showcase) return;
  let slides;
  try { slides = JSON.parse(source.textContent); } catch { return; }
  if (!Array.isArray(slides) || slides.length < 2) return;

  const controls = showcase.querySelector('.showcase-controls');
  const imageArea = showcase.querySelector('.showcase-image');
  const copy = showcase.querySelector('.showcase-copy');
  const price = showcase.querySelector('.showcase-price');
  const amount = price.querySelector('[data-spot-price]');
  const prefix = price.querySelector('[data-spot-prefix]');
  const title = copy.querySelector('h1');
  const mode = copy.querySelector('.showcase-mode');
  const description = copy.querySelector('.showcase-description');
  const link = showcase.querySelector('.showcase-link');
  const position = controls.querySelector('[data-spot-position]');
  const announcement = controls.querySelector('[data-spot-announcement]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const images = new Map([[0, imageArea.querySelector('img')]]);
  let desired = 0;
  let shown = 0;
  let imageMotion;
  let copyMotion;

  async function show(next) {
    desired = (next + slides.length) % slides.length;
    const index = desired;
    if (index === shown) return;
    const slide = slides[index];
    if (!images.has(index)) {
      const image = new Image(slide.width, slide.height);
      image.alt = '';
      image.src = slide.image;
      images.set(index, image);
    }
    const image = images.get(index);
    try { await image.decode(); } catch {}
    if (index !== desired || index === shown) return;

    shown = index;
    title.textContent = slide.title;
    mode.textContent = slide.mode;
    description.textContent = slide.description;
    amount.textContent = slide.price;
    prefix.hidden = !slide.starting;
    price.hidden = !slide.price;
    link.href = slide.href;
    showcase.style.setProperty('--spot-accent', slide.accent);
    position.textContent = (index + 1) + ' / ' + slides.length;
    announcement.textContent = 'Destacado ' + (index + 1) + ' de ' + slides.length + '. ' + slide.title;
    imageMotion?.cancel();
    copyMotion?.cancel();
    imageArea.removeAttribute('data-intro');
    imageArea.replaceChildren(image);
    if (!reduced.matches) {
      const timing = { duration: 320, easing: 'cubic-bezier(.2,.75,.25,1)' };
      imageMotion = image.animate([{ opacity: .55 }, { opacity: 1 }], timing);
      copyMotion = copy.animate(
        [{ opacity: .75, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], timing
      );
    }
  }

  controls.hidden = false;
  for (const button of controls.querySelectorAll('button')) {
    button.addEventListener('click', () => show(desired + Number(button.dataset.spotStep)));
  }
  controls.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(desired + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      imageMotion?.cancel();
      copyMotion?.cancel();
    }
  });
})();
