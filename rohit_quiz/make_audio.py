# Final mix: the user's Telugu voice-over is the primary track, unedited in timing.
# Under it: a soft tick on every spoken countdown number, a short chime when each
# answer is announced, and a very quiet air "swish" on each scene cut.
# All sound effects are synthesised here (no third-party audio).
import json, wave, subprocess, numpy as np
sr = 48000
c = json.load(open("cues.json"))
out = np.zeros(int((c["duration"] + 0.2) * sr))
def add(sig, t):
    i = int(t * sr); n = min(len(sig), len(out) - i); out[i:i + n] += sig[:n]
tt = np.arange(int(0.07 * sr)) / sr
tick = (np.sin(2*np.pi*1500*tt) + 0.4*np.sin(2*np.pi*3000*tt)) * np.exp(-tt*70) * 0.09
for t in c["ticks"]: add(tick, t)
def note(f, d=0.6):
    x = np.arange(int(d*sr)) / sr
    return (np.sin(2*np.pi*f*x) + 0.3*np.sin(2*np.pi*2*f*x)) * np.exp(-x*6) * np.minimum(1, x*400)
chime = np.zeros(int(0.75*sr)); a = note(784); b = note(1047)
chime[:len(a)] += a; chime[int(0.12*sr):int(0.12*sr)+len(b)] += b
for t in c["reveals"]: add(chime * 0.10, t)
rng = np.random.default_rng(7); L = int(0.35*sr); x = np.arange(L)/L
noise = np.convolve(rng.standard_normal(L), np.ones(40)/40, "same")      # soft, low-passed air
swish = noise * np.sin(np.pi*x)**2 * 0.05
for t in c["cuts"]: add(swish, t - 0.25)
pcm = (np.clip(out, -1, 1) * 32767).astype("<i2")
with wave.open("audio/sfx.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())
D = c["duration"]
# voice: loudness-normalised for Shorts/Reels, 40 ms fade-in, fade-out after the last word
subprocess.run(["ffmpeg","-y","-loglevel","error","-i","audio/voiceover.wav","-i","audio/sfx.wav","-filter_complex",
  f"[0:a]aresample=48000,loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=in:d=0.04,apad=whole_dur={D}[v];"
  f"[1:a]aresample=48000[s];[v][s]amix=inputs=2:duration=first:normalize=0,"
  f"afade=t=out:st={D-0.6}:d=0.6,atrim=0:{D},aresample=48000,aformat=sample_rates=48000:channel_layouts=stereo[m]",
  "-map","[m]","-c:a","pcm_s16le","audio/final_mix.wav"], check=True)
print("mix ok", D)
