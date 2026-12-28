"use strict";
const assert=require("node:assert/strict");
class Element{
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.style={};this.attrs={};this.events={};this.hidden=false;this.disabled=false;this.textContent="";this.className=""}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=children}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,fn){this.events[k]=fn}
 click(){if(!this.disabled)this.events.click?.()}
 focus(){document.activeElement=this}
}
const ids=Object.fromEntries(["stage","hud","objective","map-btn","journal-btn","bio-btn","menu-btn","modal","modal-title","modal-body","close-modal","notice"].map(x=>[x,new Element("div")]));ids.modal.hidden=true;
globalThis.document={getElementById:id=>ids[id],createElement:tag=>new Element(tag),addEventListener(){},activeElement:null};
let stored={};globalThis.localStorage={getItem:key=>stored[key]??null,setItem:(key,value)=>stored[key]=value};
globalThis.HTMLButtonElement=Element;
require("../story");require("../game");
const all=node=>[node,...node.children.filter(x=>x instanceof Element).flatMap(all)];
const text=node=>all(node).map(n=>n.textContent).join(" ");
function click(label){const b=all(ids.stage).find(n=>n.tagName==="BUTTON"&&text(n).includes(label)&&!n.disabled);assert.ok(b,"missing button "+label);b.click()}
function drain(){for(let i=0;i<120;i++){const buttons=all(ids.stage).filter(n=>n.tagName==="BUTTON"&&!n.disabled&&!n.hidden);const choice=buttons.find(n=>n.className===""&&n.children.some(x=>x.className==="choice-icon"));if(choice){choice.click();continue}const next=buttons.find(n=>n.textContent==="NEXT >");if(next){next.click();continue}break;}}
click("BEGIN");ids["bio-btn"].click();assert.ok(text(ids["modal-body"]).includes("haven't met anyone"));ids["close-modal"].click();
drain();assert.ok(all(ids.stage).some(n=>n.className==="map-layout"));
click("City limits");click("SAVE");assert.ok(text(ids.notice).includes("Saved"));click("OPEN CITY MAP");click("Cemetery");click("Gravestones");assert.ok(text(ids["modal-body"]).includes("Darkmoon")&&text(ids["modal-body"]).includes("Gentlestar")&&text(ids["modal-body"]).includes("Pinewing"));ids["close-modal"].click();click("OPEN CITY MAP");
click("Conservatory");click("Approach the spotted cat");drain();ids["bio-btn"].click();assert.ok(text(ids["modal-body"]).includes("Reedtail"));assert.ok(!text(ids["modal-body"]).includes("Littlefall"));ids["close-modal"].click();
click("Conservatory");click("Healing herbs");click("OPEN CITY MAP");click("Scrapyard");click("Enter the scrapyard");drain();assert.ok(text(ids.stage).includes("CALDERASNOW")&&text(ids.stage).includes("SCRATCH"));
for(let i=0;i<4;i++){if(text(ids.stage).includes("YOU DIED"))break;click("BITE")}assert.ok(text(ids.stage).includes("YOU DIED"));click("RESTORE LAST SAVE");assert.ok(text(ids.stage).includes("SAVE"));click("OPEN CITY MAP");click("Scrapyard");click("Enter the scrapyard");drain();for(let i=0;i<4;i++)click("SCRATCH");drain();assert.ok(all(ids.stage).some(n=>n.className==="map-layout"));
assert.ok(stored["the-exile-v6"]);assert.ok(JSON.parse(stored["the-exile-v6-checkpoints"]).length);require.cache[require.resolve("../game")]=undefined;require("../game");click("CONTINUE");assert.ok(all(ids.stage).some(n=>n.className==="map-layout"));
console.log("PASS: title, hidden biography, cemetery, conservatory, inventory, combat controls, map, persistence/resume.");
// Exercise the new interface using valid engine-generated states, not just static markup.
const E=EXILE_ENGINE,D=EXILE_STORY;
const route=JSON.parse(stored["the-exile-v6"]);
function stepDialogue(state,options={}){for(let i=0;i<180&&["dialogue","debate","result"].includes(state.mode);i++){
 if(state.mode==="result"){if(options.stopResult)return;E.acceptResult(state);continue}
 if(state.mode==="debate"){E.debateChoice(state,options["debate:"+state.debate.id]??0);E.debateNext(state);continue}
 const d=D.scenes[state.node];E.advance(state,state.line===d.lines.length-1&&d.choices.length?(options[state.node]??d.choices.findIndex(x=>E.eligible(state,x))):null)
}}
function visit(state,place,options={}){assert.ok(E.enter(state,place));assert.ok(E.talk(state));stepDialogue(state,options)}
function reload(state){assert.ok(E.valid(state));stored["the-exile-v6"]=JSON.stringify(state);delete require.cache[require.resolve("../game")];require("../game");click("CONTINUE")}
visit(route,"rail");visit(route,"shrine");visit(route,"camp");visit(route,"crossing");visit(route,"camp");visit(route,"crossing",{"debate:cliff":2,stopResult:true});
assert.equal(route.mode,"result");reload(route);assert.match(text(ids.stage),/REASONING COMPLETE/);assert.match(text(ids.stage),/Cliffspring agrees/);assert.ok(all(ids.stage).some(n=>n.className==="trial-result"));click("CONTINUE >");drain();
E.acceptResult(route);stepDialogue(route);assert.ok(route.flags.cliffPersuaded);
assert.ok(E.enter(route,"camp"));reload(route);click("READ SIGN");assert.match(text(ids["modal-body"]),/report it to Cliffspring/);ids["close-modal"].click();assert.ok(E.openMap(route));
visit(route,"rust",{rust_politics:1});visit(route,"cemetery");visit(route,"camp");visit(route,"sluice",{"debate:little":1});assert.equal(route.mode,"fight");reload(route);assert.ok(all(ids.stage).some(n=>n.className==="battle-ally-sprite"&&n.alt==="Calderasnow"));assert.match(text(ids.stage),/ALLIES \+2/);
while(route.mode==="fight")E.fight(route,"scratch");stepDialogue(route);visit(route,"camp");visit(route,"rail");visit(route,"camp");assert.equal(route.fight.opponent,"Kestralstar");reload(route);assert.ok(all(ids.stage).filter(n=>n.className==="battle-ally-sprite").length===2);assert.match(text(ids.stage),/ALLIES \+4/);click("SCRATCH");assert.match(text(ids.stage),/assist \(\+4\)/);
console.log("PASS: reasoning modal, warning sign, visible ally sprites and damage feedback.");
// Test speaking/stop behavior with typewriter enabled (the other tests use instant text).
globalThis.window={matchMedia:()=>({matches:false})};
const speech={...EXILE_ENGINE.stateNew(),mode:"dialogue",phase:"explore",place:"rail",node:"rail_intro",line:1};
reload(speech);
const speaking=()=>all(ids.stage).find(n=>n.className.split(" ").includes("sprite-speaking"));
assert.equal(speaking().alt,"Coldsky");assert.equal(speaking().attrs["data-emotion"],"question");
assert.ok(all(ids.stage).some(n=>n.className.includes("reaction-question")&&!n.hidden));
click("NEXT >");assert.ok(!speaking());assert.ok(all(ids.stage).some(n=>n.className.includes("reaction-question")&&n.hidden));
click("NEXT >");assert.ok(!speaking(),"Narration must not animate the previous speaker");
click("NEXT >");click("NEXT >");assert.equal(speaking().alt,"You");click("NEXT >");assert.ok(!speaking());
reload({...speech,place:"rust",node:"rust_attack",line:2});assert.equal(speaking().alt,"Calderasnow");assert.equal(speaking().attrs["data-emotion"],"exclaim");click("NEXT >");
reload({...speech,place:"camp",node:"little_intro",line:2});assert.equal(speaking().alt,"You");assert.equal(speaking().attrs["data-emotion"],"quiet");click("NEXT >");
globalThis.window={matchMedia:()=>({matches:true})};reload(speech);assert.ok(!speaking(),"Reduced motion reveals speech without animated sprite");
delete globalThis.window;
console.log("PASS: speaking reactions, stop-on-reveal, static narration, player reactions, reduced motion.");
