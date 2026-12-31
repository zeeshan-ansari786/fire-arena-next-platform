import fs from "node:fs";import path from "node:path";
const bad=/frearena|FREARENA|Free Arena(?! Hub)/;let hits=[];
function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){if(["node_modules",".next",".git"].includes(e.name))continue;const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(/\.(ts|tsx|md|json|css|mjs)$/.test(e.name)){const s=fs.readFileSync(p,"utf8");s.split("\n").forEach((l,i)=>{if(bad.test(l)&&!l.includes("ffarena.in"))hits.push(`${p}:${i+1}:${l.trim()}`)})}}}
walk("src");walk("docs");if(hits.length){console.error(hits.join("\n"));process.exit(1)}console.log("brand ok: Fire Arena");
