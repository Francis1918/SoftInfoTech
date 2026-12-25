async page => {
  const browser = page.context().browser();
  const base = 'http://127.0.0.1:8771/SoftInfoTech/';
  const home = base + 'pruebas-revision/index.html';
  const evidence = '_local/capturas/e11.8/';
  const checks = [];
  function check(condition, label) {
    if (!condition) throw new Error(label);
    checks.push(label);
  }
  async function count(view, total) {
    await view.locator('[data-results]').filter({ hasText: new RegExp('^' + total + ' resultados?(?:$| para)') }).waitFor();
    check(await view.locator('.product-card:visible').count() === total, 'Resultados visibles: ' + total);
  }
  for (const width of [320, 360, 390, 768, 1440]) {
    for (const theme of ['light', 'dark']) {
      const mobile = width < 821;
      const context = await browser.newContext({
        viewport: { width, height: width === 1440 ? 1000 : 960 }, colorScheme: theme,
        hasTouch: mobile, isMobile: mobile,
      });
      const view = await context.newPage();
      const faults = [];
      view.on('pageerror', error => faults.push(error.message));
      view.on('console', message => { if (message.type() === 'error') faults.push(message.text()); });
      view.on('response', response => { if (response.status() >= 400) faults.push(response.url() + ' ' + response.status()); });
      try {
        await view.goto(home);
        await view.evaluate(() => document.fonts.ready);
        const geometry = () => view.evaluate(() => ({
          width: document.documentElement.scrollWidth, available: document.documentElement.clientWidth,
          theme: document.documentElement.dataset.theme,
          columns: getComputedStyle(document.querySelector('.product-grid')).gridTemplateColumns.split(' ').length,
        }));
        const layout = await geometry();
        check(layout.width === layout.available && layout.theme === theme, width + ' px ' + theme + ' sin desbordamiento');
        if (width === 1440) check(layout.columns === 4, 'Cuatro columnas a 1440 px');
        await count(view, 21);
        if ([390, 1440].includes(width)) {
          const firstRow = await view.locator('.product-card').first().boundingBox();
          const last = await view.locator('.product-card').nth(width === 1440 ? 3 : 1).boundingBox();
          const height = Math.ceil(Math.max(firstRow.y + firstRow.height, last.y + last.height) + 14);
          const viewport = view.viewportSize();
          if (height > viewport.height) await view.setViewportSize({ width, height });
          const firstRowArt = view.locator('.product-card [data-catalog-src]');
          for (let column = 0; column < layout.columns; column++) {
            await firstRowArt.nth(column).waitFor({ state: 'visible' });
            await firstRowArt.nth(column).evaluate(image => image.decode());
          }
          await view.screenshot({
            path: evidence + 'portada-' + width + '-' + theme + '.png', animations: 'disabled',
            clip: { x: 0, y: 0, width, height },
          });
          if (height > viewport.height) await view.setViewportSize(viewport);
        }
        await view.addStyleTag({ content: 'html { font-size: 200% }' });
        const zoom = await geometry();
        check(zoom.width === zoom.available, width + ' px ' + theme + ' con texto al 200 %');
        await view.emulateMedia({ reducedMotion: 'reduce', colorScheme: theme });
        await view.getByRole('button', { name: 'Destacado siguiente' }).focus();
        await view.keyboard.press('ArrowRight');
        await view.getByText('2 / 4', { exact: true }).waitFor();
        check(await view.locator('.showcase-frame').count() === 1, 'Teclado y movimiento reducido ' + width + ' ' + theme);
        check(!faults.length, 'Consola ' + width + ' ' + theme + ' ' + faults.join(', '));
      } finally { await context.close(); }
    }
  }
  const context = await browser.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true });
  const view = await context.newPage();
  try {
    await view.goto(home);
    const cards = view.locator('.product-card');
    const category = view.locator('.filters a');
    const initial = await cards.evaluateAll(items => items.map(item => item.dataset.product));
    const routes = await cards.locator('[data-detail]').evaluateAll(links => links.map(link => link.pathname));
    const index = await view.locator('#search-data').evaluate(node => JSON.parse(node.textContent).items);
    check(new Set(routes).size === 21 && routes.every(route => route.startsWith('/SoftInfoTech/pruebas-revision/catalogo/')), '21 rutas únicas con la ruta base');
    check(new Set(index.map(item => item.id + '.' + item.slug)).size === 30, '30 variantes únicas');
    const variants = new Map();
    for (const item of index) {
      const route = new URL(item.url, home);
      route.searchParams.set('variante', item.slug);
      if (!variants.has(item.id)) variants.set(item.id, []);
      variants.get(item.id).push({ item, url: route.href });
    }
    for (const offers of variants.values()) {
      const response = await context.request.get(offers[0].url);
      const markup = await response.text();
      const config = JSON.parse(markup.match(/id="variant-data">([^<]+)/)[1]);
      check(response.ok() && config.variants.length === offers.length, 'Ficha y variantes ' + offers[0].item.id);
    }
    check(initial.slice(0, 4).join() === 'windows-11-pro,office-2024,avast-ultimate,turnitin', 'Orden de los cuatro destacados');
    check((await category.locator('[data-category-count]').allTextContents()).join() === '21,6,9,3,3', 'Contadores 21, 6, 9, 3 y 3');
    const openMenu = async () => view.getByRole('button', { name: 'Menú', exact: true }).tap();
    await openMenu();
    await view.locator('#principal [data-catalog-nav]').tap();
    check(new URL(view.url()).hash === '#catalogo', 'Catálogo enlaza con #catalogo');
    await view.evaluate(() => { window.catalogDocument = true; });
    await category.filter({ hasText: /^Windows/ }).tap();
    await count(view, 6);
    check(await view.evaluate(() => window.catalogDocument) === true, 'Categoría conserva el documento');
    await view.locator('select[name=orden]').selectOption('desc');
    const prices = await view.locator('.product-card:visible').evaluateAll(products => products.map(card => Number(card.dataset.price)));
    check(prices.every((price, index) => index === 0 || prices[index - 1] >= price), 'El orden elegido prevalece sobre los destacados');
    const selected = view.locator('[data-product="windows-11-pro"]');
    await selected.locator('[data-favorite]').tap();
    await view.locator('.header-favorites').tap();
    await count(view, 1);
    check((await category.locator('[data-category-count]').allTextContents()).join() === '1,1,0,0,0', 'Contadores recalculados para favoritos');
    await view.getByRole('button', { name: 'Buscar productos y servicios' }).tap();
    const input = view.locator('input[type=search]');
    await input.fill('Windwos');
    await input.press('Enter');
    await count(view, 1);
    await view.locator('select[name=orden]').selectOption('asc');
    const saved = new URL(view.url());
    check(saved.hash === '#catalogo' && saved.searchParams.get('q') === 'Windwos' &&
      saved.searchParams.get('favoritos') === '1' && saved.searchParams.get('orden') === 'asc' &&
      saved.searchParams.get('categoria') === 'windows', 'Búsqueda aproximada, favoritos y orden en la URL');
    await view.reload();
    await count(view, 1);
    await selected.locator('[data-detail]').tap();
    await view.waitForURL('**/windows-11-pro/index.html');
    await view.goBack();
    await count(view, 1);
    const recovery = await selected.locator('[data-detail]').evaluate(link => ({
      focus: document.activeElement === link,
      exposed: link.getBoundingClientRect().top >= document.querySelector('.home-catalog .filter-bar').getBoundingClientRect().bottom - 1,
    }));
    check(recovery.focus && recovery.exposed && view.url() === saved.href, 'Atrás recupera estado, foco y posición bajo la barra');
    await view.goForward();
    await view.waitForURL('**/windows-11-pro/index.html');
    await view.locator('[data-back]').tap();
    await count(view, 1);
    await view.locator('[data-reset-catalog]').tap();
    await count(view, 21);
    check((await cards.evaluateAll(items => items.map(item => item.dataset.product))).join() === initial.join(), 'Limpiar restaura el catálogo original');
    await category.filter({ hasText: /^Office/ }).tap();
    await count(view, 9);
    await openMenu();
    await view.locator('#principal [data-home-top]').tap();
    check(await view.evaluate(() => scrollY) === 0 && new URL(view.url()).searchParams.get('categoria') === 'office', 'Inicio vuelve arriba y conserva el filtro');
    await view.goto(base + 'pruebas/index.html#catalogo');
    await count(view, 18);
    check(await view.locator('.filters [data-category="similitud-ia"]').count() === 0, 'Escenario de 18 sin revisiones');
    await view.goto(base + 'index.html');
    check(await view.locator('form, [data-favorite], [data-listing]').count() === 0 &&
      await view.getByRole('link', { name: 'Ver demostración' }).count() === 1, 'Demostración pública sin captación');
    const detailBase = new URL('catalogo/', home);
    for (const [path, option, price] of [
      ['windows/windows-11-pro', 'retail', '15,00 USD'],
      ['windows/windows-11-pro', 'oem', '5,00 USD'],
      ['seguridad-vpn/ccleaner-pro', index.find(item => item.id === 'ccleaner-pro' && item.caption.includes('3 dispositivo')).slug, '12,00 USD'],
      ['similitud-ia/turnitin', 'similitud-ia', '4,50 USD'],
      ['similitud-ia/drillbit', 'similitud-ia', '3,75 USD'],
      ['similitud-ia/ithenticate', 'similitud', '2,00 USD'],
    ]) {
      const target = new URL(path + '/index.html', detailBase);
      target.searchParams.set('variante', option);
      await view.goto(target.href);
      const total = view.locator('[data-total]');
      await total.filter({ hasText: price }).waitFor();
      check(await view.locator('input[name=variant]:checked').inputValue() === option, path + ' · ' + option + ' · ' + price);
      if (path.endsWith('ccleaner-pro')) {
        await view.getByRole('button', { name: 'Aumentar cantidad' }).tap();
        await total.filter({ hasText: '24,00 USD' }).waitFor();
        check(await view.locator('#quantity').inputValue() === '2', 'Dos planes CCleaner · 24,00 USD');
      }
      for (const intent of ['buy', 'ask']) {
        await view.locator('[data-intent=' + intent + ']').tap();
        const dialog = view.getByRole('dialog');
        await dialog.waitFor();
        check((await dialog.locator('textarea').inputValue()).includes(path.endsWith('ccleaner-pro') ? '24,00 USD' : price),
          path + ' · borrador ' + intent);
        await dialog.getByRole('button', { name: 'Cerrar borrador' }).tap();
      }
      await view.locator('.details-info summary').first().tap();
      check(await view.locator('.details-info details[open]').count() === 1, 'Acordeón ' + path);
    }
  } finally { await context.close(); }
  const noScript = await browser.newContext({ javaScriptEnabled: false });
  try {
    const view = await noScript.newPage();
    await view.goto(home + '#catalogo');
    check(await view.locator('.product-card:visible').count() === 21, 'Portada completa sin JavaScript');
    await view.locator('.filters [data-category="windows"]').click();
    await view.waitForURL('**/catalogo/windows/index.html');
    check(await view.locator('.product-card:visible').count() === 6, 'Categoría independiente sin JavaScript');
  } finally { await noScript.close(); }
  return { total: checks.length, checks };
}
