"""Lay a music bed under narration: duck about 6 dB wherever the voice speaks, brighten slightly, normalise.

usage: python duck.py music.wav vo.json out.wav
  vo.json: [{"src": "public/vo/line1.wav", "at": 4.3}, ...]   (at = start time in seconds)
"""
import json, subprocess, sys, tempfile
import numpy as np, soundfile as sf

SR = 48000
music, sr = sf.read(sys.argv[1], always_2d=True); assert sr == SR, "resample music to 48 kHz first"
N = len(music)
vo = np.zeros(N)
for a in json.load(open(sys.argv[2])):
    v, vsr = sf.read(a["src"], always_2d=True); assert vsr == SR
    v = v.mean(1); i0 = int(a["at"] * SR); vo[i0:i0 + len(v)] += v[: max(0, N - i0)]
win = int(0.05 * SR)
env = np.sqrt(np.convolve(vo ** 2, np.ones(win) / win, "same")); env = np.clip(env / (env.max() * 0.35 + 1e-9), 0, 1)
g = np.zeros(N); att, rel = 1 - np.exp(-1 / (0.08 * SR)), 1 - np.exp(-1 / (0.6 * SR)); cur = 0.0; step = 48
for i in range(0, N, step):
    tgt = env[i]; c = att if tgt > cur else rel; cur += (tgt - cur) * (1 - (1 - c) ** step); g[i:i + step] = cur
out = music * (1 - 0.5 * g)[:, None]          # about -6 dB under the narrator
tmp = tempfile.NamedTemporaryFile(suffix=".wav", delete=False).name
sf.write(tmp, out, SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", tmp, "-af",
                "highpass=f=45,equalizer=f=110:t=q:w=1:g=-3,highshelf=f=3000:g=1.5,loudnorm=I=-19:TP=-2",
                "-ar", "48000", sys.argv[3]], check=True)
print("ducked", round(N / SR, 1), "s ->", sys.argv[3])
