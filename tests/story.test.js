"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
require("../story");require("../game");
const D=globalThis.EXILE_STORY,E=globalThis.EXILE_ENGINE;
const controls=new Set(["NEXT","CHECK","FLOOD","DRY","FLOOD_BRANCH","RECKON_BRANCH","END"]);
const incoming=new Set();
for(const [id,d] of Object.entries(D.scenes)){
 assert.ok(d.lines.length,id);
 for(const l of d.lines)assert.ok(l.text&&(!l.who||l.who==="You"||D.cats[l.who]),id);
 assert.ok(d.next||d.choices.length,id);
 for(const t of [d.next,...d.choices.map(c=>c.to)].filter(Boolean)){
   assert.ok(D.scenes[t]||controls.has(t),id+" -> "+t);incoming.add(t)
 }
 for(const c of d.choices)if(c.effect.artifact)assert.ok(D.artifacts[c.effect.artifact]);
}
for(const pl of Object.values(D.places))assert.ok(fs.existsSync(path.join(__dirname,"../assets/backgrounds",pl.image)));
for(const id of Object.keys(D.cats))assert.ok(fs.existsSync(path.join(__dirname,"../assets/cats",id+".jpg")));
function run({close,kill,rescue,home,publicChoice}){
 const s=E.stateNew();let count=0,visited=[],talked=new Set();
 assert.ok(E.valid(s)); assert.equal(E.enter(s,"shrine"),false);
 while(s.mode!=="ending"){
   assert.ok(++count<1000,"infinite loop");
   assert.ok(E.valid(s));
   if(s.mode==="map"){const pl=E.current(s).place;assert.ok(E.enter(s,pl));visited.push(pl);continue}
   if(s.mode==="location"){const already=s.items.includes(D.places[s.place].item);assert.equal(E.inspect(s),!already);assert.ok(E.talk(s));continue}
   const d=D.scenes[s.node];for(const l of d.lines)if(D.cats[l.who])talked.add(l.who);
   let choice=null;
   if(s.line===d.lines.length-1&&d.choices.length){
     const eligible=d.choices.map((c,i)=>E.eligible(s,c)?i:-1).filter(i=>i>=0);
     choice=eligible[0];
     if(s.node==="arrival"||s.node==="camp_assign"||s.node==="evening")choice=close?0:1;
     if(s.node==="evening_close")choice=0;
     if(s.node==="crossing")choice=rescue?0:1;
     if(s.node==="rail")choice=rescue?0:1;
     if(s.node==="secret")choice=kill?0:1;
     if(s.node==="departure")choice=["stay","return","wander"].indexOf(home);
     if(s.node==="reckoning_dry"||s.node==="reckoning_known")choice=publicChoice?0:1;
     assert.ok(eligible.includes(choice),s.node+" choice "+choice)
   }
   assert.ok(E.advance(s,choice),s.node+" "+s.line);
 }
 assert.ok(E.valid(JSON.parse(JSON.stringify(s))));
 assert.equal(s.home,home);
 assert.equal(s.close,close);
 assert.equal(s.outcome,close&&kill?"stop":rescue?"floodSaved":"floodLost");
 assert.equal(s.deaths.includes("Littlefall"),close&&kill);
 assert.equal(s.deaths.includes("Coldsky"),!(close&&kill)&&!rescue);
 assert.equal(E.background(s,"rail"),close&&kill?"rail-station.jpg":"rail-flooded.jpg");
 assert.equal(visited.includes("sluice"),close);
 assert.equal(talked.size,7,"all seven characters must appear");
 return s
}
// All meaningful combinations of bond, decision, rescue, and departure.
for(const close of [true,false])for(const kill of close?[true,false]:[false])for(const rescue of [true,false])for(const home of ["stay","return","wander"])run({close,kill,rescue,home,publicChoice:true});
const test=E.stateNew();assert.ok(E.openMap(test));assert.equal(E.enter(test,"camp"),false);assert.ok(E.enter(test,"street"));assert.ok(E.inspect(test));assert.equal(E.inspect(test),false);assert.ok(E.eat(test));assert.equal(test.supplies,3);assert.ok(E.talk(test));assert.equal(E.openMap(test),false);
assert.equal(E.valid({}),false);
console.log("PASS: 18 complete routes; all seven cats; closeness gate; flood and death variants; map locks; save states; artifacts; scene references.");
