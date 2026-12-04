# Synthesises a quiet countdown tick and a short two-note reveal tone at the cue times.
import json, sys, wave, numpy as np
SR = 48000
cues = json.load(open(sys.argv[1])); dur = float(sys.argv[2])
track = np.zeros(int(SR * dur))
def tone(f, d, decay):
    t = np.arange(int(SR * d)) / SR
    return np.sin(2 * np.pi * f * t) * np.exp(-t * decay)
tick = 0.22 * tone(1500, 0.05, 90)
rev = np.concatenate([0.25 * tone(880, 0.12, 18), 0.25 * tone(1320, 0.30, 10)])
def add(sig, at):
    i = int(at * SR); track[i:i + len(sig)] += sig[:len(track) - i]
for t in cues["ticks"]: add(tick, t)
for t in cues["reveals"]: add(rev, t)
pcm = (np.clip(track, -1, 1) * 32767).astype('<i2')
with wave.open(sys.argv[3], 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
