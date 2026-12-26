#!/bin/bash
# Dec 19: Era rework A/B — 2-4 player games, Hard AI, 40 turns; switch on vs off, 7 workers each, side by side
CE=/c/Users/Matt/OneDrive/Desktop/Game/CE
cd $CE/Simulator
LOG=$CE/lab_out/era_ab_dec19.log
echo "start $(date)" > $LOG
run() { node sim_runner.js --board ../lab_out/sim/board_era_$1.html --players 2,3,4 --games 4 --turns 40 --workers 7 --hard all --tag dec19_era_$1 --out ../lab_out/sim/dec19_era_$1 > $CE/lab_out/sim_era_$1.log 2>&1; echo "$1 sim exit=$? $(date)" >> $LOG; }
run rework & run base & wait
/c/Users/Matt/anaconda3/python.exe analyse_sim.py ../lab_out/sim/dec19_era_base >> $LOG 2>&1
/c/Users/Matt/anaconda3/python.exe analyse_sim.py ../lab_out/sim/dec19_era_rework --base ../lab_out/sim/dec19_era_base >> $LOG 2>&1
echo "done $(date)" >> $LOG
