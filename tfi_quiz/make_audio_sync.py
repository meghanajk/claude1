"""Mixes the final soundtrack against timeline.json.

- Voice-over: untouched apart from a high-quality resample 24 kHz -> 48 kHz
  (no EQ, no compression, no speed change, gain 1.0). It is -17.5 LUFS / -1.1 dBTP.
- Music bed: the same soft synthesised pulse as before, ducked hard while the
  presenter speaks (from the measured speech segments) and only lifting in pauses.
- SFX: soft tick on each spoken countdown number, a gentle ding on each answer
  reveal, quiet pops as score rows appear.
Output: build/mix_sync.wav (48 kHz stereo, 16-bit)."""
import json, os, subprocess, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
tl = json.load(open(os.path.join(HERE, "timeline.json")))
segs = json.load(open(os.path.join(HERE, "analysis/speech_segments.json")))
TOTAL = tl["total"]
N = int(round(TOTAL * SR))
rng = np.random.default_rng(7)

# ---- voice-over (resample only) ----
vo48 = os.path.join(HERE, "build/vo48k.wav")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(HERE, "audio/voiceover_original.wav"),
                "-af", "aresample=48000:resampler=soxr:precision=28", "-ac", "1", "-c:a", "pcm_s16le", vo48], check=True)
w = wave.open(vo48)
vo = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
voice = np.zeros(N); voice[:min(N, len(vo))] = vo[:N]


def env(n, a=0.002, d=0.1):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1) * np.exp(-t / d)


def tone(f, dur, d, a=0.002):
    n = int(dur * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * f * t) * env(n, a, d)


def add(buf, sig, at, gain):
    i = int(round(at * SR)); j = min(N, i + len(sig))
    if 0 <= i < N:
        buf[i:j] += sig[: j - i] * gain


# ---- music bed (96 bpm pulse, A minor bass) ----
music = np.zeros(N)
beat = 60 / 96; bass = [55.0, 55.0, 43.65, 49.0]; k = 0; tb = 0.0
while tb < TOTAL:
    n = int(0.35 * SR); tt = np.arange(n) / SR
    f = 50 + 70 * np.exp(-tt / 0.03)
    add(music, np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.09), tb, 0.9)
    h = rng.standard_normal(int(0.04 * SR)); h = np.diff(h, prepend=0) * env(len(h), 0.0005, 0.012)
    add(music, h, tb + beat / 2, 0.18)
    if k % 2 == 0:
        bf = bass[(k // 4) % 4]
        add(music, tone(bf, beat * 1.8, 0.35, 0.01) + 0.4 * tone(bf * 2, beat * 1.8, 0.25, 0.01), tb, 0.45)
    tb += beat; k += 1

# ducking curve: 0.35 under speech (+80 ms pre-roll, 250 ms hold), 1.0 in pauses, smoothed 60 ms
duck = np.ones(N)
for s, e, _ in segs:
    duck[max(0, int((s - 0.08) * SR)):min(N, int((e + 0.25) * SR))] = 0.35
kern = np.ones(int(0.06 * SR)) / int(0.06 * SR)
duck = np.convolve(duck, kern, "same")
t_all = np.arange(N) / SR
fade = np.clip(t_all / 0.8, 0, 1) * np.clip((TOTAL - t_all) / 1.2, 0, 1)
music_gain = 0.14           # ~24 dB below the voice while speaking
bed = music * duck * fade * music_gain

# ---- SFX ----
sfx = np.zeros(N)
tick = tone(1800, 0.05, 0.012) + 0.5 * tone(3600, 0.05, 0.006)
tock = tone(1350, 0.05, 0.012) + 0.5 * tone(2700, 0.05, 0.006)
ding = tone(1318.5, 0.9, 0.28) + 0.8 * tone(1975.5, 0.9, 0.32) + 0.3 * tone(2637, 0.9, 0.18)
pop = tone(880, 0.12, 0.04) + 0.5 * tone(1320, 0.12, 0.03)
hit = tone(55, 1.2, 0.35) + 0.6 * rng.standard_normal(int(1.2 * SR)) * env(int(1.2 * SR), 0.001, 0.05)
add(sfx, hit, 0.0, 0.18)
for q in tl["questions"]:
    for c, cnt in enumerate(q["count"]):
        add(sfx, tick if c % 2 == 0 else tock, cnt["start"], 0.10)
    add(sfx, ding, q["answer"]["start"], 0.04)   # kept well under the spoken answer name
sc = tl["score"]
for key in ("s5", "s4", "s3", "s2", "s01"):
    add(sfx, pop, sc[key]["start"], 0.07)
add(sfx, ding, sc["s5_label"]["start"], 0.035)

mix = voice + bed + sfx
peak = np.max(np.abs(mix))
if peak > 0.95:                       # never clip; voice stays dominant
    mix *= 0.95 / peak
st = np.stack([mix, mix], 1)
with wave.open(os.path.join(HERE, "build/mix_sync.wav"), "wb") as o:
    o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR)
    o.writeframes((np.clip(st, -1, 1) * 32767).astype("<i2").tobytes())


def db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)


sp = np.zeros(N, bool)
for s, e, _ in segs:
    sp[int(s * SR):int(e * SR)] = True
print(f"peak {20*np.log10(peak):.1f} dBFS | voice RMS in speech {db(voice[sp]):.1f} dB | "
      f"music RMS under speech {db(bed[sp]):.1f} dB | music RMS in pauses {db(bed[~sp & (t_all < tl['audio_end'])]):.1f} dB")
