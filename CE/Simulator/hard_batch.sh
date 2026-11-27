#!/bin/bash
# hard_batch.sh <board.html> <seed> <tag prefix> <variant name>=<AI_HARD json> ... — one shared all-normal baseline
# (--hard none), then each hard variant on the same jobs (--hard rotate), every comparison appended to <prefix>_summary.txt
cd "$(dirname "$0")"
BOARD=$1; SEED=$2; PRE=$3; shift 3
OUT=../lab_out/sim
COMMON=(--board "$BOARD" --players 4 --maps "Default,Bleak Highlands,Wheat Fields,Dreadwood" --games "${GAMES:-16}" --turns 40 --workers "${WORKERS:-15}" --seed "$SEED" --seasons 1)
if [ ! -f "$OUT/${PRE}_base/games.jsonl" ]; then node sim_runner.js "${COMMON[@]}" --hard none --tag "${PRE}_base" --out "$OUT/${PRE}_base" | tail -1; fi
for V in "$@"; do
  NAME=${V%%=*}; JS=${V#*=}
  AI_HARD="$JS" node sim_runner.js "${COMMON[@]}" --hard rotate --tag "${PRE}_$NAME" --out "$OUT/${PRE}_$NAME" | tail -1
  { echo "=== $NAME  $JS"; /c/Users/Matt/anaconda3/python.exe compare_hard.py "$OUT/${PRE}_$NAME" "$OUT/${PRE}_base"; echo; } >> "$OUT/${PRE}_summary.txt"
done
echo "batch done"
