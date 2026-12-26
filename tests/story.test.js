"use strict";
const assert=require("node:assert/strict");
require("../story.js");require("../game.js");
const D=globalThis.EXILE_STORY,E=globalThis.EXILE_ENGINE;
for(const [id,s] of Object.entries(D.scenes)){
  assert.ok(D.places[s.place],id+" place");
  assert.ok(s.lines.length,id+" lines");
  for(const l of s.lines)assert.ok(l.text&&(!l.speaker||l.speaker==="You"||D.cats[l.speaker]),id+" speaker");
  assert.ok(s.choices.length||s.next,id+" terminal");
  for(const c of s.choices){assert.ok(D.scenes[c.to]||["HUB","END"].includes(c.to),id+" target");for(const a of c.effect.artifact||[])assert.ok(D.artifacts[a]);for(const cat of Object.keys(c.effect.bond||{}))assert.ok(D.cats[cat]);}
  if(s.next)assert.ok(D.scenes[s.next]||["HUB","END"].includes(s.next));
}
function drain(s,chooser=()=>0){let guard=0;while(s.mode==="scene"){assert.ok(++guard<1000);const data=D.scenes[s.node];const idx=s.line===data.lines.length-1&&data.choices.length?chooser(s,data):null;assert.ok(E.advance(s,idx),s.node);assert.ok(E.validState(s));}}
function chooseFirst(s,data){return data.choices.findIndex(c=>E.eligible(s,c.requires))}
function pick(s,id,answer=0){assert.ok(E.visit(s,id));drain(s,(st,d)=>st.node===id?answer:chooseFirst(st,d))}
for(const decision of ["evacuate","return","revenge","bypass"]){
  const s=E.newState();drain(s,chooseFirst);
  pick(s,"rail",0);pick(s,"tower",0);
  assert.equal(s.actions,0);assert.equal(E.visit(s,"rust"),false);assert.ok(E.endDay(s));drain(s,chooseFirst);
  pick(s,"rust",1);pick(s,"beds",0);
  assert.ok(E.endDay(s));drain(s,chooseFirst);
  pick(s,"school",0);pick(s,"kitchen",0);
  assert.ok(E.coalition(s));assert.ok(E.endDay(s));
  drain(s,(st,d)=>d.choices.findIndex(c=>c.effect.flags?.decision===decision));
  assert.equal(s.mode,"ending");assert.equal(s.ending,decision);assert.ok(E.validState(JSON.parse(JSON.stringify(s))));
}
const low=E.newState();drain(low,chooseFirst);assert.equal(E.coalition(low),false);
assert.ok(E.camp(low,"forage"));assert.equal(E.camp(low,"forage"),false);assert.ok(E.camp(low,"eat"));assert.equal(low.actions,0);assert.equal(E.camp(low,"rest"),false);
E.endDay(low);drain(low,chooseFirst);assert.equal(low.actions,2);E.endDay(low);drain(low,chooseFirst);E.endDay(low);while(low.line<D.scenes.finale.lines.length-1)E.advance(low);
assert.equal(E.advance(low,2),false);assert.ok(E.advance(low,0));drain(low,chooseFirst);assert.equal(low.ending,"evacuate");
// Graph reachability, including every branch.
const seen=new Set();function walk(id){if(seen.has(id)||!D.scenes[id])return;seen.add(id);const s=D.scenes[id];if(s.next)walk(s.next);for(const c of s.choices)walk(c.to)}
for(const id of ["intro","day2","day3","finale",...D.locations.map(l=>l.node)])walk(id);
assert.equal(seen.size,Object.keys(D.scenes).length);
assert.equal(E.validState({}),false);
console.log("PASS: all scene links, branch reachability, four endings, locked third option, state serialization and action limits.");
