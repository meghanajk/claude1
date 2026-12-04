const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const [,, out, ...times] = process.argv;
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + path.resolve(__dirname, '../' + (process.env.PAGE || 'quiz.html')));
  await p.evaluate(() => document.fonts.ready);
  for (const t of times) {
    await p.evaluate(t => render(t), +t);
    await p.screenshot({ path: `${out}/still_${t}.png` });
  }
  await b.close();
})();
