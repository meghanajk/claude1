"""Checks output/final_tfi_quiz.mp4 against timeline.json. Prints PASS/FAIL lines."""
import json, os, subprocess, wave
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
V = os.path.join(HERE, "output/final_tfi_quiz.mp4")
tl = json.load(open(os.path.join(HERE, "timeline.json")))
FPS = 30
fails = 0


def check(ok, msg):
    global fails
    fails += (not ok)
    print(("PASS " if ok else "FAIL ") + msg)


def frame(n):
    """Exact frame n (time n/30) as RGB array at full res."""
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", V, "-vf", f"select=eq(n\\,{n})", "-vsync", "0",
                          "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(1920, 1080, 3).astype(int)


first = lambda t: int(np.ceil(t * FPS - 1e-6))      # first frame at/after time t


def green_rows(f):   # rows of the options block that are "correct" green
    box = f[1210:1700, 120:960]
    g = (box[..., 1] > 160) & (box[..., 0] < 80) & (box[..., 2] < 130)
    return g.mean()


def red_ring(f):     # countdown ring pixels
    box = f[858:1008, 465:615]
    return ((box[..., 0] > 190) & (box[..., 1] < 90) & (box[..., 2] < 90)).mean()


refs = [np.asarray(Image.open(os.path.join(HERE, f"img/q{i}.jpg")).convert("L").resize((108, 72))).astype(float) for i in range(1, 6)]


def which_image(f, top=200):
    g = Image.fromarray(f[top + 40:top + 680, 60:1020].astype(np.uint8)).convert("L").resize((108, 72))
    a = np.asarray(g).astype(float); a = (a - a.mean()) / (a.std() + 1e-6)
    sc = [np.mean(a * (r - r.mean()) / (r.std() + 1e-6)) for r in refs]
    return int(np.argmax(sc)) + 1, max(sc)


print("== container")
p = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,width,height,r_frame_rate,sample_rate:format=duration",
                    "-of", "json", V], capture_output=True, text=True).stdout
info = json.loads(p)
vs = [s for s in info["streams"] if s["codec_name"] == "h264"][0]; au = [s for s in info["streams"] if s["codec_name"] == "aac"][0]
check(vs["width"] == 1080 and vs["height"] == 1920 and vs["r_frame_rate"] == "30/1", "H.264 1080x1920 @ 30 fps")
check(au["sample_rate"] == "48000", "AAC 48 kHz")
dur = float(info["format"]["duration"])
check(dur >= tl["audio_end"] + 0.5, f"video {dur:.2f}s outlasts voice-over {tl['audio_end']:.2f}s")

print("== voice-over completeness (final AAC vs original, 48 kHz)")
dec = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", V, "-ac", "1", "-ar", "48000", "-f", "s16le", "-"], capture_output=True).stdout
fa = np.frombuffer(dec, np.int16).astype(float) / 32768
w = wave.open(os.path.join(HERE, "build/vo48k.wav")); vo = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
segs = json.load(open(os.path.join(HERE, "analysis/speech_segments.json")))
P = 2400; fa = np.concatenate([np.zeros(P), fa, np.zeros(P)])   # pad for the lag search
worst = 1.0; skipped = []
for s, e, _ in segs:
    i, j = int(s * 48000), int(e * 48000)
    a, b = fa[i:j], vo[i:j]
    if 20 * np.log10(np.sqrt(np.mean(b ** 2)) + 1e-12) < -40:   # breath / noise blip, not a word
        skipped.append(f"{s:.2f}-{e:.2f}"); continue
    # AAC adds ~1024-sample priming that ffmpeg trims; allow +-50 ms search
    best = max(np.corrcoef(fa[P + i + d:P + j + d], b)[0, 1] for d in range(-2400, 2401, 48))
    worst = min(worst, best)
print("  non-speech blips (< -40 dB, ignored):", ", ".join(skipped))
check(worst > 0.95, f"all {len(segs) - len(skipped)} spoken segments present in final mix (min correlation {worst:.3f})")
lag = max(range(-2400, 2401, 24), key=lambda d: np.dot(fa[P + 48000 + d:P + 48000 * 20 + d], vo[48000:48000 * 20]))
check(abs(lag) <= 48, f"voice-over offset in final {lag/48:.1f} ms (≈0)")

print("== screenshots per question")
for q in tl["questions"]:
    for t in (q["intro"]["start"] + 0.3, q["count"][2]["start"], q["answer"]["start"] + 0.2):
        n, s = which_image(frame(first(t)))
        check(n == q["n"], f"Q{q['n']} {q['movie']}: t={t:.2f}s shows q{n}.jpg (score {s:.2f})")

print("== countdown + answer reveal timing (frame before vs frame at event)")
for q in tl["questions"]:
    c0 = first(q["count"][0]["start"])
    check(red_ring(frame(c0 - 1)) < 0.005 and red_ring(frame(c0 + 1)) > 0.02,
          f"Q{q['n']} countdown starts on spoken '5' (frame {c0}, {c0/FPS:.3f}s)")
    a0 = first(q["answer"]["start"])
    before, after = green_rows(frame(a0 - 1)), green_rows(frame(a0))
    check(before < 0.01 and after > 0.08, f"Q{q['n']} '{q['answer_text']}' highlighted at frame {a0} ({a0/FPS:.3f}s), not before (green {before:.3f}->{after:.3f})")
    # correct option row: options top 1210, each 126 px
    ans = {"Malli": 1, "Sher Khan": 2, "Pasupathy": 1, "Phanindra Bhupathi": 2, "Anwar": 2}[q["answer_text"]]
    f = frame(a0 + 6); row = f[1210 + ans * 126 + 20:1210 + ans * 126 + 84, 400:700]
    check(((row[..., 1] > 160) & (row[..., 0] < 80)).mean() > 0.5, f"Q{q['n']} green box is option {'ABCD'[ans]}")
    nxt = first(q["answer"]["end"] + 0.25)
    check(green_rows(frame(min(nxt, first(tl["scenes"].get(f"q{q['n']+1}", tl["scenes"]["score"])) - 4))) > 0.08,
          f"Q{q['n']} answer stays visible until the next section")

print("== score rows appear when spoken")
for k, key in enumerate(["s5", "s4", "s3", "s2", "s01"]):
    t0 = first(tl["score"][key]["start"])
    y0 = 620 + k * 202
    def lum(f): return f[y0 + 20:y0 + 150, 120:960].mean()
    check(lum(frame(t0 - 1)) < 20 and lum(frame(t0 + 9)) > 25, f"score row '{key}' appears at {t0/FPS:.3f}s, not before")

print("\nRESULT:", "ALL PASS" if fails == 0 else f"{fails} FAIL(S)")
