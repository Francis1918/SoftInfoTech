async (page) => {
  const browser = page.context().browser();
  const root = 'http://127.0.0.1:8766/SoftInfoTech/';
  const complete = root + 'pruebas-revision/';
  const windows = complete + 'catalogo/windows/windows-11-pro/index.html?variante=retail';
  const reviews = complete + 'catalogo/similitud-ia/index.html';
  const shots = '_local/capturas/e11.6/';
  const assert = (value, message) => { if (!value) throw new Error(message); };
  const errors = [];
  const requests = [];
  const contrast = [];
  const results = [];
  const paths = [
    ['portada', complete + 'index.html'],
    ['catalogo', complete + 'catalogo/index.html'],
    ['revisiones', reviews],
    ['windows', windows],
  ];

  for (const width of [320, 360, 390, 768, 1440]) {
    for (const theme of ['light', 'dark']) {
      const mobile = width < 768;
      const context = await browser.newContext({
        viewport: { width, height: mobile ? 800 : 900 },
        hasTouch: mobile, isMobile: mobile, colorScheme: theme, reducedMotion: 'reduce',
      });
      try {
        const view = await context.newPage();
        view.on('pageerror', error => errors.push(error.message));
        view.on('request', request => { if (!request.url().startsWith(root)) requests.push(request.url()); });
        view.on('response', response => { if (response.status() >= 400) errors.push(response.url()); });
        for (const [name, url] of paths) {
          await view.goto(url);
          const geometry = await view.evaluate(async () => {
            await document.fonts.ready;
            const rect = element => element.getBoundingClientRect();
            const color = (element, property) => getComputedStyle(element)[property];
            const visible = [...document.querySelectorAll('.product-card:not([hidden]) img, .hero-visual img, .detail-art img')]
              .filter(image => rect(image).top < innerHeight && image.getClientRects().length);
            await Promise.all(visible.map(image => image.decode()));
            const bodyBackground = color(document.body, 'backgroundColor');
            const button = document.querySelector('.hero-actions .cta, [data-intent="buy"], .card-content .more');
            const secondary = document.querySelector('[data-intent="ask"]');
            const heroCopy = document.querySelector('.hero-copy p');
            const muted = document.querySelector('.intro p, .total [data-breakdown]');
            const selected = document.querySelector('.variant-choice:has(input:checked)');
            const surface = selected?.closest('.detail')?.querySelector('.total');
            const panels = document.querySelectorAll('.card-art, .hero-visual, .detail-art');
            const ratios = [];
            function compare(foreground, background) {
              const luminance = css => {
                const rgb = css.match(/[\d.]+/g).slice(0, 3).map(n => Number(n) / 255)
                  .map(n => n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4);
                return .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];
              };
              const sorted = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
              ratios.push((sorted[0] + .05) / (sorted[1] + .05));
            }
            compare(color(document.body, 'color'), bodyBackground);
            if (heroCopy) compare(color(heroCopy, 'color'), color(heroCopy.closest('.hero'), 'backgroundColor'));
            if (muted) compare(color(muted, 'color'), surface ? color(surface, 'backgroundColor') : bodyBackground);
            if (button) compare(color(button, 'color'), button.classList.contains('cta') ?
              color(button, 'backgroundColor') : color(button.closest('.product-card'), 'backgroundColor'));
            if (secondary) compare(color(secondary, 'color'), color(secondary, 'backgroundColor'));
            if (selected) compare(color(selected, 'color'), color(selected, 'backgroundColor'));
            const cards = [...document.querySelectorAll('.product-card:not([hidden])')];
            return {
              theme: document.documentElement.dataset.theme,
              client: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth,
              font: ['Manrope', 'DM Sans'].every(name => [...document.fonts].some(font =>
                font.family.includes(name) && font.status === 'loaded')),
              ratios, animation: document.getAnimations().length,
              cards: cards.map(card => ({
                x: rect(card).x, y: rect(card).y, w: rect(card).width,
                price: rect(card.querySelector('.variant-prices')).y, link: rect(card.querySelector('.more')).y,
              })),
              panelWidths: [...panels].filter(panel => panel.getClientRects().length).map(panel => rect(panel).width),
              isLargeTarget: [...document.querySelectorAll('.purchase-buttons button, .stepper button')]
                .every(target => rect(target).width >= 44 && rect(target).height >= 44),
              imageFormats: visible.map(image => ({ source: image.getAttribute('src'), width: image.naturalWidth, height: image.naturalHeight })),
            };
          });
          assert(geometry.theme === theme && geometry.font, name + ' tema y fuente ' + JSON.stringify(geometry));
          assert(geometry.client === geometry.scroll, name + ' desborde ' + JSON.stringify(geometry));
          assert(geometry.animation === 0, name + ' reducción de movimiento');
          assert(geometry.ratios.every(ratio => ratio >= 4.5), name + ' contraste ' + geometry.ratios);
          assert(geometry.panelWidths.every(size => size > 0 && size <= geometry.client), name + ' dimensión de imagen');
          contrast.push(...geometry.ratios);
          results.push({ name, width, theme });
          if (name === 'revisiones') {
            assert(geometry.cards.length === 3, 'Tres servicios documentales');
            const { cards } = geometry;
            if (width === 1440) assert(cards.every(card => ['y', 'w', 'price', 'link'].every(
              key => Math.abs(card[key] - cards[0][key]) < .5
            )), 'Tarjetas, precios y enlaces alineados');
            if (mobile) assert(cards[0].y === cards[1].y && cards[0].x !== cards[1].x &&
              cards[2].y > cards[1].y && cards.every(card => Math.abs(card.w - cards[0].w) < .5), 'Dos tarjetas por fila');
          }
          if (name === 'windows') {
            assert(geometry.isLargeTarget, 'Controles de al menos 44 px');
            const bar = view.locator('.purchase-bar');
            if (mobile) {
              await view.setViewportSize({ width, height: 550 });
              await view.evaluate(() => scrollTo(0, 0));
              await view.waitForFunction(() => document.querySelector('.purchase-bar').hasAttribute('data-fixed'));
              const bounds = await bar.boundingBox();
              assert(Math.abs(bounds.y + bounds.height - 550) < 1, 'Barra al pie');
              if (width === 390) await view.screenshot({ path: shots + 'barra-390-' + theme + '.png' });
              await view.locator('#quantity').focus();
              await view.waitForFunction(() => !document.querySelector('.purchase-bar').hasAttribute('data-fixed'));
              await view.locator('#quantity').blur();
              await view.setViewportSize({ width, height: 800 });
              await view.locator('.total').evaluate(total => total.scrollIntoView({ block: 'center' }));
              await view.waitForFunction(() => !document.querySelector('.purchase-bar').hasAttribute('data-fixed'));
            } else {
              assert(await bar.getAttribute('data-fixed') === null, 'Acciones en línea en escritorio');
            }
            await view.locator('input[value=retail]').focus();
            await view.keyboard.press('ArrowUp');
            assert(await view.locator('[data-total]').textContent() === '5,00 USD', 'Cambio con teclado');
            assert(await view.locator('.variant-choice:has(input:focus-visible)').count() === 1, 'Foco visible');
            await view.keyboard.press('ArrowDown');
            assert(await view.locator('[data-total]').textContent() === '15,00 USD', 'Retail con teclado');
            await view.locator('.details-info summary').first().focus();
            await view.keyboard.press('Enter');
            assert(await view.locator('.details-info details[open]').count() === 1, 'Acordeón por teclado');
            await view.locator('.details-info summary').first().press('Enter');
            await view.evaluate(() => document.activeElement.blur());
            if (mobile) {
              await view.locator('.total').evaluate(total => total.scrollIntoView({ block: 'center' }));
              await view.waitForFunction(() => !document.querySelector('.purchase-bar').hasAttribute('data-fixed'));
            }
          }
          const capture = { portada: 'inicio', catalogo: 'catalogo', windows: 'ficha' }[name];
          if (capture) {
            await view.evaluate(() => scrollTo(0, 0));
            await view.screenshot({ path: shots + 'despues-' + capture + '-' + width + '-' + theme + '.png' });
          } else if ([390, 1440].includes(width) && theme === 'dark') {
            await view.locator('.product-card:not([hidden]) img').evaluateAll(async images => {
              for (const image of images) {
                image.scrollIntoView({ block: 'center' });
                await image.decode();
              }
              scrollTo(0, 0);
            });
            await view.screenshot({ path: shots + 'revisiones-' + width + '-' + theme + '.png', fullPage: true });
          }
        }
      } finally {
        await context.close();
      }
    }
  }
  assert(!errors.length && !requests.length, JSON.stringify({ errors, requests }));
  return { comprobaciones: results.length, contrasteMinimo: Math.min(...contrast).toFixed(2), errores: errors.length, solicitudesExternas: requests.length };
}
