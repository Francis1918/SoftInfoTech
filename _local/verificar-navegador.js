async (page) => {
  const root = 'http://127.0.0.1:8766/SoftInfoTech/';
  const base = root + 'pruebas/';
  const win = 'catalogo/windows/windows-11-pro/index.html';
  const plan = 'catalogo/seguridad-vpn/ccleaner-pro/index.html';
  const review = 'catalogo/similitud-ia/turnitin/index.html?variante=similitud-ia';
  const assert = (ok, message) => { if (!ok) throw new Error(message); };
  const text = selector => page.locator(selector).textContent();
  const check = async (variant, price) => {
    assert(await page.locator('input[name=variant]:checked').inputValue() === variant, 'Selección ' + variant);
    assert(await text('[data-total]') === price, 'Total ' + price);
  };
  const prepare = async () => {
    await page.locator('[data-confirm]').check();
    await page.locator('[data-draft]').click();
    return page.locator('#draft-text').inputValue();
  };
  const transform = change => async route => {
    const response = await route.fetch();
    const body = (await response.text()).replace(
      /(<script type="application\/json" id="variant-data">)(.+?)(<\/script>)/,
      (_, start, raw, end) => {
        const state = JSON.parse(raw);
        change(state);
        return start + JSON.stringify(state) + end;
      }
    );
    await route.fulfill({ response, body });
  };
  const origin = page.url();
  const errors = [], external = [], httpErrors = [];
  const onError = error => errors.push(error.message);
  const onRequest = request => { if (!request.url().startsWith(root)) external.push(request.url()); };
  const onResponse = response => { if (response.status() >= 400) httpErrors.push(response.url()); };
  page.on('pageerror', onError).on('request', onRequest).on('response', onResponse);
  try {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(base + win + '?variante=retail&precio=1&cantidad=9');
    await check('retail', '15,00 USD');
    assert(page.url().endsWith('?variante=retail'), 'URL canónica');
    const retail = await prepare();
    assert(retail.includes('Retail') && retail.includes('15,00 USD') && !retail.includes('OEM'), 'Borrador Retail');
    await page.reload();
    await check('retail', '15,00 USD');

    await page.goto(base + 'catalogo/index.html?categoria=windows');
    await page.locator('[data-product=windows-11-pro] [data-detail]').click();
    await page.locator('input[value=retail]').check();
    await prepare();
    await page.locator('input[value=oem]').check();
    await check('oem', '5,00 USD');
    assert(!await page.locator('#draft-text').inputValue(), 'Borrador anterior borrado');
    await page.goBack();
    assert(page.url().endsWith('catalogo/index.html?categoria=windows'), 'Atrás vuelve al listado');
    for (const value of ['ajena', '', 'retail&variante=oem', 'retail&variante=retail']) {
      await page.goto(base + win + '?variante=' + value);
      assert(!await page.locator('input[name=variant]:checked').count(), 'Selección inválida ' + value);
      assert(await text('[data-selection]') === 'Selección no disponible', 'Estado inválido visible');
      assert(!await text('[data-total]') && !await page.locator('[data-draft]').isVisible(), 'Bloqueo del total y borrador');
    }

    await page.goto(base + plan + '?variante=1d-1a');
    await check('1d-1a', '9,00 USD');
    await page.locator('input[value="3d-1a"]').check();
    await check('3d-1a', '12,00 USD');
    assert((await prepare()).includes('1 plan para 3 dispositivos durante 1 año a 12,00 USD'), 'Cobertura y precio');
    await page.locator('.quantity input').fill('2');
    await check('3d-1a', '24,00 USD');
    assert((await prepare()).includes('2 planes para 3 dispositivos cada uno'), 'Dos planes');
    for (const value of ['', '0', '-1', '1.5', '3', '9007199254740992']) {
      await page.locator('.quantity input').fill(value);
      assert(!await text('[data-total]') && !await page.locator('[data-draft]').isVisible(), 'Cantidad inválida ' + value);
    }
    const planPattern = '**/pruebas/catalogo/seguridad-vpn/ccleaner-pro/index.html?*';
    const faults = [
      { unit_price_minor: null }, { availability: 'out_of_stock' }, { compatibility: 'incompatible' },
      { catalog_revision: 'vencida' }, { price_valid_until: '2000-01-01' }, { offer_status: 'pending' },
      { discount_minor: 50 }, { discount_minor: 5000 }, { evidence: { rights: false } },
    ];
    for (const fault of faults) {
      await page.route(planPattern, transform(state => Object.assign(state.variants[1], fault)), { times: 1 });
      await page.goto(base + plan + '?variante=3d-1a');
      assert(!await text('[data-total]') && !await page.locator('[data-draft]').isVisible(), JSON.stringify(fault));
    }
    await page.route(planPattern, transform(state => {
      state.variants[1].unit_price_minor = Number.MAX_SAFE_INTEGER;
    }), { times: 1 });
    await page.goto(base + plan + '?variante=3d-1a');
    await page.locator('.quantity input').fill('2');
    assert(!await text('[data-total]') && !await page.locator('[data-draft]').isVisible(), 'Desbordamiento real');

    const search = page.getByRole('searchbox');
    const product = page.locator('[data-product=ccleaner-pro]');
    const link = product.locator('[data-detail]');
    await page.goto(base + 'catalogo/index.html?q=CCleaner&categoria=seguridad-vpn');
    assert(await product.isVisible() && await page.locator('.product-card:visible').count() === 1, 'Filtro y consulta');
    await link.click();
    await page.locator('input[value="3d-1a"]').check();
    await page.reload();
    await page.getByRole('link', { name: 'Volver a resultados' }).click();
    await page.waitForFunction(() => document.activeElement?.closest('[data-product]')?.dataset.product === 'ccleaner-pro');
    assert(await search.inputValue() === 'CCleaner', 'Consulta restaurada');
    await page.locator('[data-category=windows]').click();
    await page.getByRole('heading', { name: 'No encontramos resultados' }).waitFor();
    assert(page.url().includes('q=CCleaner') && page.url().includes('categoria=windows'), 'Filtro conserva consulta');
    await page.getByRole('link', { name: 'Todas las categorías' }).click();
    await product.waitFor();
    await search.fill('r');
    await page.getByText('Escribe al menos dos caracteres para buscar.').first().waitFor();
    await search.fill('Retail');
    await page.locator('.searchResults a').filter({ hasText: 'Windows 11 Pro' }).click();
    await page.waitForURL('**/windows-11-pro/index.html?variante=retail');
    await page.goto(base + 'catalogo/index.html?q=Windows');
    assert(await page.locator('.product-card:visible').count() === 6, 'Búsqueda genérica');

    await page.goto(base + 'catalogo/index.html?q=Turnitin&categoria=similitud-ia');
    assert(await page.locator('.product-card:visible').count() === 0 &&
      !await page.locator('[data-category=similitud-ia]').count(), 'Exclusión de revisiones en B');
    await page.goto(base + review);
    assert(await page.getByRole('heading', { name: 'Servicio no disponible' }).isVisible(), 'Ruta heredada B');
    await page.goto(root + 'pruebas-bloqueo/' + win + '?variante=retail');
    assert(!await page.locator('input[value=retail]').count() &&
      !await page.locator('input[name=variant]:checked').count(), 'Retail retirada sin activar OEM');
    await page.goto(root + 'pruebas-privacidad/' + review);
    assert(await page.getByRole('heading', { name: 'Servicio no disponible' }).isVisible(), 'Indexación sin verificar');

    const sample = root + 'pruebas-revision/';
    await page.goto(sample + review);
    assert(await text('[data-total]') === '4,50 USD' && (await prepare()).includes('Similitud + IA'), 'Revisión con signo +');
    await page.goto(sample + 'catalogo/index.html');
    const index = await page.locator('#search-data').evaluate(el => JSON.parse(el.textContent).items);
    assert(index.length === 30 && new Set(index.map(row => row.url)).size === 21, 'Inventario');
    const normalOrder = new Map();
    for (const reverse of [false, true]) {
      const pattern = '**/pruebas-revision/catalogo/*/*/index.html?*';
      if (reverse) {
        await page.route(pattern, transform(state => state.variants.reverse()));
      }
      for (const item of index) {
        const detailUrl = new URL(item.url, sample + 'catalogo/index.html');
        detailUrl.searchParams.set('variante', item.slug);
        await page.goto(detailUrl.href);
        const data = await page.locator('#variant-data').evaluate(el => JSON.parse(el.textContent));
        const row = data.variants.find(v => v.variant_slug === item.slug);
        assert(row.variant_id === item.id + '.' + item.slug && row.catalog_revision === 'referencia-1', 'Identidad estable');
        const order = data.variants.map(option => option.variant_slug);
        if (reverse) assert(order.join(',') === [...normalOrder.get(item.id)].reverse().join(','), 'Orden invertido');
        else normalOrder.set(item.id, order);
        const price = (row.unit_price_minor / 100).toFixed(2).replace('.', ',') + ' USD';
        await check(item.slug, price);
        const message = await prepare();
        assert(message.includes(item.label) && message.includes(price), 'Borrador de ' + item.id);
      }
      if (reverse) await page.unroute(pattern);
    }

    const staticContext = await page.context().browser().newContext({
      javaScriptEnabled: false, viewport: { width: 360, height: 760 },
    });
    try {
      const staticPage = await staticContext.newPage();
      await staticPage.goto(root);
      await staticPage.getByRole('link', { name: 'Ver demostración' }).click();
      assert(await staticPage.locator('.product-card').count() === 3, 'Demostración sin JS');
      assert(!await staticPage.locator('form, textarea, a[href^=http]').count(), 'Sin captación');
      await staticPage.goto(root + win + '?variante=retail');
      assert(await staticPage.getByRole('heading', { name: 'Producto no disponible' }).isVisible(), 'Ficha pública bloqueada');
      await staticPage.goto(base + 'catalogo/index.html');
      await staticPage.locator('.filters').getByRole('link', { name: 'Windows', exact: true }).click();
      await staticPage.locator('[data-product=windows-11-pro] [data-detail]').click();
      assert(await staticPage.locator('input[name=variant]:disabled').count() === 2 &&
        !await staticPage.locator('[data-draft]').isVisible(), 'Ficha de prueba sin JS');
    } finally {
      await staticContext.close();
    }

    const privateResponse = await page.request.get(root + '_local/referencias.json');
    assert(privateResponse.status() === 404, 'El inventario queda fuera de la vista pública');
    assert(!errors.length && !external.length && !httpErrors.length, JSON.stringify({ errors, external, httpErrors }));
    return { variantes: index.length, rutas: 21, ordenInverso: true, borradorRetail: retail,
      errores: errors.length, solicitudesExternas: external.length, erroresHTTP: httpErrors.length };
  } finally {
    page.off('pageerror', onError).off('request', onRequest).off('response', onResponse);
    if (origin.startsWith(root)) await page.goto(origin);
  }
}
