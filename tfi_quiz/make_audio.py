"""Synthesises a quiet background pulse plus tick / reveal / pop SFX, timed to
the quiz timeline. Output: build/audio.wav (48 kHz stereo)."""
import numpy as np, wave, os

SR = 48000
HOOK, Q_READ, Q_CD, Q_REV = 5.0, 1.5, 5.0, 1.6
Q_LEN = Q_READ + Q_CD + Q_REV
SCORE, END = 8.5, 5.5
T_Q, T_SCORE = HOOK, HOOK + 5 * Q_LEN
T_END = T_SCORE + SCORE
TOTAL = T_END + END
N = int(TOTAL * SR)
t_all = np.arange(N) / SR
mix = np.zeros(N)
rng = np.random.default_rng(7)


def env(n, a=0.002, d=0.1):
    t = np.arange(n) / SR
    return np.minimum(t / a, 1) * np.exp(-t / d)


def add(sig, at, gain):
    i = int(at * SR)
    j = min(N, i + len(sig))
    if i < N:
        mix[i:j] += sig[: j - i] * gain


def tone(f, dur, d, a=0.002):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * f * t) * env(n, a, d)


# ---- background pulse: 96 bpm, soft kick + muted hat + low bass (A minor) ----
bpm = 96
beat = 60 / bpm
music = np.zeros(N)
bass_notes = [55.0, 55.0, 43.65, 49.0]  # A1 A1 F1 G1, one per bar
k = 0
tb = 0.0
while tb < TOTAL:
    n = int(0.35 * SR)
    tt = np.arange(n) / SR
    f = 50 + 70 * np.exp(-tt / 0.03)                      # pitch-dropping kick
    kick = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.09)
    i = int(tb * SR); j = min(N, i + n); music[i:j] += kick[: j - i] * 0.9
    h = rng.standard_normal(int(0.04 * SR)); h = np.diff(h, prepend=0) * env(len(h), 0.0005, 0.012)
    i = int((tb + beat / 2) * SR); j = min(N, i + len(h)); music[i:j] += h[: j - i] * 0.18
    if k % 2 == 0:
        bf = bass_notes[(k // 4) % 4]
        b = tone(bf, beat * 1.8, 0.35, 0.01) + 0.4 * tone(bf * 2, beat * 1.8, 0.25, 0.01)
        i = int(tb * SR); j = min(N, i + len(b)); music[i:j] += b[: j - i] * 0.45
    tb += beat; k += 1
# duck the music a little under each countdown + fade in/out
duck = np.ones(N)
for q in range(5):
    a = T_Q + q * Q_LEN + Q_READ
    duck[int(a * SR):int((a + Q_CD) * SR)] = 0.7
fade = np.clip(t_all / 0.6, 0, 1) * np.clip((TOTAL - t_all) / 1.2, 0, 1)
mix += music * duck * fade * 0.16

# ---- SFX ----
hit = tone(55, 1.2, 0.35) + 0.6 * rng.standard_normal(int(1.2 * SR)) * env(int(1.2 * SR), 0.001, 0.05)
add(hit, 0.05, 0.35)                                         # opening hit
for g in [0.55, 1.1, 1.65, 2.2, 2.75]:                       # glimpse cuts
    w = rng.standard_normal(int(0.12 * SR)) * env(int(0.12 * SR), 0.03, 0.04)
    add(np.convolve(w, np.ones(12) / 12, 'same'), g - 0.03, 0.18)

tick = tone(1800, 0.05, 0.012) + 0.5 * tone(3600, 0.05, 0.006)
tock = tone(1350, 0.05, 0.012) + 0.5 * tone(2700, 0.05, 0.006)
ding = tone(1318.5, 0.9, 0.28) + 0.8 * tone(1975.5, 0.9, 0.32) + 0.3 * tone(2637, 0.9, 0.18)
for q in range(5):
    s = T_Q + q * Q_LEN
    for c in range(5):
        add(tick if c % 2 == 0 else tock, s + Q_READ + c, 0.30)
    add(ding, s + Q_READ + Q_CD, 0.30)

pop = tone(880, 0.12, 0.04) + 0.5 * tone(1320, 0.12, 0.03)
for r in range(5):
    add(pop, T_SCORE + 1.2 + r * 0.6, 0.22 if r < 4 else 0.0)
add(ding, T_SCORE + 1.2 + 4 * 0.6, 0.30)                     # EXCELLENT row
add(pop, T_END + 1.5, 0.2)

mix = np.tanh(mix * 1.2) * 0.85
st = np.stack([mix, mix], 1)
os.makedirs('build', exist_ok=True)
with wave.open('build/audio.wav', 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype('<i2').tobytes())
print('audio seconds', TOTAL)
