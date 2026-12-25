(() => {
  const source = document.querySelector('#showcase-data');
  const showcase = document.querySelector('.showcase');
  if (!source || !showcase) return;
  let slides;
  try { slides = JSON.parse(source.textContent); } catch { return; }
  if (!Array.isArray(slides) || slides.length < 2) return;

  const controls = showcase.querySelector('.showcase-controls');
  const imageArea = showcase.querySelector('.showcase-image');
  const layerHosts = ['.showcase-background', '.showcase-frames']
    .map(selector => showcase.querySelector(selector));
  const copy = showcase.querySelector('.showcase-copy-current');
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
  const compact = matchMedia('(max-width: 820px)');
  const fullEffects = matchMedia('(hover: hover) and (pointer: fine)');
  const images = new Map([[0, imageArea.querySelector('picture')]]);
  let desired = 0;
  let shown = 0;
  let layers = layerHosts.map(host => host.firstElementChild);
  let pending;
  let fade;

  function prepare(index) {
    if (!images.has(index)) {
      const slide = slides[index];
      const picture = document.createElement('picture');
      const source = document.createElement('source');
      source.media = compact.media;
      source.srcset = slide.compactImage ?? 'media/destacados/' + slide.id + '.webp';
      const image = new Image(slide.width, slide.height);
      image.alt = '';
      image.decoding = 'async';
      picture.append(source, image);
      image.src = slide.image;
      images.set(index, picture);
    }
    return images.get(index);
  }

  function updateCopy(index) {
    const slide = slides[index];
    shown = index;
    title.textContent = slide.title;
    mode.textContent = slide.mode;
    description.textContent = slide.description;
    amount.textContent = slide.price;
    prefix.hidden = !slide.starting;
    price.hidden = !slide.price;
    link.href = slide.href;
    position.textContent = (index + 1) + ' / ' + slides.length;
    announcement.textContent = 'Destacado ' + (index + 1) + ' de ' + slides.length + '. ' + slide.title;
  }

  function clearFade() {
    if (!fade) return;
    const { previous, effects } = fade;
    fade = undefined;
    previous.forEach(layer => layer.remove());
    effects.forEach(effect => effect.cancel());
  }

  function advance() {
    if (fade && pending?.instant) clearFade();
    if (fade || (pending && !pending.ready && !reduced.matches)) return;
    if (!pending) {
      if (showcase.hasAttribute('data-changing')) {
        showcase.removeAttribute('data-changing');
        showcase.dispatchEvent(new Event('showcase:settled'));
      }
      return;
    }

    const { index, picture, instant } = pending;
    pending = undefined;
    const previous = layers;
    layers = layerHosts.map((host, i) => {
      const layer = document.createElement('div');
      layer.className = previous[i].className;
      layer.style.setProperty('--spot-accent', slides[index].accent);
      if (i === 1) layer.append(previous[i].querySelector('.showcase-glow').cloneNode(), picture);
      host.append(layer);
      return layer;
    });
    imageArea.removeAttribute('data-intro');
    updateCopy(index);
    if (instant || !picture.animate) {
      previous.forEach(layer => layer.remove());
      advance();
      return;
    }

    const timing = { duration: fullEffects.matches ? 400 : 170, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'both' };
    let effects;
    if (fullEffects.matches) {
      effects = layers.map(layer => layer.animate([{ opacity: 0 }, { opacity: 1 }], timing));
      effects.push(previous[1].animate([{ opacity: 1 }, { opacity: 0 }], timing));
    } else {
      previous.forEach(layer => layer.remove());
      effects = [layers[1].animate([{ opacity: .75 }, { opacity: 1 }], timing)];
    }
    const current = fade = { previous, effects };
    Promise.allSettled(effects.map(effect => effect.finished)).then(() => {
      if (fade !== current) return;
      clearFade();
      advance();
    });
  }

  function show(next, keyboard = false) {
    desired = (next + slides.length) % slides.length;
    pending = undefined;
    if (desired === shown) {
      if (keyboard) clearFade();
      advance();
      return;
    }
    showcase.setAttribute('data-changing', '');
    const picture = prepare(desired);
    const image = picture.querySelector('img');
    const request = pending = { index: desired, picture, instant: keyboard || reduced.matches, ready: false };
    if (!reduced.matches) {
      (image.decode?.() ?? Promise.resolve()).catch(() => {
        if (image.naturalWidth) return;
        images.delete(request.index);
        if (pending !== request) return;
        desired = shown;
        pending = undefined;
        announcement.textContent = 'No se pudo cargar el destacado.';
        advance();
      }).then(() => {
        if (pending !== request) return;
        request.ready = true;
        advance();
      });
    }
    advance();
  }

  controls.hidden = false;
  for (const button of controls.querySelectorAll('button')) {
    button.addEventListener('click', event => show(desired + Number(button.dataset.spotStep), event.detail === 0));
  }
  controls.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(desired + (event.key === 'ArrowLeft' ? -1 : 1), true);
    }
  });
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return;
    imageArea.removeAttribute('data-intro');
    clearFade();
    if (pending) pending.instant = true;
    advance();
  });
  window.addEventListener('pagehide', () => {
    pending = undefined;
    desired = shown;
    clearFade();
    advance();
  });
})();
