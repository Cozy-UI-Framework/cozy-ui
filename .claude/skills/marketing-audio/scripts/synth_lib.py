"""Instrument and DSP helpers for code-made marketing music (48 kHz, numpy/scipy only; no samples, no MIDI)."""
import numpy as np, soundfile as sf
from scipy import signal

SR = 48000
rng = np.random.default_rng(7)
SCALE = [0, 2, 4, 5, 7, 9, 11]


def hz(m): return 440 * 2 ** ((m - 69) / 12)


def deg(d, base=62):  # scale degree (can be negative / >6) -> midi
    o, i = divmod(d, 7)
    return base + 12 * o + SCALE[i]


def env(n, a, d, sus=0.0, r=None):
    t = np.arange(n) / SR
    e = np.minimum(t / max(a, 1e-4), 1) * (sus + (1 - sus) * np.exp(-t / d))
    if r:
        k = int(r * SR); e[-k:] *= np.linspace(1, 0, k)
    return e


def marimba(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) * env(n, .002, .35) + .35 * np.sin(2 * np.pi * f * 4 * t) * env(n, .001, .05)) * .9


def glock(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) * env(n, .001, .9) + .4 * np.sin(2 * np.pi * f * 2.76 * t) * env(n, .001, .25)
            + .15 * np.sin(2 * np.pi * f * 5.4 * t) * env(n, .001, .08)) * .55


def pluck(f, dur, bright=.5):  # Karplus-Strong ukulele-ish
    n = int(dur * SR); p = max(2, int(SR / f)); buf = rng.uniform(-1, 1, p)
    buf = signal.lfilter([bright, 1 - bright], [1], buf); out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = .996 * .5 * (buf[i % p] + buf[(i + 1) % p])
    return out * env(n, .002, 10, r=.05) * .5


def bass(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * env(n, .005, .4, .3, .06) * .7


def brass(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    saw = sum(np.sin(2 * np.pi * f * k * t * (1 + .002 * (k % 2))) / k for k in range(1, 12))
    e = env(n, .06, 1.2, .6, .15)
    return signal.lfilter(*signal.butter(2, 2200, fs=SR), saw * e) * .35


def pad(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sum(np.sin(2 * np.pi * f * (1 + dt) * t) for dt in (-.004, 0, .004)) / 3
    a = int(.6 * SR); e = np.ones(n); e[:a] = np.linspace(0, 1, a); e[-a:] *= np.linspace(1, 0, a)
    return x * e * .25


def kick(dur=.3):
    n = int(dur * SR); t = np.arange(n) / SR
    f = 110 * np.exp(-t * 18) + 48
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .001, .12) * .8


def shaker(dur=.08):
    n = int(dur * SR); x = rng.normal(0, 1, n)
    return signal.lfilter(*signal.butter(2, 6000, "high", fs=SR), x) * env(n, .004, .025) * .12


def snap(dur=.15):
    n = int(dur * SR); x = rng.normal(0, 1, n)
    return signal.lfilter(*signal.butter(2, [1200, 5000], "band", fs=SR), x) * env(n, .001, .04) * .5


def tom(f=150, dur=.35):
    n = int(dur * SR); t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(f * (1 + .5 * np.exp(-t * 30))) / SR) * env(n, .001, .15) * .6


class Track:
    def __init__(self, sec): self.x = np.zeros((int(sec * SR) + SR * 3, 2))

    def add(self, t, sig, vol=1., pan=0.):
        i = int(t * SR); s = sig[: len(self.x) - i] * vol
        self.x[i:i + len(s), 0] += s * (1 - pan) ** .5 * .7071
        self.x[i:i + len(s), 1] += s * (1 + pan) ** .5 * .7071


def reverb(x, sec=1.1, mix=.18):
    n = int(sec * SR); ir = rng.normal(0, 1, (n, 2)) * np.exp(-np.arange(n) / SR * 5)[:, None]
    ir = signal.lfilter(*signal.butter(1, 5000, fs=SR), ir, axis=0); ir /= np.abs(ir).sum(0) ** .5 * 8
    wet = np.stack([signal.fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in range(2)], 1)
    return x + mix * wet
