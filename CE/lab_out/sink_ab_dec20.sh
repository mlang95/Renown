#!/bin/bash
# Dec 20: AI gold sink A/B (on = spare-gold lift on Infrastructure / Wonder Improves; off = AI_INFRA sink 0). Starts after the Shassolin A/B.
CE=/c/Users/Matt/OneDrive/Desktop/Game/CE
until grep -q "^done" $CE/lab_out/sim_shas_on.log 2>/dev/null; do sleep 30; done
cd $CE/references; export PYTHONPATH="C:/Users/Matt/OneDrive/Desktop/Game/CE;." PYTHONIOENCODING=utf-8
RENOWN_ERA_REWORK=1 /c/Users/Matt/anaconda3/envs/kotr/python.exe gen_settlement_board.py --data ../renown_data_d10.py --out ../lab_out/sim/board_sink.html --rules ../RULES_push_simple.md > ../lab_out/sink_board.log 2>&1
cd $CE/Simulator
COMMON="--board ../lab_out/sim/board_sink.html --players 4 --maps all --games 4 --turns 40 --workers 7 --hard all --seed 2013"
AI_INFRA='{"sink":0}' node sim_runner.js $COMMON --tag sink_off --out ../lab_out/sim/sink_off > ../lab_out/sim_sink_off.log 2>&1 &
node sim_runner.js $COMMON --tag sink_on --out ../lab_out/sim/sink_on > ../lab_out/sim_sink_on.log 2>&1
wait
echo "done $(date)" >> ../lab_out/sim_sink_on.log
