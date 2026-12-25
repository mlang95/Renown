#!/bin/bash
# Dec 19: batch 2 (Hamlet under Your Capital, Endorsed Build Timer -2, Caravan Rising, Holding Timer = cost/1000,
# Settlement tax = 1000 x Reach, Hamlet no tax/Reach, Works-chain Upkeep -1000) vs the running Era A/B; same settings
CE=/c/Users/Matt/OneDrive/Desktop/Game/CE
cd $CE/Simulator
LOG=$CE/lab_out/batch2_dec19.log
echo "waiting $(date)" > $LOG
until grep -q "^done" $CE/lab_out/era_ab_dec19.log 2>/dev/null; do sleep 60; done
echo "start $(date)" >> $LOG
run() { node sim_runner.js --board ../lab_out/sim/board_era_$1.html --players 2,3,4 --games 4 --turns 40 --workers 7 --hard all --tag dec19_era_$1 --out ../lab_out/sim/dec19_era_$1 > $CE/lab_out/sim_era_$1.log 2>&1; echo "$1 sim exit=$? $(date)" >> $LOG; }
run rework2   # 7 workers; no base2 (compare base, rework, rework2)
/c/Users/Matt/anaconda3/python.exe analyse_sim.py ../lab_out/sim/dec19_era_rework2 --base ../lab_out/sim/dec19_era_base > $CE/lab_out/rework2_vs_base.txt 2>&1
/c/Users/Matt/anaconda3/python.exe analyse_sim.py ../lab_out/sim/dec19_era_rework2 --base ../lab_out/sim/dec19_era_rework >> $LOG 2>&1
echo "done $(date)" >> $LOG
