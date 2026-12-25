async page => {
  const browser = page.context().browser();
  const comparison = new URL(page.url()).searchParams.has('comparar');
  const versions = comparison ? ['base', 'optimizada', 'integrada'] :
    ['base', 'fundido', 'decodificacion', 'tamano', 'desenfoque'];
  const ports = { optimizada: 8770, integrada: 8771 };
  const result = [];
  for (const width of comparison ? [390, 1440] : [390]) {
    for (let run = 0; run < 3; run++) {
      const sequence = [...versions.slice(run), ...versions.slice(0, run)];
      for (const version of sequence) {
        const mobile = width === 390;
        const context = await browser.newContext({
          viewport: { width, height: 760 }, isMobile: mobile, hasTouch: mobile, colorScheme: 'light',
        });
        const view = await context.newPage();
        const cdp = await context.newCDPSession(view);
        try {
          await cdp.send('Network.enable');
          await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
          await cdp.send('Network.emulateNetworkConditions', {
            offline: false, latency: 40, downloadThroughput: 500000, uploadThroughput: 100000,
          });
          await cdp.send('Emulation.setCPUThrottlingRate', { rate: mobile ? 4 : 1 });
          await view.addInitScript(version => {
            const entries = window.motionMeasurements = { shifts: [], tasks: [], frames: [], decoding: [], fades: 0 };
            for (const [type, key] of [['layout-shift', 'shifts'], ['longtask', 'tasks']]) {
              new PerformanceObserver(list => {
                entries[key].push(...list.getEntries().map(entry => ({
                  t: entry.startTime, value: entry.value ?? entry.duration, input: entry.hadRecentInput ?? false,
                })));
              }).observe({ type, buffered: true });
            }
            const animate = Element.prototype.animate;
            Element.prototype.animate = function(frames, options) {
              if (!this.matches('.showcase-backdrop, .showcase-frame')) return animate.call(this, frames, options);
              entries.fades++;
              return animate.call(this, frames, version === 'fundido' ? { ...options, duration: 0 } : options);
            };
            const decode = HTMLImageElement.prototype.decode;
            HTMLImageElement.prototype.decode = function() {
              const start = performance.now();
              if (version === 'decodificacion' && !this.isConnected) return Promise.resolve();
              return decode.call(this).then(() => {
                if (!this.isConnected) entries.decoding.push(performance.now() - start);
              });
            };
            if (version === 'tamano') {
              const OriginalImage = window.Image;
              window.Image = function(width, height) {
                const image = new OriginalImage(width, height);
                const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
                Object.defineProperty(image, 'src', {
                  get() { return src.get.call(this); },
                  set(value) { src.set.call(this, value.replace('media/', 'media/destacados/')); },
                });
                return image;
              };
            }
          }, version);
          const url = 'http://127.0.0.1:' + (ports[version] ?? 8769) + '/SoftInfoTech/pruebas-revision/index.html';
          await view.goto(url);
          if (version === 'desenfoque') {
            await view.addStyleTag({ content: '.global-header::before { backdrop-filter: none !important; -webkit-backdrop-filter: none !important }' });
          }
          await view.evaluate(async () => {
            await document.fonts.ready;
            await document.querySelector('.showcase-image img').decode();
          });
          await view.waitForTimeout(950);
          await view.evaluate(() => {
            const sample = window.motionMeasurements;
            sample.start = performance.now();
            let previous;
            const tick = now => {
              if (now > sample.start + 1150) return;
              if (previous !== undefined) sample.frames.push(now - previous);
              previous = now;
              requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          });
          const next = view.getByRole('button', { name: 'Destacado siguiente' });
          await (mobile ? next.tap() : next.click());
          await view.evaluate(() => scrollBy({ top: 260, behavior: 'smooth' }));
          await view.waitForTimeout(435);
          await view.evaluate(() => {
            window.motionMeasurements.parallax = !!document.querySelector('.showcase-background').style.transform;
          });
          await view.evaluate(() => scrollTo({ top: 0, behavior: 'smooth' }));
          await view.waitForTimeout(370);
          await (mobile ? next.tap() : next.click());
          await view.waitForTimeout(500);
          const measured = await view.evaluate(() => {
            const { frames, shifts, tasks, start, fades, decoding, parallax } = window.motionMeasurements;
            const p95 = [...frames].sort((a, b) => a - b)[Math.ceil(frames.length * .95) - 1];
            const sum = entries => Number(entries.reduce((total, entry) => total + entry.value, 0).toFixed(4));
            const cards = [...document.querySelectorAll('.product-card')];
            return {
              frames: frames.length, p95: Number(p95.toFixed(1)), longestFrame: Number(Math.max(...frames).toFixed(1)),
              shift: sum(shifts.filter(entry => !entry.input)),
              shiftWithInput: sum(shifts.filter(entry => entry.input)),
              longTasks: tasks.map(entry => ({ ms: entry.value, duringExercise: entry.t >= start })),
              fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0].startTime),
              fades, decoding, parallax: !!parallax,
              activeCardAnimations: cards.flatMap(card => card.getAnimations({ subtree: true })).length,
              heroImages: performance.getEntriesByType('resource').filter(entry => entry.name.includes('.webp'))
                .map(entry => ({ file: new URL(entry.name).pathname.split('/media/').at(-1), start: Math.round(entry.startTime), bytes: entry.encodedBodySize })),
            };
          });
          result.push({ width, run: run + 1, version, ...measured });
        } finally { await context.close(); }
      }
    }
  }
  const summary = [];
  for (const width of new Set(result.map(item => item.width))) {
    for (const version of versions) {
      const runs = result.filter(item => item.width === width && item.version === version);
      summary.push({
        width, version, p95: runs.map(item => item.p95).sort((a, b) => a - b)[1],
        max: Math.max(...runs.map(item => item.longestFrame)),
        tasks: runs.flatMap(item => item.longTasks).filter(task => task.duringExercise).length,
        parallax: runs.some(item => item.parallax),
      });
    }
  }
  return { browser: browser.version(), summary, result };
}
