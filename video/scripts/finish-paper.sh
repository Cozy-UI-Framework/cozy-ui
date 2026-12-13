#!/usr/bin/env bash
# Takes the raw render and sets the sound to about -16 LUFS integrated (two-pass loudnorm), video stream copied.
set -euo pipefail
cd "$(dirname "$0")/.."
IN=out/goozz-ui-paper-raw.mp4; OUT=out/goozz-ui-paper.mp4
M=$(ffmpeg -hide_banner -i "$IN" -af loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/^{/,/^}/p')
g() { echo "$M" | sed -n "s/.*\"$1\" *: *\"\\([^\"]*\\)\".*/\\1/p"; }
ffmpeg -y -loglevel error -i "$IN" -c:v copy -af "loudnorm=I=-16:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" -c:a aac -b:a 192k -movflags +faststart "$OUT"
echo "finished: $OUT"
