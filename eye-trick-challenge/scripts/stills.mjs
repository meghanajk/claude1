// Render QA stills at key moments: node scripts/stills.mjs [frame ...]
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';

const frames = process.argv.slice(2).length
  ? process.argv.slice(2).map(Number)
  : [20, 60, 140, 240, 350, 465, 575, 690, 800, 915, 1025, 1140, 1250, 1300, 1385, 1430, 1495];
fs.mkdirSync('out/stills', {recursive: true});
for (const f of frames) {
  execFileSync('npx', ['remotion', 'still', 'EyeTrickChallenge', `out/stills/f${String(f).padStart(4, '0')}.png`, `--frame=${f}`, '--log=error'], {stdio: 'inherit'});
  console.log('still', f);
}
