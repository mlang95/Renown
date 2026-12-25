#!/usr/bin/env node
/* map_svg.js - the printed map drawn by the video game's own map code (references/board/js/60_map.js, 61_atlas.js), so paper and screen match.
   node map_svg.js PAGE.html STYLE(atlas|pixel) [res]   stdin: an exported map (gen.js exportMap)   stdout: {"svg","W","H","R"} (R = one hex's radius in the drawing's units) */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const { newWorld } = require(path.join(__dirname, "..", "Simulator", "engine", "load_board.js"));
const [page, style, res] = process.argv.slice(2);
const w = newWorld(1, page), grid = fs.readFileSync(0, "utf8");
w.__GRID = grid; w.__STYLE = style; w.__RES = res === "res";
process.stdout.write(vm.runInContext(`(()=>{
  const g=JSON.parse(__GRID),M=mapState();M.grid=g;M.cols=g.width;M.rows=g.height;M.seed=String(g.seed||"");MAPVIEW=null;MAP_BASE=null;
  MAPSTYLE=__STYLE==="atlas"&&DATA.atlas?"atlas":"pixel";PIECESTYLE=MAPSTYLE;resShown=()=>__RES;
  try{mapLayers(M);}catch(e){if(!MAP_BASE)throw e;}   // the pieces need a game; the ground is all the print wants
  const R=15,dx=1.5*R,dy=Math.sqrt(3)*R;
  return JSON.stringify({svg:"<defs>"+MAP_BASE.defs+"</defs>"+MAP_BASE.base,W:(g.width-1)*dx+2*R,H:g.height*dy+(g.width>1?dy/2:0),R});})()`, w));
