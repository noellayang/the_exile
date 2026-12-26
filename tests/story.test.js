"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
require("../story");require("../game");
const D=globalThis.EXILE_STORY,E=globalThis.EXILE_ENGINE;
const ctl=new Set(["@map","@fight","@wounded","@healed","@shrine","@tower","@cliff","@little","@politics","@final","@flood","@prison","@detained","@escaped","@end","@tragedy","@leader","@cal_private","@cal_loss","@cliff_loss","@night","@morning","@kestral_done"]);
for(const [id,d] of Object.entries(D.scenes)){
 assert.ok(d.lines.length,id);assert.ok(d.next||d.choices.length,id);
 for(const l of d.lines){assert.ok(l.text&&(!l.who||l.who==="You"||D.cats[l.who]),id);if(l.bg)assert.ok(fs.existsSync(path.join(__dirname,"../assets/backgrounds",l.bg)))}
 for(const t of [d.next,...d.choices.map(c=>c.to)].filter(Boolean))assert.ok(D.scenes[t]||ctl.has(t)||t.startsWith("@debate:")&&D.debates[t.split(":")[1]]||t.startsWith("@fight:")&&D.cats[t.split(":")[1]],id+" -> "+t);
}
for(const p of Object.values(D.places))assert.ok(fs.existsSync(path.join(__dirname,"../assets/backgrounds",p.image)),p.image);
function drain(s,choices={}){
 let guard=0;
 while(["dialogue","debate","result"].includes(s.mode)){
  assert.ok(++guard<200,"loop");
  assert.ok(E.valid(s),s.mode);
  if(s.mode==="result"){assert.ok(s.trialResult.result);assert.ok(E.acceptResult(s));continue;}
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
 assert.equal(s.deaths.includes("Calderasnow"),false);assert.equal(!!s.flags.calUnhealed,!heal);assert.equal(s.phase,"shrine");return s;
}
function tower(s,expose=false){
 go(s,"shrine");go(s,"camp",{tower_intro:expose?1:0});go(s,"crossing",{cliff_end:expose?0:1});
 if(expose){assert.equal(s.phase,"prison");return}
 go(s,"camp");assert.equal(s.phase,"politics");
}
function endEast(s){if(s.outcome!=="escaped"){go(s,"camp");assert.ok(s.flags.kestralTalk)}go(s,"east");assert.equal(s.mode,"ending");assert.ok(E.valid(JSON.parse(JSON.stringify(s))))}
function final(s,opts={}){go(s,"camp");if(s.phase==="final")go(s,"sluice",opts);}
function discover(s){assert.equal(s.phase,"night");assert.equal(s.day,1);assert.ok(!s.deaths.includes("Littlefall"));assert.deepEqual(E.unlocked(s),["camp"]);assert.equal(E.enter(s,"rail"),false);go(s,"camp");assert.equal(s.phase,"morning");assert.equal(s.day,2);assert.ok(!s.deaths.includes("Littlefall"));go(s,"rail");assert.equal(s.phase,"aftermath");assert.ok(s.deaths.includes("Littlefall"))}
const peaceful=first();tower(peaceful);
go(peaceful,"glass");go(peaceful,"rail");go(peaceful,"rust");go(peaceful,"crossing");go(peaceful,"cemetery");assert.ok(E.coalition(peaceful));final(peaceful);assert.equal(peaceful.mode,"fight");assert.ok(peaceful.flags.littleMoral);while(peaceful.mode==="fight")E.fight(peaceful,"scratch");assert.equal(peaceful.node,"little_tragedy_moral");assert.match(D.scenes[peaceful.node].lines.map(x=>x.text).join(" "),/Thanks for being the one cat/);drain(peaceful);discover(peaceful);endEast(peaceful);assert.equal(peaceful.outcome,"tragedy");assert.deepEqual(peaceful.deaths,["Littlefall"]);
const bad=first({heal:false});tower(bad);go(bad,"rust",{rust_politics:1,"debate:cal":1});assert.ok(bad.companion);assert.ok(bad.deaths.includes("Acornburr")&&bad.deaths.includes("Brassstar"));assert.match(bad.verdicts.cal.result,/dead/);
go(bad,"crossing",{"debate:cliff":1});assert.ok(bad.deaths.includes("Cliffspring"));assert.ok(!bad.flags.cliffPersuaded);go(bad,"cemetery");final(bad,{"debate:little":1,little_standoff:1});assert.equal(bad.outcome,"flood");assert.ok(!bad.deaths.includes("Calderasnow"));assert.ok(bad.deaths.includes("Coldsky"));endEast(bad);
const tragic=first();tower(tragic);go(tragic,"cemetery");final(tragic,{"debate:little":1,little_standoff:0});assert.equal(tragic.mode,"fight");while(tragic.mode==="fight")E.fight(tragic,"scratch");assert.equal(tragic.node,"little_tragedy");assert.ok(!tragic.flags.littleMoral);drain(tragic);discover(tragic);assert.equal(tragic.outcome,"tragedy");assert.equal(E.actions(tragic,"camp")[0].node,"kestral_last");endEast(tragic);
const distant=first({glass:false,heal:false});go(distant,"shrine");go(distant,"camp");go(distant,"crossing");go(distant,"camp",{little_intro:2});final(distant);assert.equal(distant.outcome,"flood");assert.ok(distant.deaths.includes("Calderasnow"));endEast(distant);
const detained=first();tower(detained,true);assert.equal(detained.phase,"prison");assert.ok(E.talk(detained));drain(detained,{prison:1});assert.equal(detained.outcome,"detained");
const escaped=first();tower(escaped,true);assert.ok(E.talk(escaped));drain(escaped,{prison:0});assert.equal(escaped.outcome,"escaped");endEast(escaped);
const leader=first();tower(leader);go(leader,"rust",{rust_politics:1});assert.ok(leader.companion);go(leader,"crossing",{"debate:cliff":2});assert.ok(leader.flags.cliffPersuaded);assert.ok(!leader.deaths.includes("Kestralstar"));go(leader,"shrine");go(leader,"cemetery");final(leader,{"debate:little":1});assert.equal(leader.mode,"fight");assert.deepEqual(E.battleAllies(leader,"Littlefall"),["Calderasnow"]);const enemy=leader.fight.enemy;E.fight(leader,"scratch");assert.equal(leader.fight.enemy,enemy-16);while(leader.mode==="fight")E.fight(leader,"scratch");drain(leader);discover(leader);
assert.ok(E.enter(leader,"camp"));const save=E.checkpoint(leader);assert.ok(E.talk(leader));drain(leader);assert.equal(leader.fight.opponent,"Kestralstar");assert.deepEqual(E.battleAllies(leader,"Kestralstar"),["Calderasnow","Cliffspring"]);const hp=leader.fight.enemy;E.fight(leader,"scratch");assert.equal(leader.fight.enemy,hp-18);while(leader.mode==="fight")E.fight(leader,"scratch");drain(leader);assert.equal(leader.outcome,"leader");assert.ok(leader.deaths.includes("Kestralstar"));const restored=E.restoreCheckpoint(save);assert.equal(restored.phase,"aftermath");assert.ok(!restored.deaths.includes("Kestralstar"));
const noCoalition=first();tower(noCoalition);go(noCoalition,"cemetery");final(noCoalition);assert.equal(noCoalition.mode,"fight");while(noCoalition.mode==="fight")E.fight(noCoalition,"guard");drain(noCoalition);assert.equal(noCoalition.outcome,"flood");assert.ok(!noCoalition.deaths.includes("Littlefall"));endEast(noCoalition);
const unresolved=first();tower(unresolved);go(unresolved,"cemetery");final(unresolved,{"debate:little":2,little_standoff:0});assert.equal(unresolved.mode,"fight");assert.equal(unresolved.verdicts.little.outcome,"unresolved");while(unresolved.mode==="fight")E.fight(unresolved,"scratch");assert.equal(unresolved.node,"little_tragedy");drain(unresolved);discover(unresolved);
assert.ok(!D.endings.peace&&!D.scenes.little_safe);
// Every response is mapped to exactly one of the three Cliffspring meters across all five questions.
for(const r of D.debates.cliff.rounds){assert.deepEqual(r.choices.map(x=>[x[2],x[3],x[5]??0]),[[2,0,0],[0,2,0],[0,0,2]])}
const untrusted=first();go(untrusted,"shrine");go(untrusted,"camp");go(untrusted,"crossing",{cliff_roof:1,cliff_end:2});go(untrusted,"camp");go(untrusted,"crossing",{"debate:cliff":2});assert.equal(untrusted.verdicts.cliff.persuasion,6);assert.equal(!!untrusted.flags.cliffPersuaded,false);assert.match(untrusted.verdicts.cliff.result,/does not trust/);
// Exercise the actual early termination and the fifth-question fallback.
const trial=first();tower(trial);assert.ok(E.enter(trial,"crossing"));assert.ok(E.talk(trial));while(trial.mode==="dialogue")E.advance(trial);for(let i=0;i<3;i++){assert.equal(trial.debate.round,i);assert.ok(E.debateChoice(trial,2));assert.ok(E.debateNext(trial))}assert.equal(trial.mode,"result");assert.equal(trial.trialResult.persuasion,6);assert.ok(E.valid(JSON.parse(JSON.stringify(trial))));assert.equal(E.debateChoice(trial,0),false);drain(trial);assert.ok(trial.flags.cliffPersuaded);
const neutral=first();tower(neutral);assert.ok(E.enter(neutral,"rail"));assert.ok(E.talk(neutral));while(neutral.mode==="dialogue")E.advance(neutral);for(let i=0;i<5;i++){assert.equal(neutral.debate.round,i);E.debateChoice(neutral,2);E.debateNext(neutral)}assert.equal(neutral.mode,"result");assert.equal(neutral.verdicts.rail.outcome,"unresolved");drain(neutral);
first({lose:true});assert.equal(D.initialGraves.length,3);
console.log("PASS: all story routes, trial thresholds and result persistence, delayed discovery, partner assistance, leadership gating, flood, detention and restoration.");
