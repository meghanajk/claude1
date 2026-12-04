# EYE TRICK CHALLENGE – కళ్లకు సవాల్!

A bilingual (English + Telugu) optical-illusion quiz YouTube Short, built with [Remotion](https://www.remotion.dev/).

| Spec | Value |
|---|---|
| Resolution | 1080 × 1920 (9:16) |
| Frame rate | 30 fps |
| Duration | 50.0 s (1,500 frames) |
| Video | MP4, H.264 (High), yuv420p |
| Audio | **None.** The file has no audio stream; add your voice-over in CapCut. |
| Output | `out/eye-trick-challenge.mp4` |

## Folder layout

```
original-screenshots/   Your five screenshots, unchanged
public/images/          Cropped + enhanced illusions used in the video
  01-duck-rabbit.png  02-muller-lyer.png  03-penrose-triangle.png
  04-hidden-faces.png 05-hermann-grid.png
public/fonts/           Poppins (Latin) + Noto Sans Telugu (bundled, works offline)
scripts/process_images.py  Crop/enhance pipeline (reproducible)
scripts/stills.mjs         Renders QA still frames to out/stills/
src/
  Root.tsx, Video.tsx      Composition + timeline (scenes cross-fade)
  theme.ts                 Colours, fonts, safe margins, timings
  data.ts                  All questions, answers, explanations, score table
  fonts.ts                 Font loading (blocks render until fonts are ready)
  components/
    Intro, QuestionScreen, Countdown, AnswerReveal, Explanation,
    Scoreboard, FinalCTA, ProgressHeader, SceneFade, Background
voiceover-script.txt     Timestamped English + Telugu voice-over script
out/eye-trick-challenge.mp4         Final video
out/processed-images-preview.png    Contact sheet of the processed images
```

## Install

Requires Node.js 18+ and Python 3 with Pillow + NumPy (Python is needed only to re-process images).

```bash
npm install
```

## Commands

```bash
npm run process-images   # re-crop/enhance screenshots -> public/images/ (+ preview)
npm run studio           # live preview in the browser (Remotion Studio)
npm run render           # render out/eye-trick-challenge.mp4 (H.264, muted, yuv420p)
npm run stills -- 300 600   # optional: render QA stills for given frames
```

`remotion.config.ts` automatically uses a local headless Chromium at
`/opt/pw-browsers/...` if one exists. Otherwise Remotion downloads its own.

## Timeline

| Time | Scene |
|---|---|
| 0:00–0:05 | Intro & hook |
| 0:04.5–0:12.5 | Q1 Duck or rabbit? (countdown 0:05–0:10, answer at 0:10) |
| 0:12–0:20 | Q2 Which line is longer? (answer at 0:17.5) |
| 0:19.5–0:27.5 | Q3 Can this triangle exist? (answer at 0:25) |
| 0:27–0:35 | Q4 How many faces? (answer at 0:32.5) |
| 0:34.5–0:42.5 | Q5 Grey spots? (answer at 0:40) |
| 0:42–0:47 | Final score table |
| 0:46.5–0:50 | CTA + fade to black |

Each question gets 0.5 s to appear, then a 5 s countdown (5→1, one number per second), then 2.5 s for the answer and explanation.
Change `T` in `src/theme.ts` to retime everything.

## Image processing notes

`scripts/process_images.py` applies only global, geometry-preserving operations:
- crops away the status bar, black letterbox bars and empty space
- trims to the drawing with even padding
- applies a 3×3 median denoise (JPEG sources), a levels stretch, a 2× Lanczos upscale and a mild unsharp mask

Nothing is redrawn, inpainted or AI-reconstructed. Two things beyond the basics:
- **Duck-rabbit:** the rabbit's nose touched the screenshot edge, so the canvas was extended with the matching white background to centre the drawing. No drawing pixels were changed.
- **Hermann grid:** the source screenshot contained a few faint grey JPEG specks on the white bars near the right edge. Those are real grey dots, which would contradict the "NO GREY SPOTS" answer. Only isolated light-grey pixels with no black within a 7×7 neighbourhood were set to white. Bar edges, widths and square sizes are untouched, and nothing was added.

## Accuracy notes

- **Q2 (Müller-Lyer):** measured in the source, the two lines span 359 px and 371 px end to end. The ~3% difference comes from the pointed arrow tips extending past the shaft ends. The shafts match, so the answer "BOTH ARE EQUAL!" is kept.
- **Q4 (hidden faces):** the tree contains several overlapping, ambiguous profiles. An exact count of 10 could not be verified, so as the brief requires the answer is **"COUNT AGAIN!" / "మళ్లీ లెక్కించండి!"** rather than an invented number.
- **Scoreboard:** no score is assigned. Viewers add up their own correct answers.
