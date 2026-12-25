async page => {
  const browser = page.context().browser();
  const base = 'http://127.0.0.1:8768/SoftInfoTech/';
  const fixture = base + 'pruebas-revision/';
  const home = fixture + 'index.html';
  const catalog = fixture + 'catalogo/index.html';
  const shots = '_local/capturas/e11.7/';
  const assert = (value, message) => { if (!value) throw new Error(message); };
  const errors = [];
  const sizes = [320, 360, 390, 768, 1440];
  const themes = ['light', 'dark'];

  async function open(options) {
    const context = await browser.newContext(options);
    const view = await context.newPage();
    view.on('pageerror', error => errors.push(error.message));
    view.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    view.on('response', response => { if (response.status() >= 400) errors.push(response.status() + ' ' + response.url()); });
    view.on('requestfailed', request => {
      if (request.isNavigationRequest()) errors.push(request.failure()?.errorText + ' ' + request.url());
    });
    view.on('request', request => {
      if (!request.url().startsWith(base)) errors.push('Solicitud externa ' + request.url());
    });
    return { context, view };
  }

  const position = view => view.locator('[data-spot-position]').textContent();
  const advance = view => view.getByRole('button', { name: 'Destacado siguiente' });
  const settled = view => view.waitForFunction(() => !document.querySelector('.showcase').hasAttribute('data-changing'));
  const visualLayers = view => view.locator('.showcase').evaluate(element =>
    ['.showcase-background', '.showcase-frames'].map(selector => element.querySelector(selector).children.length)
  );
  const transform = view => view.locator('.showcase-background').evaluate(element => getComputedStyle(element).transform);
  const physicalPress = (button, mobile) => mobile ? button.tap() : button.click();

  for (const width of sizes) {
    for (const colorScheme of themes) {
      const mobile = width <= 768;
      const { view, context } = await open({
        viewport: { width, height: 760 }, hasTouch: mobile, isMobile: mobile, colorScheme,
      });
      try {
        await view.goto(home);
        await view.evaluate(() => document.fonts.ready);
        const controls = view.locator('.showcase-controls');
        const actions = view.locator('.showcase-actions');
        const geometry = () => Promise.all([controls, actions].map(locator => locator.evaluate(element => {
          const { x, y, width } = element.getBoundingClientRect();
          return [x, y + scrollY, width];
        })));
        const first = await geometry();
        for (let index = 2; index <= 4; index++) {
          await advance(view).focus();
          await view.keyboard.press('ArrowRight');
          await settled(view);
          assert(await position(view) === index + ' / 4', 'Control por teclado en ' + width);
          assert(JSON.stringify(first) === JSON.stringify(await geometry()), 'Reserva de espacio en ' + width + ' ' + colorScheme);
          assert(await advance(view).evaluate(button => document.activeElement === button &&
            getComputedStyle(button).outlineStyle !== 'none'), 'Foco visible en carrusel');
        }
        assert(await view.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth), 'Sin desborde en ' + width);
        assert(await view.locator('.showcase-link:visible').count() === 1, 'Un único acceso al destacado');
        assert((await visualLayers(view)).every(count => count === 1), 'Capas únicas tras cambios por teclado');
      } finally { await context.close(); }
    }
  }

  const { view, context } = await open({ viewport: { width: 1440, height: 600 } });
  try {
    await view.goto(home);
    await view.evaluate(() => scrollTo(0, 240));
    await view.waitForFunction(() => document.querySelector('.showcase-background').style.transform !== '');
    const moved = await transform(view);
    await view.waitForFunction(() => document.querySelector('.global-header').hasAttribute('data-scrolled'));
    const header = await view.locator('.global-header').evaluate(element => ({
      y: element.getBoundingClientRect().y,
      blur: getComputedStyle(element, '::before').backdropFilter,
      foreground: getComputedStyle(element).filter,
    }));
    assert(header.y === 0 && header.blur === 'blur(8px)' && header.foreground === 'none', 'Fondo de encabezado fijo');
    await view.getByRole('searchbox').fill('Windows');
    assert(await view.locator('.searchResults:visible').evaluate(element => getComputedStyle(element).backdropFilter) === 'blur(4px)', 'Fondo de sugerencias');
    await view.keyboard.press('Escape');
    assert(!await view.locator('.searchResults').isVisible(), 'Escape cierra sugerencias');

    await view.evaluate(() => scrollTo(0, 120));
    const nextArt = await view.locator('#showcase-data').evaluate(element =>
      new URL(JSON.parse(element.textContent)[1].image, location.href).href
    );
    let release;
    let requested;
    const held = new Promise(resolve => { release = resolve; });
    const loading = new Promise(resolve => { requested = resolve; });
    await view.route(nextArt, async route => {
      requested();
      await held;
      await route.continue();
    }, { times: 1 });
    await advance(view).dispatchEvent('click', { detail: 1 });
    await loading;
    try {
      assert(await position(view) === '1 / 4' && (await visualLayers(view)).every(count => count === 1),
        'El destacado actual permanece visible hasta preparar la imagen');
    } finally {
      release();
    }
    await view.waitForFunction(() => document.querySelectorAll('.showcase-frame').length === 2);
    const fading = await view.locator('.showcase').evaluate(element => {
      const animated = element.getAnimations({ subtree: true });
      return animated.length === 3 && animated.every(animation =>
        animation.effect.getTiming().duration === 400 &&
        animation.effect.getKeyframes().every(frame => 'opacity' in frame)
      );
    });
    assert(fading && (await visualLayers(view)).every(count => count === 2), 'Fundido de imagen y acento de 400 ms');
    const paused = await transform(view);
    await view.evaluate(() => scrollTo(0, 290));
    await view.evaluate(() => new Promise(requestAnimationFrame));
    assert(await transform(view) === paused, 'Paralaje pausado durante el fundido');
    for (let i = 0; i < 3; i++) await advance(view).dispatchEvent('click', { detail: 1 });
    await settled(view);
    assert(await position(view) === '1 / 4' && (await visualLayers(view)).every(count => count === 1), 'Gana la última pulsación y elimina capas');
    assert(await transform(view) !== moved, 'El paralaje sigue el desplazamiento');
    await view.setViewportSize({ width: 1440, height: 300 });
    await view.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await view.waitForFunction(() => !document.querySelector('.showcase-background').style.transform);
    await view.setViewportSize({ width: 1440, height: 600 });
    await view.evaluate(() => scrollTo(0, 170));
    await view.waitForFunction(() => document.querySelector('.showcase-background').style.transform);
    await advance(view).dispatchEvent('click', { detail: 1 });
    await view.waitForFunction(() => document.querySelectorAll('.showcase-frame').length === 2);
    await advance(view).dispatchEvent('click', { detail: 1 });
    await view.emulateMedia({ reducedMotion: 'reduce' });
    await settled(view);
    assert(await position(view) === '3 / 4' && (await visualLayers(view)).every(count => count === 1), 'Reduce cancela y aplica la selección acumulada');
    assert(await transform(view) === 'none' && await view.evaluate(() => !document.getAnimations().length), 'Reducción de movimiento en caliente');
    await view.emulateMedia({ reducedMotion: 'no-preference' });
    await view.waitForFunction(() => document.querySelector('.showcase-background').style.transform);
    await advance(view).dispatchEvent('click', { detail: 1 });
    await view.waitForFunction(() => document.querySelectorAll('.showcase-frame').length === 2);
    const featuredLink = view.locator('.showcase-link');
    const featuredPath = await featuredLink.evaluate(link => link.href);
    await Promise.all([view.waitForURL(featuredPath), featuredLink.click()]);
    await view.goBack();
    await settled(view);
    assert((await visualLayers(view)).every(count => count === 1), 'Navegación durante el fundido y retorno sin capas');
    await view.goto(base + 'index.html');
    assert(await view.getByRole('link', { name: 'Ver demostración' }).isVisible(), 'Portada pública');
    await view.getByRole('link', { name: 'Ver demostración' }).click();
    assert(await view.locator('.product-card').count() === 3, 'Demostración pública disponible');
  } finally { await context.close(); }

  for (const mobile of [false, true]) {
    const viewport = mobile ? { width: 390, height: 800 } : { width: 1440, height: 900 };
    const { view, context } = await open({ viewport, hasTouch: mobile, isMobile: mobile, colorScheme: mobile ? 'dark' : 'light' });
    try {
      await view.goto(home);
      if (mobile) {
        await view.evaluate(() => scrollTo(0, 240));
        assert(await transform(view) === 'none', 'Sin paralaje táctil');
        const search = view.locator('.search-toggle');
        await search.tap();
        await view.getByRole('searchbox').fill('Office');
        assert(await view.locator('.searchResults').isVisible(), 'Buscador táctil abierto');
        await view.keyboard.press('Escape');
        await view.keyboard.press('Escape');
        assert(await search.getAttribute('aria-expanded') === 'false' &&
          await search.evaluate(button => document.activeElement === button), 'Cierre táctil con foco devuelto');
      }
      const list = catalog + '?orden=desc';
      await view.goto(list);
      const card = view.locator('[data-product="ccleaner-pro"]');
      const link = card.locator('[data-detail]');
      const art = card.locator('img');
      await link.scrollIntoViewIfNeeded();
      const fixedGeometry = () => card.locator('.card-content, [data-favorite]').evaluateAll(nodes =>
        nodes.map(node => node.getBoundingClientRect().toJSON())
      );
      const before = await fixedGeometry();
      if (!mobile) {
        await link.hover();
        await view.waitForFunction(() => getComputedStyle(document.querySelector('[data-product="ccleaner-pro"] img')).transform === 'matrix(1.03, 0, 0, 1.03, 0, 0)');
        assert(await art.evaluate(img => getComputedStyle(img).transitionDuration) === '0.24s', 'Ampliación 103 % en 240 ms');
        assert(JSON.stringify(before) === JSON.stringify(await fixedGeometry()), 'Nombre, precio y corazón inmóviles');
        await link.evaluate(anchor => anchor.target = '_blank');
        const popup = context.waitForEvent('page', { timeout: 8000 });
        await link.click();
        const tab = await popup;
        await tab.waitForLoadState();
        assert(tab.url().includes('/ccleaner-pro/') && view.url() === list, 'Enlace HTML abre otra pestaña');
        await tab.close();
        await link.evaluate(anchor => anchor.removeAttribute('target'));
      } else {
        assert(await art.evaluate(img => getComputedStyle(img).transform) === 'none', 'Sin ampliación táctil');
      }
      for (let pass = 0; pass < 3; pass++) {
        await link.scrollIntoViewIfNeeded();
        const scroll = await view.evaluate(() => scrollY);
        await Promise.all([view.waitForURL(/\/ccleaner-pro\//), physicalPress(link, mobile)]);
        assert(await view.locator('.detail-art').isVisible(), 'Ficha al primer gesto en ' + viewport.width);
        await view.goBack();
        await view.waitForFunction(() => document.activeElement?.closest('[data-product]')?.dataset.product === 'ccleaner-pro');
        assert(view.url() === list, 'Atrás conserva listado');
        assert(Math.abs((await view.evaluate(() => scrollY)) - scroll) <= 1, 'Atrás conserva la posición');
        await view.goForward();
        assert(view.url().includes('/ccleaner-pro/'), 'Adelante conserva ficha');
        await Promise.all([view.waitForURL(list), view.locator('[data-back]').click()]);
        assert(view.url() === list, 'Enlace de retorno conserva el orden después de Adelante');
        await view.waitForFunction(() => document.activeElement?.closest('[data-product]')?.dataset.product === 'ccleaner-pro');
      }
      const direct = fixture + 'catalogo/windows/windows-11-pro/index.html?variante=retail';
      await view.goto(direct);
      await view.reload();
      assert(await view.locator('[data-total]').textContent() === '15,00 USD', 'Enlace directo y recarga de Retail');
      assert(await view.locator('.detail-art').evaluate(element => getComputedStyle(element).animationDuration) === '0.17s', 'Entrada de ficha por opacidad');
      await view.emulateMedia({ reducedMotion: 'reduce' });
      assert(await view.evaluate(() => document.getAnimations().length === 0), 'Ficha estática con movimiento reducido');
    } finally { await context.close(); }
  }

  assert(!errors.length, JSON.stringify(errors));
  return { anchos: sizes, temas: themes, historial: '3 idas y vueltas por perfil', errores: errors.length };
}
