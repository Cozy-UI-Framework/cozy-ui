#!/usr/bin/env bash
# The sound of the Paper video: ONE song (marketing-audio skill, song.py) laid on the scene timeline in audio/form.json,
# and the paper/pencil effects softened the way the skill says. Writes public/paper/music.wav.
# Needs python3 with numpy scipy soundfile (set PYTHON to a venv's python) and ffmpeg.
set -euo pipefail
cd "$(dirname "$0")/.."
PY="${PYTHON:-python3}"
SK="../.claude/skills/marketing-audio/scripts"
mkdir -p public/paper out
"$PY" "$SK/song.py" audio/form.json out/song-raw.wav
# the song: 44.1 kHz stereo 16-bit like the effects, a touch of air, a short fade in
ffmpeg -y -loglevel error -i out/song-raw.wav -af "highshelf=f=6000:g=1.5,afade=t=in:d=0.3" -ar 44100 -ac 2 -c:a pcm_s16le public/paper/music.wav
# paper and pencil effects come out gritty: soften them (idempotent: the .mjs writes them fresh each time)
for n in sketch hatch tap page draw; do
  ffmpeg -y -loglevel error -i "public/paper/$n.wav" -af "lowpass=f=5200,highshelf=f=2500:g=-7,equalizer=f=350:t=q:w=1:g=3,volume=-2dB" -ar 44100 -c:a pcm_s16le "out/$n.soft.wav"
  mv "out/$n.soft.wav" "public/paper/$n.wav"
done
echo "music: public/paper/music.wav (song) + softened effects"
