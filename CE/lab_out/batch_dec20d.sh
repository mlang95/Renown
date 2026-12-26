#!/bin/bash
# D (Dec 20 night), compared with C:
#  Rules: Bandit Camps from Spring of Year 2 (turn-1 camps tried and reverted); Fortified Church Immune list (A, B & C split);
#  Mounting Panic Doubt 2 per besieged Settlement; Capture/Sack: owner Doubt 5 + attacker Imperial Overstretch Doubt 5 (Imperial
#  Palace immune); Convert: both Doubt 5; Victory Rush per Victory on Established Prowess; PO floors Sovereign Piety 0, Exalted
#  Basilica 2; a lost Sally Forth resolves the Siege for the besieger; Siege income (Extort the Holding income on each Siege
#  Timer count-down); Muster text (Era's Army cost); Pillage glossary (no free Supply); Army prints as Force.
#  AI: early war (Prowess cultures, war 3+, Years 1-3: expansion targets, no war-machine hold-back); home check passes when
#  the field Army beats their best (hunt first) or every Settlement's Siege Timer covers the march home; Siege income in the
#  war cash check.
CE=/c/Users/Matt/OneDrive/Desktop/Game/CE; LOG=$CE/lab_out/batch_dec20d.log
echo "start build $(date)" > $LOG
cd $CE/references; export PYTHONPATH="C:/Users/Matt/OneDrive/Desktop/Game/CE;." PYTHONIOENCODING=utf-8
RENOWN_ERA_REWORK=1 /c/Users/Matt/anaconda3/envs/kotr/python.exe gen_settlement_board.py --data ../renown_data_d10.py --out ../lab_out/sim/board_batch_dec20d.html --rules ../RULES_push_simple.md >> $LOG 2>&1
echo "start sim $(date)" >> $LOG
cd $CE/Simulator
RENOWN_ERA_REWORK=1 node sim_runner.js --board ../lab_out/sim/board_batch_dec20d.html --players 2,3,4,5,6 --games 4 --turns 40 --workers 14 --hard all --tag batch_dec20d --out ../lab_out/sim/batch_dec20d > $CE/lab_out/sim_batch_dec20d.log 2>&1
echo "sim exit=$? $(date)" >> $LOG
/c/Users/Matt/anaconda3/python.exe analyse_sim.py ../lab_out/sim/batch_dec20d --base ../lab_out/sim/batch_dec20c >> $LOG 2>&1
echo "done $(date)" >> $LOG
