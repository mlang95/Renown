#!/bin/bash
# E (Dec 21), compared with D. Rules unchanged. AI only: war targets need a Retinue lead of 10+ and home Bandit threat 0.3 or less
#  (replaces the Year 1-3 early-war window); an Army of 10+ that beats every war enemy's biggest Army (and the Garrison) may Lay
#  Siege / march on war targets; enemy Armies it should beat come before Settlements; an outmatched seat at war lifts Muster,
#  Siege Timer / Garrison builds (defend, siege, proxy cultures) or arms + Garrison (battle, raid).
CE=/c/Users/Matt/OneDrive/Desktop/Game/CE; LOG=$CE/lab_out/batch_dec21e.log
echo "start build $(date)" > $LOG
cd $CE/references; export PYTHONPATH="C:/Users/Matt/OneDrive/Desktop/Game/CE;." PYTHONIOENCODING=utf-8
RENOWN_ERA_REWORK=1 /c/Users/Matt/anaconda3/envs/kotr/python.exe gen_settlement_board.py --data ../renown_data_d10.py --out ../lab_out/sim/board_batch_dec21e.html --rules ../RULES_push_simple.md >> $LOG 2>&1
echo "start sim $(date)" >> $LOG
cd $CE/Simulator
RENOWN_ERA_REWORK=1 node sim_runner.js --board ../lab_out/sim/board_batch_dec21e.html --players 2,3,4,5,6 --games 4 --turns 40 --workers 14 --hard all --tag batch_dec21e --out ../lab_out/sim/batch_dec21e > $CE/lab_out/sim_batch_dec21e.log 2>&1
echo "sim exit=$? $(date)" >> $LOG
/c/Users/Matt/anaconda3/python.exe analyse_sim.py ../lab_out/sim/batch_dec21e --base ../lab_out/sim/batch_dec20d >> $LOG 2>&1
echo "done $(date)" >> $LOG
