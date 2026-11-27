@echo off
REM ============================================================================
REM Turn-matched tournament  -  CE build (separate from run_tournament_d10.bat)
REM
REM   1. Simulate all-AI games with build plans (Simulator\sim_runner.js --plans, plans in Simulator\plans.json)
REM   2. Every player-turn with an Army becomes a build (its real Holdings, Standings, gear and size);
REM      builds fight only builds of the same turn (run_turn_tournament_d10.py, d10 engine, optimal play)
REM   3. Report: economy / Public Order by plan, turn spikes, cost-effective defence, demolition, cultures,
REM      Battles against Bandits
REM
REM   Output: CE\lab_out\sim\<SIM_TAG>\  and  CE\lab_out\turn_tm\<TAG>\report.md
REM   Dice: the same as the last ordinary tournament (lab_out\last_run.json).
REM ============================================================================
setlocal
cd /d "%~dp0"

REM --- Interpreters: PY runs the combat engine (as run_tournament_d10.bat); PY_REPORT needs matplotlib for the charts ---
set PY="C:\Users\Matt\AppData\Local\Programs\Python\Python39\python.exe"
set PY_REPORT="C:\Users\Matt\anaconda3\python.exe"
set NODE="C:\Program Files\nodejs\node.exe"
if not exist %NODE% set NODE=node

REM ============================ SIMULATION ====================================
REM SKIP_SIM : 1 = reuse an existing SIM_TAG (only fight + report)
REM PLANS    : all, or a comma-separated list from Simulator\plans.json (Natural, Levy, Man-at-Arms, Sergeant, Knight)
REM PLAN_DEAL: fit = each seat gets a plan that suits its culture's Domains; random = any plan
set SIM_TAG=TM_plans
set SKIP_SIM=0
set PLAYERS=4,5
set MAPS=Default,Wheat Fields
set GAMES=10
set TURNS=30
set PLANS=all
set PLAN_DEAL=fit
set SIM_WORKERS=6

REM ============================ TOURNAMENT ====================================
REM BUCKET  : turns per bucket (1 = only the exact same turn fights)
REM MIN_SIZE: smallest Army (Retinues) that enters the pool
REM RUNS    : battles per ordered pairing
set TAG=
set BUCKET=1
set MIN_SIZE=5
set RUNS=25
set MODE=optimal
set WORKERS=8
set SLOT_BUDGET=auto

if "%SKIP_SIM%"=="1" goto fight
echo --- Simulating games with build plans -> lab_out\sim\%SIM_TAG% ---
pushd Simulator
%NODE% sim_runner.js --players %PLAYERS% --maps "%MAPS%" --games %GAMES% --turns %TURNS% --workers %SIM_WORKERS% --plans %PLANS% --plan-deal %PLAN_DEAL% --tag %SIM_TAG%
if errorlevel 1 (popd & echo SIMULATION FAILED & pause & exit /b 1)
popd

:fight
set TAGARG=
if not "%TAG%"=="" set TAGARG=--tag %TAG%
echo --- Turn-matched battles ---
%PY% run_turn_tournament_d10.py --sims %SIM_TAG% %TAGARG% --bucket %BUCKET% --min-size %MIN_SIZE% --runs %RUNS% --mode %MODE% --workers %WORKERS% --slot-budget %SLOT_BUDGET%
if errorlevel 1 (echo TOURNAMENT FAILED & pause & exit /b 1)
if "%TAG%"=="" set TAGARG=--tag TM_%SIM_TAG%
echo --- Report with charts ---
%PY_REPORT% run_turn_tournament_d10.py --report-only %TAGARG%
echo.
echo Done. Report: lab_out\turn_tm\%TAG%  (default folder TM_%SIM_TAG%)
pause
