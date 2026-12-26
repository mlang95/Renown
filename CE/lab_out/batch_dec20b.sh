#!/bin/bash
# B (Dec 20 afternoon): + two-Domain Sovereigns, Cunning cultures play Cunning (also as Vassals / allies), Supply reductions cut (designer edit). 14 workers. A = the stopped 366-game run.
# Dec 20 batch: 2-6 players (7 dropped) on 7 workers, Era rework on, same settings as full_dec19; compared against full_dec19.
# Since full_dec19: Shassolin Domain caps (AI), Workyard Build Timer -1, Crossroads Market (was Bridges), Market Hall (was Aqueducts),
# Cathedral Reach +1 / Exalted Basilica Reach removed, March-Tower Speed +1 Supply -1000, Center of Commerce rework, flat road Speed,
# AI gold sink on Infrastructure / Wonders, Roots one per Settlement, Renown objective names.
CE=/c/Users/Matt/OneDrive/Desktop/Game/CE; LOG=$CE/lab_out/batch_dec20b.log
echo "start build $(date)" > $LOG
cd $CE/references; export PYTHONPATH="C:/Users/Matt/OneDrive/Desktop/Game/CE;." PYTHONIOENCODING=utf-8
RENOWN_ERA_REWORK=1 /c/Users/Matt/anaconda3/envs/kotr/python.exe gen_settlement_board.py --data ../renown_data_d10.py --out ../lab_out/sim/board_batch_dec20b.html --rules ../RULES_push_simple.md >> $LOG 2>&1
echo "start sim $(date)" >> $LOG
cd $CE/Simulator
node sim_runner.js --board ../lab_out/sim/board_batch_dec20b.html --players 2,3,4,5,6 --games 4 --turns 40 --workers 14 --hard all --tag batch_dec20b --out ../lab_out/sim/batch_dec20b > $CE/lab_out/sim_batch_dec20b.log 2>&1
echo "sim exit=$? $(date)" >> $LOG
/c/Users/Matt/anaconda3/python.exe analyse_sim.py ../lab_out/sim/batch_dec20a --base ../lab_out/sim/full_dec19_2to6 >> $LOG 2>&1; /c/Users/Matt/anaconda3/python.exe analyse_sim.py ../lab_out/sim/batch_dec20b --base ../lab_out/sim/batch_dec20a >> $LOG 2>&1
echo "done $(date)" >> $LOG
