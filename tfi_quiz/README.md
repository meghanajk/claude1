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

## Voice-over synced version (output/)
- `output/final_tfi_quiz.mp4` – 1080×1920, 30 fps, H.264 + AAC 48 kHz, 101.5 s (voice-over 100.2 s + 1.3 s end hold)
- `output/preview_tfi_quiz.mp4` – 540×960 preview
- `output/sync_timeline.txt` – measured audio timestamps and the on-screen event at each

Pipeline (originals in `quiz.html`, `make_audio.py`, `src/` are untouched):
```
python3 build_timeline.py              # analysis/speech_segments.json -> timeline.json + output/sync_timeline.txt
python3 make_audio_sync.py             # voice-over (resample only) + ducked music + SFX -> build/mix_sync.wav
HTML=quiz_sync.html node render.js video build/sync_noaudio.mp4 30
ffmpeg -i build/sync_noaudio.mp4 -i build/mix_sync.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart output/final_tfi_quiz.mp4
python3 validate_sync.py               # frame-level checks against timeline.json
```
`analysis/speech_segments.json` came from ffmpeg silencedetect (-40 dB, 0.15 s) + per-segment Whisper medium (Telugu) transcription.
