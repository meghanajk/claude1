# Builds the sound track from cues.json: a soft wooden tick each countdown second
# and a short two-note chime on each answer reveal. No music, no voice, no crowd.
import json, wave, numpy as np
sr = 48000
c = json.load(open("cues.json"))
out = np.zeros(int((c["duration"] + 0.5) * sr))
def add(sig, t):
    i = int(t * sr); out[i:i + len(sig)] += sig[: len(out) - i]
tt = np.arange(int(0.08 * sr)) / sr
tick = (np.sin(2*np.pi*1400*tt) + 0.4*np.sin(2*np.pi*2800*tt)) * np.exp(-tt*60) * 0.18
for t in c["ticks"]: add(tick, t)
def note(f, d=0.5):
    x = np.arange(int(d*sr)) / sr
    return (np.sin(2*np.pi*f*x) + 0.3*np.sin(2*np.pi*2*f*x)) * np.exp(-x*7) * np.minimum(1, x*400)
chime = np.zeros(int(0.65*sr)); a = note(784); b = note(1047)
chime[:len(a)] += a; chime[int(0.12*sr):int(0.12*sr)+len(b)] += b
for t in c["reveals"]: add(chime * 0.16, t)
pcm = (np.clip(out, -1, 1) * 32767).astype("<i2")
with wave.open("sfx.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())
print("ok", len(out)/sr)
