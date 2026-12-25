async page => {
  const browser = page.context().browser();
  const url = 'http://127.0.0.1:8771/SoftInfoTech/pruebas-revision/index.html';
  const folder = '_local/capturas/e11.8/';
  const results = [];
  for (const width of [390, 1440]) {
    const mobile = width === 390;
    const height = mobile ? 800 : 900;
    const name = mobile ? 'movil' : 'escritorio';
    const context = await browser.newContext({
      viewport: { width, height }, hasTouch: mobile, isMobile: mobile,
      colorScheme: mobile ? 'dark' : 'light', acceptDownloads: true,
    });
    try {
      const view = await context.newPage();
      await view.goto(url);
      await view.locator('.showcase-image img').evaluate(image => image.decode());
      const cdp = await context.newCDPSession(view);
      const frames = [];
      cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
        frames.push({ data, t: metadata.timestamp * 1000 });
        cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
      });
      await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80, everyNthFrame: 2 });
      await view.waitForTimeout(500);
      await view.getByRole('button', { name: 'Destacado siguiente' }).click();
      await view.waitForTimeout(700);
      if (mobile) await view.getByRole('button', { name: 'Menú', exact: true }).tap();
      await view.locator('#principal [data-catalog-nav]').click();
      await view.waitForTimeout(600);
      await view.locator('.filters [data-category=windows]').click();
      await view.waitForTimeout(600);
      await view.locator('.filters [data-category=office]').click();
      await view.waitForTimeout(650);
      await view.locator('[data-product=office-2024] [data-detail]').click();
      await view.locator('.detail-art img').evaluate(image => image.decode());
      await view.waitForTimeout(650);
      await view.goBack();
      await view.locator('[data-product=office-2024] [data-detail]:focus').waitFor();
      await view.waitForTimeout(500);
      await view.screenshot({ path: folder + 'retorno-' + name + '.png' });
      await view.waitForTimeout(350);
      await cdp.send('Page.stopScreencast');
      if (frames.length < 4) throw new Error('Fotogramas insuficientes en ' + name);
      const encoder = await context.newPage();
      const duration = await encoder.evaluate(async ({ frames, width, height }) => {
        const surface = document.createElement('canvas');
        surface.width = width;
        surface.height = height;
        const draw = surface.getContext('2d');
        const images = await Promise.all(frames.map(async frame => {
          const image = new Image();
          image.src = 'data:image/jpeg;base64,' + frame.data;
          await image.decode();
          return image;
        }));
        const stream = surface.captureStream(0);
        const track = stream.getVideoTracks()[0];
        const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp8', videoBitsPerSecond: 2500000 });
        const chunks = [];
        recorder.ondataavailable = event => chunks.push(event.data);
        recorder.start();
        const start = performance.now();
        const duration = frames.at(-1).t - frames[0].t + 850;
        let index = 0;
        await new Promise(resolve => {
          function tick(now) {
            const elapsed = now - start;
            while (index + 1 < frames.length && frames[index + 1].t - frames[0].t <= elapsed) index++;
            draw.drawImage(images[index], 0, 0, width, height);
            track.requestFrame();
            if (elapsed < duration) requestAnimationFrame(tick);
            else resolve();
          }
          requestAnimationFrame(tick);
        });
        await new Promise(resolve => { recorder.onstop = resolve; recorder.stop(); });
        track.stop();
        const link = document.createElement('a');
        link.href = URL.createObjectURL(new Blob(chunks, { type: 'video/webm' }));
        link.download = 'recorrido.webm';
        link.textContent = 'Descargar';
        document.body.append(link);
        return Math.round(duration);
      }, { frames, width, height });
      const downloadPromise = encoder.waitForEvent('download');
      await encoder.getByRole('link', { name: 'Descargar' }).click();
      const download = await downloadPromise;
      await download.saveAs(folder + 'recorrido-' + name + '.webm');
      results.push({ name, frames: frames.length, duration });
    } finally { await context.close(); }
  }
  return results;
}
