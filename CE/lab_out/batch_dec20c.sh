#!/bin/bash
# C (Dec 20 evening): + Exposed AI, Polish House 5000 / Jewelry Foundry 3000, Interrogation Chambers Extort 5000, Execution Dock Prepared 1,
# Ordnance Yard Siege Timer -2, Fortified Church Upkeep -5000, unlock combiner (text only), Faith edits
# (Animal Husbandry Upkeep -2000, Bakery/Cidery/Meadery seasonal Faith, Grand Tournament Faith cut, Smokehouse Upkeep -2000, List Yard Faith while not at War), Era Army cost (2500 per Era, Collapse 10000;
# Muster and Spoils the same; Retinue changes free). Cunning Doubt stays 2 (a Doubt 1 run was stopped). Compared with B.
# Dec 20 batch: 2-6 players (7 dropped) on 7 workers, Era rework on, same settings as full_dec19; compared against full_dec19.
# Since full_dec19: Shassolin Domain caps (AI), Workyard Build Timer -1, Crossroads Market (was Bridges), Market Hall (was Aqueducts),
# Cathedral Reach +1 / Exalted Basilica Reach removed, March-Tower Speed +1 Supply -1000, Center of Commerce rework, flat road Speed,
# AI gold sink on Infrastructure / Wonders, Roots one per Settlement, Renown objective names.
CE=/c/Users/Matt/OneDrive/Desktop/Game/CE; LOG=$CE/lab_out/batch_dec20c.log
echo "start build $(date)" > $LOG
cd $CE/references; export PYTHONPATH="C:/Users/Matt/OneDrive/Desktop/Game/CE;." PYTHONIOENCODING=utf-8
RENOWN_ERA_REWORK=1 /c/Users/Matt/anaconda3/envs/kotr/python.exe gen_settlement_board.py --data ../renown_data_d10.py --out ../lab_out/sim/board_batch_dec20c.html --rules ../RULES_push_simple.md >> $LOG 2>&1
echo "start sim $(date)" >> $LOG
cd $CE/Simulator
node sim_runner.js --board ../lab_out/sim/board_batch_dec20c.html --players 2,3,4,5,6 --games 4 --turns 40 --workers 14 --hard all --tag batch_dec20c --out ../lab_out/sim/batch_dec20c > $CE/lab_out/sim_batch_dec20c.log 2>&1
echo "sim exit=$? $(date)" >> $LOG
/c/Users/Matt/anaconda3/python.exe analyse_sim.py ../lab_out/sim/batch_dec20c --base ../lab_out/sim/batch_dec20b >> $LOG 2>&1
echo "done $(date)" >> $LOG
