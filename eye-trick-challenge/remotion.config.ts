import {Config} from '@remotion/cli/config';
import fs from 'fs';

Config.setEntryPoint('./src/index.ts');
Config.setVideoImageFormat('png'); // PNG frames -> standard yuv420p (not full-range yuvj420p)
Config.setOverwriteOutput(true);
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setCrf(16);
Config.setMuted(true); // completely silent: no audio stream

// Use the locally installed headless Chromium when present (offline-friendly).
const localShell =
  '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
if (fs.existsSync(localShell)) {
  Config.setBrowserExecutable(localShell);
}
