async page => {
  const browser = page.context().browser();
  const root = 'http://127.0.0.1:8766/SoftInfoTech/';
  const complete = root + 'pruebas-revision/';
  const list = complete + 'catalogo/index.html';
  const software = root + 'pruebas/catalogo/index.html';
  const assert = (value, message) => { if (!value) throw new Error(message); };
  const failures = [];
  const remote = [];
  const fontRequests = [];
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const app = await context.newPage();
  app.on('pageerror', error => failures.push(error.message));
  app.on('console', message => { if (message.type() === 'error') failures.push(message.text()); });
  app.on('response', response => { if (response.status() >= 400) failures.push(response.url()); });
  app.on('request', request => {
    if (request.resourceType() === 'font') fontRequests.push(request.url());
    if (!request.url().startsWith(root)) remote.push(request.url());
  });
  const cards = app.locator('.product-card:visible');
  const card = id => app.locator('[data-product="' + id + '"]');
  const save = id => card(id).locator('[data-favorite]');
  const search = app.getByRole('searchbox');
  const sort = app.getByRole('combobox', { name: 'Ordenar' });
  const favoriteToggle = app.getByRole('button', { name: 'Favoritos', exact: true });
  const currentIds = () => cards.evaluateAll(elements => elements.map(element => element.dataset.product));
  const searchFor = async term => { await search.fill(term); await search.press('Enter'); };
  const faves = async expected => assert(await favoriteToggle.getAttribute('aria-pressed') === String(expected), 'Filtro favoritos');

  try {
    await app.goto(list);
    assert(await cards.count() === 21, 'Inventario completo');
    assert(await card('windows-11-pro').getAttribute('data-price') === '500' &&
      (await card('windows-11-pro').locator('.card-price').innerText()).includes('Desde'), 'Precio mínimo disponible');
    assert((await card('turnitin').locator('.card-mode').innerText()).includes('Similitud + IA') &&
      !(await card('turnitin').locator('.card-price').innerText()).includes('Desde'), 'Una modalidad');
    await app.evaluate(() => { window.catalogDocument = true; });
    await searchFor('Windwos');
    assert((await currentIds()).length === 6 && (await currentIds()).every(id => id.startsWith('windows-')), 'Transposición Windwos');
    assert(app.url().startsWith(list), 'Consulta ambigua permanece en catálogo');
    await searchFor('Office');
    assert((await currentIds())[0].startsWith('office-'), 'Office prioriza el nombre');
    await searchFor('iThentícate');
    assert((await currentIds()).join() === 'ithenticate', 'Tildes');
    await searchFor('zqxxzx');
    assert(await cards.count() === 0 && await app.getByRole('heading', { name: 'No encontramos resultados' }).isVisible(), 'Sin resultados');
    await app.getByRole('link', { name: 'Limpiar búsqueda' }).click();

    await app.locator('[data-category=windows]').click();
    await sort.selectOption('asc');
    const ascending = await cards.evaluateAll(elements => elements.map(element => Number(element.dataset.price)));
    assert(ascending[0] === 300 && ascending.every((price, index) => !index || price >= ascending[index - 1]), 'Precio ascendente');
    await sort.selectOption('desc');
    const descending = await cards.evaluateAll(elements => elements.map(element => Number(element.dataset.price)));
    assert(descending.every((price, index) => !index || price <= descending[index - 1]), 'Precio descendente');
    await app.goBack();
    assert(await sort.inputValue() === 'asc', 'Atrás recupera el orden');
    await app.goForward();
    assert(await sort.inputValue() === 'desc', 'Adelante recupera el orden');
    await sort.selectOption('az');
    const names = await cards.locator('h2').allTextContents();
    assert(names.join() === [...names].sort(new Intl.Collator('es', { numeric: true, sensitivity: 'base' }).compare).join(), 'Alfabético');
    assert(await app.evaluate(() => window.catalogDocument), 'Filtrar, buscar y ordenar sin recarga');

    await save('windows-11-pro').click();
    assert(app.url().includes('categoria=windows') && await save('windows-11-pro').getAttribute('aria-pressed') === 'true', 'Favorito independiente');
    await app.locator('[data-category=similitud-ia]').click();
    await save('turnitin').click();
    await favoriteToggle.click();
    await faves(true);
    assert((await currentIds()).join() === 'turnitin', 'Favoritos y categoría');
    await app.locator('[data-category=""]').click();
    assert((await currentIds()).length === 2, 'Dos favoritos');
    await app.reload();
    assert((await currentIds()).length === 2 && await save('turnitin').getAttribute('aria-pressed') === 'true', 'Favoritos persisten');
    await sort.selectOption('asc');
    await searchFor('Windwos');
    assert((await currentIds()).join() === 'windows-11-pro', 'Búsqueda aproximada entre favoritos');
    assert(app.url().includes('orden=asc') && app.url().includes('favoritos=1'), 'URL conserva opciones');
    const prior = app.url();
    await card('windows-11-pro').locator('[data-detail]').click();
    await app.getByRole('link', { name: /Volver a resultados/ }).click();
    assert(app.url() === prior, 'Regresar conserva todos los filtros');
    await app.waitForFunction(() => document.activeElement?.closest('[data-product]')?.dataset.product === 'windows-11-pro');
    await app.goto(software + '?favoritos=1');
    assert((await currentIds()).join() === 'windows-11-pro' && !await card('turnitin').count(), 'B excluye favoritos documentales');
    await app.goto(list + '?favoritos=1');
    await save('turnitin').click();
    await save('windows-11-pro').click();
    assert(await app.getByText('Todavía no tienes favoritos.').isVisible() &&
      await app.getByRole('link', { name: 'Volver al catálogo', exact: true }).isVisible(), 'Vacío con retorno');
    await app.getByRole('link', { name: 'Volver al catálogo', exact: true }).click();
    await faves(false);
    assert(await cards.count() === 21, 'Restaurar catálogo desde el vacío');

    for (const width of [360, 1440]) {
      await app.setViewportSize({ width, height: 850 });
      await app.goto(complete + 'index.html');
      await app.evaluate(() => document.fonts.ready);
      const motion = await app.locator('.showcase-image').evaluate(el => [
        getComputedStyle(el.querySelector('img')).animationDuration,
        getComputedStyle(el, '::after').animationDuration,
      ]);
      assert(motion[0] === (width === 1440 ? '0.8s' : '0s') && motion[1] === '0.95s', 'Entrada y reflejo por ancho');
      const region = app.getByRole('group', { name: 'Cambiar destacado' });
      const next = region.getByRole('button', { name: 'Destacado siguiente' });
      const first = await next.boundingBox();
      await next.focus();
      await app.keyboard.press('ArrowRight');
      await app.getByRole('heading', { name: 'Office Professional Plus 2024' }).waitFor();
      await app.waitForFunction(() => !document.querySelector('.showcase-copy').getAnimations().length);
      const second = await next.boundingBox();
      assert(Math.abs(first.y - second.y) < 1 && Math.abs(first.x - second.x) < 1, 'Controles de portada estables en ' + width);
      assert(await next.evaluate(el => el === document.activeElement), 'Carrusel conserva foco');
      await next.click();
      await app.getByRole('heading', { name: 'Avast Ultimate' }).waitFor();
      await next.click();
      await app.getByRole('heading', { name: 'Turnitin' }).waitFor();
      assert((await region.getByRole('status').textContent()).includes('4 de 4'), 'Posición anunciada');
      await next.click();
      await app.getByRole('heading', { name: 'Windows 11 Enterprise' }).waitFor();
      await app.goto(root + 'pruebas/index.html');
      assert(await app.locator('[data-spot-position]').textContent() === '1 / 3', 'Portada B solo software');
    }
    await app.setViewportSize({ width: 1440, height: 900 });
    await app.goto(complete + 'index.html');
    await app.getByRole('link', { name: 'Ver todo el catálogo' }).click();
    await app.waitForURL(list);
    assert(await app.locator('html').evaluate(el => el.hasAttribute('data-from-home')), 'Entrada progresiva con navegación HTML');
    assert(fontRequests.some(url => url.endsWith('/manrope-700.ttf')) &&
      fontRequests.some(url => url.endsWith('/dm-sans-400.ttf')) &&
      fontRequests.every(url => url.startsWith(root) && new URL(url).pathname.includes('/media/')), 'Fuentes locales');
  } finally {
    await context.close();
  }

  const blocked = await browser.newContext({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true });
  try {
    await blocked.addInitScript(() => Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Bloqueado para la prueba', 'SecurityError'); },
    }));
    const mobile = await blocked.newPage();
    mobile.on('pageerror', error => failures.push(error.message));
    await mobile.goto(list);
    const heart = mobile.locator('[data-product="windows-11-pro"] [data-favorite]');
    await heart.tap();
    await mobile.getByRole('button', { name: 'Favoritos', exact: true }).tap();
    assert(await mobile.locator('.product-card:visible').count() === 1, 'Favorito en memoria');
    await heart.tap();
    assert(await mobile.getByText('Todavía no tienes favoritos.').isVisible(), 'Quitar favorito en memoria');
    for (const target of [list, complete + 'catalogo/windows/windows-11-pro/index.html?variante=retail', complete + 'index.html']) {
      await mobile.goto(target);
      await mobile.addStyleTag({ content: ':root { font-size: 200% }' });
      assert(await mobile.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth), 'Texto ampliado sin desborde ' + target);
    }
  } finally { await blocked.close(); }

  const htmlOnly = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  try {
    const mobile = await htmlOnly.newPage();
    await mobile.goto(complete + 'index.html');
    assert(await mobile.getByRole('heading', { name: 'Windows 11 Enterprise' }).isVisible() &&
      !await mobile.locator('.showcase-controls').isVisible(), 'Primer destacado sin JavaScript');
    await mobile.getByRole('link', { name: 'Ver detalle' }).click();
    assert(mobile.url().endsWith('/windows-11-enterprise/index.html?variante=enterprise') &&
      !await mobile.locator('.purchase-slot').isVisible(), 'Enlace de destacado sin JavaScript');
    await mobile.goto(list);
    await mobile.locator('.filters').getByRole('link', { name: 'Revisión de documentos' }).click();
    assert(await mobile.locator('.product-card:visible').count() === 3, 'Categoría documental con HTML');
  } finally { await htmlOnly.close(); }

  assert(!failures.length && !remote.length, JSON.stringify({ failures, remote }));
  return { favoritos: 'persistentes, memoria y exclusión por modo', orden: 'A–Z y precio en ambos sentidos',
    busqueda: 'Windwos, Office, iThentícate y sin resultados', carousel: '360 y 1440 con teclado', ampliacion: '200 %', HTML: true,
    errores: failures.length, solicitudesExternas: remote.length };
}
