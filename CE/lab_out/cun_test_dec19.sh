#!/bin/bash
# Dec 19: Cunning AI changes (odds count Clandestine / Jester / Forgery, Clandestine protects own Envoy, no default Oppose)
# + Dark Scriptorium Extort 1000 + Works 1 Industry action: board_cun_rework vs board_era_rework2 (before), same seeds; after batch 2
CE=/c/Users/Matt/OneDrive/Desktop/Game/CE; cd $CE/Simulator; LOG=$CE/lab_out/cun_test_dec19.log
echo "waiting $(date)" > $LOG
# starts at once (user: another 7 cores)
echo "start $(date)" >> $LOG
run() { node sim_runner.js --board ../lab_out/sim/board_$1.html --players 3,4 --games 2 --turns 40 --workers $3 --hard all --tag cun_$2 --out ../lab_out/sim/cun_$2 > $CE/lab_out/sim_cun_$2.log 2>&1; echo "$2 exit=$? $(date)" >> $LOG; }
run era_rework2 before 3 & run cun_rework after 4 & wait
echo "done $(date)" >> $LOG
