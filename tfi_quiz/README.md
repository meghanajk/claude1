# TFI Character Quiz – YouTube Shorts / Reels

Final video: `TFI_Character_Quiz_1080x1920.mp4` (1080×1920, 30 fps, H.264 + AAC, 59.5 s)

Rebuild:
```
python3 prep_images.py      # crop + light clean-up of src/ screenshots -> img/
python3 make_audio.py       # music bed + tick / reveal SFX -> build/audio.wav
node render.js video build/video_noaudio.mp4 30
ffmpeg -i build/video_noaudio.mp4 -i build/audio.wav -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest TFI_Character_Quiz_1080x1920.mp4
```
Timeline: hook 0–5 s · 5 questions × 8.1 s (1.5 s read, 5 s countdown, 1.6 s reveal) · score 45.5–54 s · end 54–59.5 s.
Fonts: Noto Sans Telugu, Anton (SIL OFL).
