"""Mix for the voice-synced cut. The uploaded Telugu voice-over is the master track and is
kept whole (no words cut, no speed/pitch change). Added under it, all synthesized here:
a low percussion bed that ducks further while the voice is speaking, a soft tick in the
pause after each spoken countdown number, and a small chime at each answer reveal.
usage: python3 audio_sync.py voice.wav timeline.json out.wav"""
import json, sys, wave, subprocess
import numpy as np
SR = 48000
voice_path, tl_path, out = sys.argv[1:4]
TL = json.load(open(tl_path)); LEAD = TL["lead"]; T = TL["total"]; n = int(round(T * SR))
v = np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-i", voice_path, "-ar", str(SR),
     "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(np.float64)
voice = np.zeros(n); i0 = int(round(LEAD * SR)); voice[i0:i0 + len(v)] = v[:n - i0]
rng = np.random.default_rng(7)
t = lambda s: np.arange(int(s * SR)) / SR
def put(buf, s, clip):
    i = int(round(s * SR)); j = min(n, i + len(clip)); buf[i:j] += clip[:j - i]
def tick():
    x = t(0.05); return (np.sin(2*np.pi*1900*x) + 0.4*np.sin(2*np.pi*3800*x)) * np.exp(-x*110) * 0.10
def chime():
    x = t(1.0); e = np.exp(-x*4) * np.minimum(1, x/0.005)
    return (np.sin(2*np.pi*1318.5*x) + 0.6*np.sin(2*np.pi*1760*x) + 0.2*np.sin(2*np.pi*2637*x)) * e * 0.07
def kick():
    x = t(0.3); f = 50 + 70*np.exp(-x*30); return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-x*10)
def hat():
    x = t(0.04); z = np.diff(rng.standard_normal(len(x)), prepend=0); return z * np.exp(-x*90) * 0.09
def bass(f, d):
    x = t(d); return (np.sin(2*np.pi*f*x) + 0.3*np.sin(4*np.pi*f*x)) * np.minimum(1, x/0.01) * np.exp(-x*2.5) * 0.4

sfx = np.zeros(n)
for q in TL["questions"]:
    for e in q["cd_end"]: put(sfx, e + 0.08, tick())      # in the gap after each spoken number
    put(sfx, q["reveal"], chime())

bed = np.zeros(n); beat = 60 / 96; roots = [55.0, 55.0, 43.65, 49.0]; k = 0
while k * beat < T:
    s = k * beat
    if k % 4 in (0, 2): put(bed, s, kick())
    put(bed, s + beat / 2, hat())
    if k % 2 == 0: put(bed, s, bass(roots[(k // 4) % 4], beat * 2))
    k += 1
bed /= np.abs(bed).max()
# duck: music at ~-26 dB while the voice talks, ~-20 dB in pauses (smoothed envelope)
env = np.sqrt(np.convolve(voice**2, np.ones(SR // 50) / (SR // 50), "same"))
talking = (env > 0.01).astype(float)
k2 = np.ones(int(0.25 * SR)) / int(0.25 * SR)
talking = np.clip(np.convolve(np.convolve(talking, k2, "same"), k2, "same") * 2, 0, 1)
bed *= 0.10 - 0.05 * talking
fi, fo = int(1.0 * SR), int(2.0 * SR)
fade = np.ones(n); fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo)
mix = voice / max(1e-9, np.abs(voice).max()) * 0.89 + sfx + bed * fade
a, b = int(0.03 * SR), int(0.4 * SR)                     # short master fades
mix[:a] *= np.linspace(0, 1, a); mix[-b:] *= np.linspace(1, 0, b)
mix = np.clip(mix, -1, 1)
with wave.open(out, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.repeat(mix[:, None], 2, 1) * 32767).astype(np.int16).tobytes())
print("wrote", out, round(T, 2), "s")
