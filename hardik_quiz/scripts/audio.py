"""Original audio, synthesized here (no third-party music, so no licence issues):
countdown ticks, a soft reveal chime and a quiet sports-style percussion bed."""
import json, sys, wave
import numpy as np
SR = 48000
d = json.load(open(sys.argv[1])); T = d["total"]; n = int(T * SR)
t = lambda s: np.arange(int(s * SR)) / SR
rng = np.random.default_rng(7)

def tick():
    x = t(0.06); return (np.sin(2*np.pi*1500*x) + 0.4*np.sin(2*np.pi*3000*x)) * np.exp(-x*90) * 0.45
def chime():
    x = t(1.2); e = np.exp(-x*3.2) * np.minimum(1, x/0.005)
    return (np.sin(2*np.pi*880*x) + 0.7*np.sin(2*np.pi*1318.5*x) + 0.25*np.sin(2*np.pi*1760*x)) * e * 0.22
def kick():
    x = t(0.35); f = 50 + 70*np.exp(-x*30)
    return np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-x*9) * 0.9
def hat():
    x = t(0.05); z = rng.standard_normal(len(x)); z = np.diff(z, prepend=0)
    return z * np.exp(-x*80) * 0.08
def bass(freq, dur):
    x = t(dur); return (np.sin(2*np.pi*freq*x) + 0.3*np.sin(2*np.pi*2*freq*x)) * np.minimum(1, x/0.01) * np.exp(-x*2.5) * 0.35

def put(buf, s, clip):
    i = int(s * SR); j = min(n, i + len(clip)); buf[i:j] += clip[:j - i]

sfx = np.zeros(n)
for c in d["cues"]:
    put(sfx, c["t"], tick() if c["type"] == "tick" else chime())

bed = np.zeros(n); beat = 60 / 96
roots = [55.0, 55.0, 43.65, 49.0]               # A, A, F, G (one per bar)
k = 0
while k * beat < T:
    s = k * beat
    if k % 4 in (0, 2) or (k % 8 == 7): put(bed, s, kick())
    put(bed, s + beat / 2, hat()); put(bed, s, hat() * 0.5)
    if k % 2 == 0: put(bed, s, bass(roots[(k // 4) % 4], beat * 2))
    k += 1
fade = np.ones(n); fi, fo = int(0.8 * SR), int(2.5 * SR)
fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo)
bed = bed / np.abs(bed).max() * 0.16 * fade     # music kept low (~-16 dBFS peak)

def save(path, x):
    x = np.clip(x, -1, 1); st = np.stack([x, x], 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())
save("work_sfx.wav", sfx); save("work_mix.wav", sfx + bed)
print("total", T)
