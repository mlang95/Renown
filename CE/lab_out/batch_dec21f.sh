#!/bin/bash
# F (Dec 21), compared with E.
#  Rules: Sack gives the sacker no Imperial Overstretch; Settlement Siege Timers doubled (Village 2, Town 4, City 6, Metropolis 8);
#  income edits (Apiary, Plant Nursery, Herb Garden, Vine Nursery, Vineyard, Arboretum, Arable Land, Bakery, Brewhouse, Meadery,
#  Winery, Cidery, Mill); Bakery Faith in Summer, Cidery in Fall.
#  AI: no war target that can't be besieged (Hamlet, or already under a Siege / Capture / Sack Timer); war chest (keep one
#  Force's raise cost while a rival could beat it; only Muster spends it).
CE=/c/Users/Matt/OneDrive/Desktop/Game/CE; LOG=$CE/lab_out/batch_dec21f.log
echo "start build $(date)" > $LOG
cd $CE/references; export PYTHONPATH="C:/Users/Matt/OneDrive/Desktop/Game/CE;." PYTHONIOENCODING=utf-8
RENOWN_ERA_REWORK=1 /c/Users/Matt/anaconda3/envs/kotr/python.exe gen_settlement_board.py --data ../renown_data_d10.py --out ../lab_out/sim/board_batch_dec21f.html --rules ../RULES_push_simple.md >> $LOG 2>&1
echo "start sim $(date)" >> $LOG
cd $CE/Simulator
RENOWN_ERA_REWORK=1 node sim_runner.js --board ../lab_out/sim/board_batch_dec21f.html --players 2,3,4,5,6 --games 4 --turns 40 --workers 14 --hard all --tag batch_dec21f --out ../lab_out/sim/batch_dec21f > $CE/lab_out/sim_batch_dec21f.log 2>&1
echo "sim exit=$? $(date)" >> $LOG
/c/Users/Matt/anaconda3/python.exe analyse_sim.py ../lab_out/sim/batch_dec21f --base ../lab_out/sim/batch_dec21e >> $LOG 2>&1
echo "done $(date)" >> $LOG
