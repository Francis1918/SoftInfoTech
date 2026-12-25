async page => {
  const browser = page.context().browser();
  const result = [];
  for (const width of [390, 1440]) {
    for (let run = 0; run < 3; run++) {
      for (const port of run % 2 ? [8768, 8767] : [8767, 8768]) {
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
          await view.addInitScript(() => {
            const entries = window.motionMeasurements = { shifts: [], tasks: [], frames: [] };
            for (const [type, key] of [['layout-shift', 'shifts'], ['longtask', 'tasks']]) {
              new PerformanceObserver(list => {
                entries[key].push(...list.getEntries().map(entry => ({
                  t: entry.startTime, value: entry.value ?? entry.duration, input: entry.hadRecentInput ?? false,
                })));
              }).observe({ type, buffered: true });
            }
          });
          const url = 'http://127.0.0.1:' + port + '/SoftInfoTech/pruebas-revision/index.html';
          await view.goto(url);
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
          await view.evaluate(() => scrollTo({ top: 0, behavior: 'smooth' }));
          await view.waitForTimeout(370);
          await (mobile ? next.tap() : next.click());
          await view.waitForTimeout(500);
          const measured = await view.evaluate(() => {
            const { frames, shifts, tasks, start } = window.motionMeasurements;
            const p95 = [...frames].sort((a, b) => a - b)[Math.ceil(frames.length * .95) - 1];
            const sum = entries => Number(entries.reduce((total, entry) => total + entry.value, 0).toFixed(4));
            return {
              frames: frames.length, p95: Number(p95.toFixed(1)), longestFrame: Number(Math.max(...frames).toFixed(1)),
              shift: sum(shifts.filter(entry => !entry.input)),
              shiftWithInput: sum(shifts.filter(entry => entry.input)),
              longTasks: tasks.map(entry => ({ ms: entry.value, duringExercise: entry.t >= start })),
              fcp: Math.round(performance.getEntriesByName('first-contentful-paint')[0].startTime),
            };
          });
          result.push({ width, run: run + 1, version: port === 8767 ? 'E11.6' : 'E11.7', ...measured });
        } finally { await context.close(); }
      }
    }
  }
  return { browser: browser.version(), result };
}
