# Hardik Pandya – The Clutch All-Rounder | Telugu quiz Short

- `Hardik_Pandya_Telugu_Quiz_Short.mp4`: 1080×1920, 30 fps, 59 s, with a quiet original music bed, ticks and reveal chime
- `Hardik_Pandya_Telugu_Quiz_Short_no_music.mp4`: ticks and chime only, so you can add a track from the YouTube Shorts / Instagram audio library

Rebuild: `python3 scripts/prep_photos.py && node scripts/render.js cues > work_cues.json && python3 scripts/audio.py work_cues.json && node scripts/render.js video work_video.mp4`, then mux `work_video.mp4` with `work_mix.wav` in ffmpeg.
Layout, text and timing are in `quiz.html`.

## Voice-synced cut: `Hardik_Pandya_Quiz_Final.mp4` (144.1 s)
Driven by the Telugu voice-over in `voiceover/`. The voice was transcribed phrase by phrase
(Whisper large-v3) and segmented by loudness; every scene change, option, countdown number,
answer reveal, score row and outro line is placed at its spoken timestamp (`scripts/timeline.py`
holds the edit decision list with the spoken phrase for each cue). The voice is untouched,
offset by 0.30 s. On-screen questions and options match the narration word for word.

Rebuild: `python3 scripts/timeline.py && python3 scripts/audio_sync.py voiceover/hardik_quiz_voiceover.wav timeline.json work_sync_mix.wav && PAGE=sync.html TL=timeline.json node scripts/render.js video work_sync_video.mp4`, then mux video + mix with ffmpeg.
