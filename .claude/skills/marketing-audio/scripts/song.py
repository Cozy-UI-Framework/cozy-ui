"""One through-composed song for the whole story (D major, one tempo), laid out on the scene timeline.

Form: intro -> verse (groove) -> build -> HOOK (Field of Fire) -> verse B (breakdown) -> FINAL HOOK (Iron Throne) -> outro (end card).
Writes the raw (un-ducked) mix; duck.py lays it under the narration.
"""
import json, os, sys, numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from synth_lib import SR, hz, deg, marimba, glock, pluck, bass, brass, pad, kick, shaker, snap, tom, Track, reverb, rng
from scipy import signal

import sys
# usage: python song.py form.json out.wav
#   form.json: {"total": 101.6, "anchor": [50.62, 82.37], "anchor_bars": [24, 15],
#               "sections": [["intro", 0], ["verse", 13.76], ["build", 38.0], ["hook", 50.62],
#                            ["verseB", 63.22], ["final", 82.37], ["outro", 95.64]]}
#   anchor: two times (seconds) that must fall on downbeats (the two hooks); anchor_bars: [bar index of the
#   first anchor, bars between the anchors]. The tempo is derived from them.
F = json.load(open(sys.argv[1])); OUT = sys.argv[2]
TOTAL = F["total"]
BAR = (F["anchor"][1] - F["anchor"][0]) / F["anchor_bars"][1]
BEAT = BAR / 4
OFF = F["anchor"][0] - F["anchor_bars"][0] * BAR
NB = int(np.ceil((TOTAL - OFF) / BAR)) + 1
def bt(b, beat=0.0): return OFF + b * BAR + beat * BEAT
def tbar(t): return int(round((t - OFF) / BAR))

PROG = {"intro": [0, 5, 3, 4], "verse": [0, 4, 5, 3], "build": [5, 3, 0, 4], "hook": [0, 4, 5, 3],
        "verseB": [5, 3, 0, 4], "final": [0, 4, 5, 3], "outro": [3, 4, 0, 0]}
starts = [tbar(t) for _, t in F["sections"]] + [NB]
SECTIONS = [(n, starts[i], starts[i + 1], PROG[n]) for i, (n, _) in enumerate(F["sections"])]
# the hook: 4 bars over I-V-vi-IV, (scale degree from D5, beat, length in beats)
HOOK = [
    [(4, 0, 1), (4, 1, .5), (5, 1.5, .5), (4, 2, 1), (2, 3, 1)],
    [(1, 0, 1), (1, 1, .5), (2, 1.5, .5), (1, 2, 1), (4, 3, 1)],
    [(5, 0, 1), (5, 1, .5), (7, 1.5, .5), (5, 2, 1), (4, 3, .5), (2, 3.5, .5)],
    [(3, 0, 1), (2, 1, 1), (1, 2, 1), (0, 3, 1)],
]

T = Track(TOTAL + 4)
def add(t, sig, vol=1., pan=0.):
    if t >= 0: T.add(t, sig, vol, pan)


def lead(b, hb, ins, vol, octave=74, pan=-.1):
    for d, at, ln in HOOK[hb % 4]:
        add(bt(b, at), ins(hz(deg(d, octave)), max(.4, ln * BEAT * 1.6)), vol, pan)


def strum(b, chord, vol, beats=(1, 2, 3)):
    for s in beats:
        for j, m in enumerate(chord + [chord[0] + 12]):
            add(bt(b, s + .5) + j * .012, pluck(hz(m + 12), BEAT * .9, .55), .32 * vol, -.3)


def arp(b, chord, vol, n=8):
    pat = [0, 1, 2, 1, 2, 3, 2, 1]
    for e in range(n):
        add(bt(b, e * 4 / n), marimba(hz((chord + [chord[0] + 12])[pat[e % 8]] + 12), .4), .26 * vol, .35)


def groove(b, vol, half=False):
    add(bt(b), kick(), .9 * vol)
    if not half:
        add(bt(b, 2.5), kick(), .55 * vol); add(bt(b, 1), snap(), .45 * vol); add(bt(b, 3), snap(), .45 * vol)
    else:
        add(bt(b, 2), snap(), .4 * vol)
    for e in range(8): add(bt(b, e / 2), shaker(), (1 if e % 2 else .55) * vol, .4)


def fill(b, vol=1.):  # tom fill on the last beat of bar b
    for k, f in enumerate((240, 200, 165, 130)): add(bt(b, 3 + k / 4), tom(f), .55 * vol)


def swell(t, dur=1.6, vol=.35):  # soft cymbal swell into a downbeat
    n = int(dur * SR); x = rng.normal(0, 1, n)
    x = signal.lfilter(*signal.butter(2, 5000, "high", fs=SR), x) * np.linspace(0, 1, n) ** 2
    add(t - dur, x * .25, vol)


def crash(t, vol=.5):
    n = int(2.2 * SR); x = rng.normal(0, 1, n)
    x = signal.lfilter(*signal.butter(2, 4000, "high", fs=SR), x) * np.exp(-np.arange(n) / SR * 2.2)
    add(t, x * .25, vol)


for name, b0, b1, prog in SECTIONS:
    for b in range(b0, b1):
        i = b - b0; root = prog[i % len(prog)]
        chord = [deg(root + k, 50) for k in (0, 2, 4)]
        bnote = hz(deg(root, 38)); last = b == b1 - 1
        if name == "intro":
            for m in chord: add(bt(b), pad(hz(m + 12), BAR + .4), .45)
            if i >= 2: arp(b, chord, .6 if i > 2 else .35)
            if i < 4: lead(b, i, glock, .38)            # hook teaser on bells
            if i >= 3: add(bt(b), bass(bnote, BEAT * 3), .5)
            if last: swell(bt(b1), 1.4, .25)
        elif name == "verse":
            add(bt(b), bass(bnote, BEAT * 1.8), .85); add(bt(b, 2), bass(hz(deg(root + (4 if i % 2 else 0), 38)), BEAT * 1.8), .65)
            strum(b, chord, .9); arp(b, chord, .45)
            groove(b, .55 if i < 4 else .7)
            if i % 8 == 7: lead(b, 3, marimba, .25, 74)  # small answer phrase
            if last: fill(b, .7)
        elif name == "build":
            add(bt(b), bass(bnote, BEAT * .9), .85)
            for q in (1, 2, 3): add(bt(b, q), bass(bnote, BEAT * .9), .6)
            strum(b, chord, 1); arp(b, chord, .5 + .1 * i, 16 if i >= 3 else 8)
            groove(b, .8)
            for m in chord: add(bt(b), pad(hz(m + 12), BAR + .4), .2 + .05 * i)
            if last:
                for k in range(8): add(bt(b, 2 + k / 4), snap(), .25 + .05 * k)
                swell(bt(b1), 2.0, .45)
        elif name in ("hook", "final"):
            big = name == "final"
            add(bt(b), bass(bnote, BEAT * 1.8), 1.); add(bt(b, 2), bass(hz(deg(root + 4, 38)), BEAT * 1.8), .7)
            strum(b, chord, 1.1); arp(b, chord, .55)
            groove(b, 1.)
            lead(b, i, glock, .55); lead(b, i, marimba, .35, 62, .2)   # hook doubled an octave down
            if big and i % 2 == 0:
                for m in chord: add(bt(b), brass(hz(m + 12), BAR * 1.9), .45)
            if i == 0: crash(bt(b), .55 if big else .45)
            if i % 2 == 1: fill(b, .6)
            if last and big: swell(bt(b1), 1.2, .3)
        elif name == "verseB":
            add(bt(b), bass(bnote, BEAT * 3.5), .7)
            for m in chord: add(bt(b), pad(hz(m + 12), BAR + .4), .35)
            arp(b, chord, .5); groove(b, .5, half=True)
            if i % 4 == 2: lead(b, 0, marimba, .22, 74)  # hook fragment, quiet
            if last: fill(b, .9); swell(bt(b1), 1.6, .4)
        elif name == "outro":
            if i < 2:
                add(bt(b), bass(bnote, BEAT * 3), .7); strum(b, chord, .7, (1, 3)); arp(b, chord, .4)
                lead(b, 2 + i, glock, .45)
            elif i == 2:
                for m in chord + [chord[0] + 24]: add(bt(b), brass(hz(m + 12), BAR * 1.5), .3); add(bt(b), pad(hz(m + 12), BAR * 2), .4)
                add(bt(b), bass(bnote, BAR * 2), .8); crash(bt(b), .3)
                for k, m in enumerate((74, 78, 81, 86)): add(bt(b, k * .25), glock(hz(m), 2.6), .5)

x = reverb(T.x)[: int((TOTAL + 1) * SR)]
fade = int(2.5 * SR); x[-fade:] *= np.linspace(1, 0, fade)[:, None]
x /= np.abs(x).max() * 1.12
sf.write(OUT, x.astype(np.float32), SR)
print("bpm", round(240 / BAR, 1), "sections", [(n, b0) for n, b0, _, _ in SECTIONS], "len", round(len(x) / SR, 1))
