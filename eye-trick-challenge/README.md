# EYE TRICK CHALLENGE – కళ్లకు సవాల్!

Bilingual (English + Telugu) optical-illusion quiz for YouTube Shorts, built with Remotion.

- 1080 × 1920, 30 fps, H.264 MP4, **50.0 s, no audio stream** (add your voice-over in CapCut)
- Final video: `out/eye-trick-challenge.mp4`
- Voice-over script with timestamps: `voiceover-script.txt`

## Folders

| Path | What |
| --- | --- |
| `original-screenshots/` | Your five screenshots, unchanged |
| `public/images/` | Cropped + enhanced images used in the video |
| `scripts/process_images.py` | The crop/enhance step (Pillow) |
| `docs/processed-images-preview.png` | Contact sheet of the five processed images |
| `src/` | Remotion source |
| `public/fonts/` | Anek Telugu (Latin + Telugu, SIL OFL) |

## Components (`src/components/`)

`Intro`, `QuestionScreen`, `Countdown`, `AnswerReveal`, `Explanation`, `Scoreboard`, `FinalCTA`, plus `SceneFade` for the short fades between scenes.
Quiz text lives in `src/data.ts`; colours, font and safe margins in `src/theme.ts`.

## Timeline

| Time | Scene |
| --- | --- |
| 0:00–0:04.5 | Intro + hook |
| 0:04.5 / 0:12 / 0:19.5 / 0:27 / 0:34.5 | Questions 1–5 (7.5 s each: question, 5-s countdown, answer, explanation) |
| 0:42–0:47 | Score table |
| 0:47–0:50 | CTA, fade to black |

## Install & render

```bash
npm install
npm run studio          # preview in the browser
npm run render          # -> out/eye-trick-challenge.mp4 (muted, H.264)
```

If Remotion cannot download its headless browser, point it at an existing one:

```bash
REMOTION_BROWSER_EXECUTABLE=/path/to/chrome-headless-shell npm run render
```

Re-process the images (needs Python 3 + Pillow):

```bash
python3 scripts/process_images.py
```

## Notes on the source images

- **Duck-rabbit:** the beak tip and back of the head touch the edges of the screenshot, so white padding was added; nothing was redrawn.
- **Hermann grid:** the screenshot shows a section of a larger grid, cut at its edges; kept as-is. No grey was added.
- **Hidden faces:** an exact count of 10 could not be verified at the screenshot's resolution, so the answer reads "COUNT AGAIN!" as specified.
- **Müller-Lyer:** shafts measure 359 px vs 371 px tip-to-tip in the source (stroke caps at the arrow tips); treated as equal, per the classic figure.
- Processing is crop + uniform upscale + mild denoise/contrast/sharpen only.
