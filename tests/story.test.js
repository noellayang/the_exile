"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
require("../story");require("../game");
const D=globalThis.EXILE_STORY,E=globalThis.EXILE_ENGINE;
const ctl=new Set(["@map","@fight","@wounded","@healed","@shrine","@tower","@cliff","@little","@politics","@final","@peace","@flood","@prison","@detained","@escaped","@end","@tragedy","@leader"]);
for(const [id,d] of Object.entries(D.scenes)){
 assert.ok(d.lines.length,id);assert.ok(d.next||d.choices.length,id);
 for(const l of d.lines){assert.ok(l.text&&(!l.who||l.who==="You"||D.cats[l.who]),id);if(l.bg)assert.ok(fs.existsSync(path.join(__dirname,"../assets/backgrounds",l.bg)))}
 for(const t of [d.next,...d.choices.map(c=>c.to)].filter(Boolean))assert.ok(D.scenes[t]||ctl.has(t)||t.startsWith("@debate:")&&D.debates[t.split(":")[1]]||t.startsWith("@fight:")&&D.cats[t.split(":")[1]],id+" -> "+t);
}
for(const p of Object.values(D.places))assert.ok(fs.existsSync(path.join(__dirname,"../assets/backgrounds",p.image)),p.image);
function drain(s,choices={}){
 let guard=0;
 while(["dialogue","debate"].includes(s.mode)){
  if(s.mode==="debate"){assert.ok(E.debateChoice(s,choices["debate:"+s.debate.id]??0));assert.ok(E.debateNext(s));continue;}
  assert.ok(++guard<200,"loop");assert.ok(E.valid(s));
  const d=D.scenes[s.node];
  let i=null;
  if(s.line===d.lines.length-1&&d.choices.length){
   i=choices[s.node]??d.choices.findIndex(c=>E.eligible(s,c));
   assert.ok(E.eligible(s,d.choices[i]),s.node+" "+i);
  }
  assert.ok(E.advance(s,i),s.node);
 }
 assert.ok(E.valid(s));
}
function go(s,place,choices={}){assert.ok(s.mode==="map",s.mode);assert.ok(E.enter(s,place),place);assert.ok(E.talk(s),place+" "+s.phase);drain(s,choices)}
function first({glass=true,heal=true,lose=false}={}){
 const s=E.stateNew();assert.equal(s.met.length,0);drain(s,{intro:glass?0:1});assert.equal(E.enter(s,"camp"),false);
 if(glass){go(s,"glass");assert.ok(E.enter(s,"glass"));assert.ok(E.inspect(s));assert.ok(E.openMap(s))}
 go(s,"rust");assert.equal(s.mode,"fight");assert.ok(s.met.includes("Calderasnow"));
 if(lose){while(s.mode==="fight")E.fight(s,"bite");assert.equal(s.mode,"dead");return s}
 while(s.mode==="fight")assert.ok(E.fight(s,"scratch"));assert.equal(s.node,"rust_win");
 drain(s,{rust_win:heal&&glass?0:1});
 if(heal&&!glass){go(s,"glass");assert.ok(E.enter(s,"glass"));assert.ok(E.inspect(s));assert.ok(E.openMap(s));go(s,"rust",{rust_wait:0})}
 assert.ok(s.flags.rustVisited);
 go(s,"rail",{rail_intro:0,rail_city:0});
 assert.equal(s.deaths.includes("Calderasnow"),!heal);assert.equal(s.phase,"shrine");return s;
}
function tower(s,expose=false){
 go(s,"shrine");go(s,"camp",{tower_intro:expose?1:0});go(s,"crossing",{cliff_end:expose?0:1});
 if(expose){assert.equal(s.phase,"prison");return}
 go(s,"camp");assert.equal(s.phase,"politics");
}
function finish(s,secret=0){
 go(s,"camp");if(s.phase==="final")go(s,"sluice",{little_verdict:secret});if(s.mode==="fight"){while(s.mode==="fight")E.fight(s,"scratch");drain(s)}assert.equal(s.phase,"aftermath");go(s,"east");assert.equal(s.mode,"ending");assert.ok(E.valid(JSON.parse(JSON.stringify(s))));
}
const peaceful=first();tower(peaceful);
 go(peaceful,"glass",{reed_politics:0});go(peaceful,"rail",{rail_politics:0});go(peaceful,"rust",{rust_politics:0});go(peaceful,"crossing",{cliff_politics:0});go(peaceful,"cemetery",{grave_little:0});
 assert.ok(E.coalition(peaceful));assert.equal(E.bond(peaceful,"Littlefall"),4);finish(peaceful,0);assert.equal(peaceful.outcome,"peace");assert.equal(peaceful.deaths.length,0);assert.equal(peaceful.met.length,8);
const evil=first({glass:false,heal:true});tower(evil);
 go(evil,"rust",{rust_politics:1,"debate:cal":1,cal_verdict:1});assert.ok(evil.companion);assert.ok(evil.deaths.includes("Brassstar"));
 go(evil,"crossing",{"debate:cliff":1,cliff_verdict:1});assert.ok(evil.deaths.includes("Kestralstar"));
 go(evil,"cemetery",{grave_little:0});finish(evil,3);assert.equal(evil.outcome,"flood");assert.ok(evil.deaths.includes("Coldsky")&&evil.deaths.includes("Reedtail")&&evil.deaths.includes("Acornburr"));assert.ok(!evil.deaths.includes("Calderasnow"));assert.equal(E.background(evil,"glass"),"glass-flooded.jpg");
const tragic=first();tower(tragic);go(tragic,"cemetery",{grave_little:0});finish(tragic,2);assert.equal(tragic.outcome,"tragedy");assert.ok(tragic.deaths.includes("Littlefall"));assert.ok(!tragic.flood);
const distant=first({glass:false,heal:false});go(distant,"shrine");go(distant,"camp");go(distant,"crossing");go(distant,"camp",{little_intro:2});finish(distant);assert.equal(distant.outcome,"flood");assert.ok(distant.deaths.includes("Calderasnow"));
const detained=first();tower(detained,true);assert.equal(detained.place,"prison");assert.equal(E.openMap(detained),false);assert.ok(E.talk(detained));drain(detained,{prison:1});assert.equal(detained.outcome,"detained");
const escaped=first();tower(escaped,true);assert.ok(E.talk(escaped));drain(escaped,{prison:0});assert.equal(escaped.outcome,"escaped");assert.equal(escaped.phase,"aftermath");
const leader=first();tower(leader);go(leader,"rust",{rust_politics:1,cal_verdict:0});assert.ok(leader.companion);go(leader,"cemetery");go(leader,"camp");go(leader,"sluice",{little_verdict:2});assert.equal(leader.mode,"fight");const enemy=leader.fight.enemy;E.fight(leader,"scratch");assert.equal(leader.fight.enemy,enemy-16);while(leader.mode==="fight")E.fight(leader,"scratch");drain(leader);
assert.ok(E.enter(leader,"camp"));const point=E.checkpoint(leader);assert.ok(point);assert.ok(E.talk(leader));drain(leader);assert.equal(leader.fight.opponent,"Kestralstar");while(leader.mode==="fight")E.fight(leader,"scratch");drain(leader);assert.equal(leader.outcome,"leader");
const restored=E.restoreCheckpoint(point);assert.equal(restored.mode,"location");assert.equal(restored.phase,"aftermath");assert.ok(!restored.deaths.includes("Kestralstar"));
first({lose:true});assert.equal(D.initialGraves.length,3);
console.log("PASS: both openings, hidden heal, fight victory/loss, all branches, coalition, city flood, companion, detention/escape, biography discovery and save state.");
