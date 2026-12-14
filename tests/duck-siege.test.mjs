import { fresh, start, tick, tower } from "../src/docs/duck-siege/game.ts";
import assert from "node:assert/strict";
for (let defense of ["empty", "basic", "strong"]) {
  let g = fresh();
  if (defense === "empty") g.towers = [];
  if (defense === "strong")
    g.towers = Array.from({ length: 12 }, (_, i) => ({
      ...tower(i, [0, 2, 3, 1, 4][i % 5]),
      level: 2,
      hp: 240,
    }));
  let bosses = [];
  for (; g.wave <= 30; g.wave++) {
    start(g);
    for (let frame = 0; frame < 6000 && g.phase === "fight"; frame++) {
      tick(g, 0.05, () => {});
      for (let m of g.mobs) if (m.boss) bosses[g.wave] = m.boss;
    }
    assert.notEqual(g.phase, "fight");
    if (g.phase === "lost") break;
  }
  console.log(defense, g.wave, g.kills, g.score);
  if (defense === "strong") {
    assert.equal(bosses[5], 1);
    assert.equal(bosses[10], 2);
  }
  if (defense === "empty") assert.equal(g.wave, 1);
}
import {pads,at,distance,end} from '../src/docs/duck-siege/path.ts'
assert.equal(pads.length,12)
for (const p of pads) {
 const clearance=Math.min(...Array.from({length:end},(_,i)=>distance(at(i),p)))
 assert.ok(clearance>=60 && clearance<=116)
}
for (let i=1;i<end;i++) assert.ok(Math.abs(distance(at(i-1),at(i))-1)<.02)
for(let k=0;k<7;k++){
 const g=fresh();g.towers=[tower(1,k)];g.towers[0].hp=80;start(g)
 let seen=false
 for(let i=0;i<180;i++){
 tick(g,.05,()=>{})
 if(g.effects.some(e=>e.k===(k===5?7:k)))seen=true
 }
 assert.ok(seen,'Missing effect '+k)
}
