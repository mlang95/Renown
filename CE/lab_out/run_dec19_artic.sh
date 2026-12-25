#!/bin/bash
# wait for dec18_p47_siege sim + analysis, then ordinary d10 tournament on 14 workers, then Combat Lab Part 2 headless
CE=/c/Users/Matt/OneDrive/Desktop/Game/CE
LOG=$CE/lab_out/tournament_dec19.log
echo "restarted $(date)" > $LOG
cd $CE
PY=/c/Users/Matt/AppData/Local/Programs/Python/Python39/python.exe
export RENOWN_NO_FALL_BACK=1 RENOWN_PARRY_BASE=8 RENOWN_RECOVER_BASE=8 PYTHONIOENCODING=utf-8 RENOWN_MEM_DEBUG=1 RENOWN_POOL_CACHE=1 RENOWN_ALLOW_STALE=
$PY verify_d10.py >> $LOG 2>&1 || { echo "VERIFY FAILED" >> $LOG; exit 1; }
TAG=dec19_artic
$PY run_tournament_d10.py --faces 10 --focused 10 --fatigue-strike 0 --fatigue-morale 2 --parry-base 8 --recover-base 8 --deadly-ap 10 --deadly-mode set --unstoppable 2 --tag $TAG \
  --holding-first --ti-min 5 --ti-max 22 --per-cell 100 --balance weapon_kit --runs 25 --slot-budget auto --workers 14 --no-random --optimal --no-playstyle --no-explorer >> $LOG 2>&1
echo "tournament exit=$? $(date)" >> $LOG
OUT=$CE/lab_out/$TAG
[ -f $OUT/summary_optimal.csv ] || { echo "no summary - notebook skipped" >> $LOG; exit 1; }
/c/Users/Matt/anaconda3/python.exe - "$OUT" >> $LOG 2>&1 <<'PY'
import json, sys, os
out = sys.argv[1]
nb = json.load(open(r"C:\Users\Matt\OneDrive\Desktop\Game\CE\Combatv4\v14Renown_Combat_Lab.ipynb", encoding="utf-8"))
k = next(i for i, c in enumerate(nb["cells"]) if c["cell_type"] == "markdown" and "".join(c["source"]).lstrip().startswith("# Part 2"))
nb["cells"] = nb["cells"][k:]
for c in nb["cells"]:
    if c["cell_type"] == "code":
        s = "".join(c["source"])
        if "OUT_DIR          = None" in s:
            c["source"] = s.replace("OUT_DIR          = None", "OUT_DIR          = r\"%s\"" % out.replace("/c/", "C:/"))
        c["outputs"] = []; c["execution_count"] = None
json.dump(nb, open(os.path.join(out.replace("/c/", "C:/"), "Combat_Lab_dec19.ipynb"), "w", encoding="utf-8"), indent=1)
print("notebook written")
PY
cd $OUT && /c/Users/Matt/anaconda3/python.exe -m jupyter nbconvert --to html --execute --ExecutePreprocessor.timeout=-1 --output Combat_Lab_dec19_executed Combat_Lab_dec19.ipynb >> $LOG 2>&1
echo "notebook exit=$? $(date)" >> $LOG
