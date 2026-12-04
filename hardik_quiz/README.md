# Hardik Pandya – The Clutch All-Rounder | Telugu quiz Short

- `Hardik_Pandya_Telugu_Quiz_Short.mp4`: 1080×1920, 30 fps, 59 s, with a quiet original music bed, ticks and reveal chime
- `Hardik_Pandya_Telugu_Quiz_Short_no_music.mp4`: ticks and chime only, so you can add a track from the YouTube Shorts / Instagram audio library

Rebuild: `python3 scripts/prep_photos.py && node scripts/render.js cues > work_cues.json && python3 scripts/audio.py work_cues.json && node scripts/render.js video work_video.mp4`, then mux `work_video.mp4` with `work_mix.wav` in ffmpeg.
Layout, text and timing are in `quiz.html`.
