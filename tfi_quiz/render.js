// Renders quiz.html frame-by-frame with headless Chromium and pipes JPEG frames to ffmpeg.
// Usage: node render.js video  out.mp4 [fps]
//        node render.js stills  outdir t1 t2 ...
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

(async () => {
  const [mode, out, ...rest] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const HTML = process.env.HTML || 'quiz.html';
  await page.goto('file://' + path.join(__dirname, HTML));
  if (fs.existsSync(path.join(__dirname, 'timeline.json')) && HTML !== 'quiz.html')
    await page.evaluate(tl => window.init(tl), JSON.parse(fs.readFileSync(path.join(__dirname, 'timeline.json'), 'utf8')));
  await page.evaluate(() => document.fonts.ready);
  // warm up every image so src swaps are instant
  await page.evaluate(async () => {
    await Promise.all([1,2,3,4,5].map(i => { const im = new Image(); im.src = `img/q${i}.jpg`; return im.decode(); }));
  });
  const settle = () => page.evaluate(async () => {
    await Promise.all([...document.images].map(i => i.complete ? null : i.decode().catch(() => null)));
  });
  const total = await page.evaluate(() => window.TIMELINE ? window.TIMELINE.T.total : TL.total);

  if (mode === 'stills') {
    fs.mkdirSync(out, { recursive: true });
    for (const ts of rest) {
      await page.evaluate(t => window.render(t), parseFloat(ts));
      await settle();
      await page.screenshot({ path: path.join(out, `t${ts}.png`) });
    }
  } else {
    const fps = parseInt(rest[0] || '30', 10);
    const n = Math.round(total * fps);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(fps), out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = 0; f < n; f++) {
      await page.evaluate(t => window.render(t), f / fps);
      await settle();
      const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 150 === 0) console.log(`frame ${f}/${n}`);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
    console.log('total seconds', total, 'frames', n);
  }
  await browser.close();
})();
