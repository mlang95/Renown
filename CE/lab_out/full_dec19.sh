#!/bin/bash
# Dec 20: 2-7 player run on 14 workers: Era rework on, every change so far (Fear, Sacred War Doubt, Political Mastermind, Agent of Chaos, Duress deprecated, renames)
# Dark Scriptorium Doubt, Forgery 1000, Aristocratic Court Intrigue, Works 1 Industry action)
CE=/c/Users/Matt/OneDrive/Desktop/Game/CE; LOG=$CE/lab_out/full_dec19.log
echo "waiting $(date)" > $LOG
# (Dec 20: restarted with the current board — no wait)
cd $CE/references; export PYTHONPATH="C:/Users/Matt/OneDrive/Desktop/Game/CE;." PYTHONIOENCODING=utf-8
RENOWN_ERA_REWORK=1 /c/Users/Matt/anaconda3/envs/kotr/python.exe gen_settlement_board.py --data ../renown_data_d10.py --out ../lab_out/sim/board_full_dec19.html --rules ../RULES_push_simple.md >> $LOG 2>&1
echo "start $(date)" >> $LOG
cd $CE/Simulator
node sim_runner.js --board ../lab_out/sim/board_full_dec19.html --players 2,3,4,5,6,7 --games 4 --turns 40 --workers 14 --hard all --tag full_dec19 --out ../lab_out/sim/full_dec19 > $CE/lab_out/sim_full_dec19.log 2>&1
echo "sim exit=$? $(date)" >> $LOG
/c/Users/Matt/anaconda3/python.exe analyse_sim.py ../lab_out/sim/full_dec19 --base ../lab_out/sim/dec19_era_rework2 >> $LOG 2>&1
echo "done $(date)" >> $LOG
