"""Build src/timeline.base.json from the narration lines and their measured durations.

Scenes stretch to fit the voice, never the other way round. Run after the narration WAVs exist in public/vo/:
    python3 build-timeline.py
Narration clean-up per line, before this script:
    ffmpeg -i raw.wav -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,atempo=1.05,highpass=f=60,loudnorm=I=-16:TP=-1.5" -ar 48000 public/vo/lineN.wav
Edit SPEC for your story: (id, chapter, title, line index or None, lead-in s, tail s after the line, min total s, progress).
"""
import json, subprocess

LINES = json.load(open("narration.json"))  # ["line 1 text", "line 2 text", ...]

def duration(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]))

durs = [round(duration(f"public/vo/line{i + 1}.wav"), 2) for i in range(len(LINES))]
print("line durations", durs)

SPEC = [
    ("intro", "", "", None, 0, 0, 4.0, 0),
    ("one", "Chapter 1", "The first beat", 0, 1.2, 1.8, 6.0, 0),
    ("two", "Chapter 2", "The turn", 1, 0.8, 1.6, 6.0, 1),
    ("end", "", "", None, 0, 0, 5.0, 1),
]

scenes, audio, t = [], [], 0.0
for sid, chapter, title, li, lead, tail, min_total, progress in SPEC:
    dur = min_total if li is None else max(min_total, lead + durs[li] + tail)
    sc = {"id": sid, "chapter": chapter, "title": title, "start": round(t, 3), "dur": round(dur, 3), "progress": progress}
    if sid in ("intro", "end"):
        sc["chrome"] = False  # no HUD on the cold open and the end card
    if li is not None:
        sc["line"] = {"i": li, "at": lead, "dur": durs[li]}
        audio.append({"src": f"vo/line{li + 1}.wav", "at": round(t + lead, 3), "vol": 1.0, "kind": "vo"})
    scenes.append(sc)
    t += dur

json.dump({"lines": LINES, "scenes": scenes, "audio": audio, "total": round(t, 3)}, open("src/timeline.base.json", "w"), indent=1)
print("total", round(t, 1))
for s in scenes:
    print(s["id"], s["start"], s["dur"])
