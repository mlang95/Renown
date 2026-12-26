#!/bin/bash
# Overnight Dec 19: game simulation (504 games, Hard AI) then the combat tournament + Combat Lab
CE=/c/Users/Matt/OneDrive/Desktop/Game/CE
LOG=$CE/lab_out/overnight_dec19.log
echo "sim start $(date)" > $LOG
cd $CE/Simulator
node sim_runner.js --board ../references/settlement_board.html --players 4,5,6,7 --games 6 --turns 40 --workers 14 --hard all --tag dec19_sim --out ../lab_out/sim/dec19_sim >> $CE/lab_out/sim_dec19.log 2>&1
echo "sim exit=$? $(date)" >> $LOG
/c/Users/Matt/anaconda3/python.exe analyse_sim.py ../lab_out/sim/dec19_sim --base ../lab_out/sim/dec18_p47_siege >> $CE/lab_out/sim_dec19.log 2>&1
echo "analysis exit=$? $(date)" >> $LOG
bash $CE/lab_out/run_dec19_artic.sh
echo "all done $(date)" >> $LOG
