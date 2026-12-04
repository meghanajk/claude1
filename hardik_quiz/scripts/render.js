// env PAGE=sync.html TL=timeline.json to drive the page from a voice-over timeline
// usage: node render.js preview <t1,t2,...> <outdir>   |   node render.js video <out.mp4>
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
(async () => {
  const [mode, a, b] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.resolve(__dirname, '..', process.env.PAGE || 'quiz.html'));
  if (process.env.TL) {               // timeline built from the voice-over analysis
    const tl = JSON.parse(require('fs').readFileSync(process.env.TL, 'utf8'));
    await page.evaluate(tl => { window.TL = tl; window.TOTAL = tl.total; }, tl);
  }
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  const total = await page.evaluate(() => window.TOTAL);
  if (mode === 'cues') { console.log(JSON.stringify({ total, cues: await page.evaluate(() => cues()) })); await browser.close(); return; }
  if (mode === 'preview') {
    for (const t of a.split(',').map(Number)) {
      await page.evaluate(t => render(t), t);
      await page.screenshot({ path: `${b}/f_${t}.png` });
    }
  } else {
    const FPS = 30, N = Math.round(total * FPS);
    const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', a], { stdio: ['pipe', 'ignore', 'inherit'] });
    for (let f = 0; f < N; f++) {
      await page.evaluate(t => render(t), f / FPS);
      const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 300 === 0) process.stderr.write(`frame ${f}/${N}\n`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await browser.close();
})();
