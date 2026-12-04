// Usage: node render.js stills <out_dir> t1 t2 ...   |   node render.js video <out.mp4> [fps]
const { chromium } = require("playwright");
const { spawn } = require("child_process");
const path = require("path");

(async () => {
  const [mode, out, ...rest] = process.argv.slice(2);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const tl = require("fs").readFileSync(path.join(__dirname, "timeline.json"), "utf8");
  await page.addInitScript(`window.TL = ${tl};`);
  await page.goto("file://" + path.join(__dirname, "quiz.html"));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  const dur = await page.evaluate(() => window.DURATION);
  const cues = await page.evaluate(() => window.CUES);
  require("fs").writeFileSync(path.join(__dirname, "cues.json"), JSON.stringify({ duration: dur, ...cues }));

  if (mode === "stills") {
    for (const t of rest) {
      await page.evaluate(t => setTime(t), parseFloat(t));
      await page.screenshot({ path: `${out}/t_${t}.png` });
    }
  } else {
    const fps = parseInt(rest[0] || "30");
    const n = Math.round(dur * fps);
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(fps), "-c:v", "png", "-i", "-",
      "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", out], { stdio: ["pipe", "inherit", "inherit"] });
    for (let f = 0; f < n; f++) {
      await page.evaluate(t => setTime(t), f / fps);
      const buf = await page.screenshot({ type: "png" });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once("drain", r));
      if (f % 300 === 0) console.log(`frame ${f}/${n}`);
    }
    ff.stdin.end();
    await new Promise(r => ff.on("close", r));
  }
  await browser.close();
})();
