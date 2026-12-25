#!/bin/bash
# Dec 20: Shassolin AI Domain goal A/B (on = Prowess capped at Rising, Industry Established after 1 Sovereign, Sovereign after 2)
CE=/c/Users/Matt/OneDrive/Desktop/Game/CE; cd $CE/Simulator
COMMON="--board ../lab_out/sim/board_shas.html --players 4 --cultures Shassolin,Voldrastel,Trusteki,Ithiss,Kraghs,Madekites --maps all --games 4 --turns 40 --workers 7 --hard all --seed 2012"
AI_DOM_CAP='{"cult":{}}' node sim_runner.js $COMMON --tag shas_off --out ../lab_out/sim/shas_off > ../lab_out/sim_shas_off.log 2>&1 &
node sim_runner.js $COMMON --tag shas_on --out ../lab_out/sim/shas_on > ../lab_out/sim_shas_on.log 2>&1
wait
echo "done $(date)" >> ../lab_out/sim_shas_on.log
