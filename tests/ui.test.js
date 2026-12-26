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
assert.ok(stored["the-exile-v4"]);assert.ok(JSON.parse(stored["the-exile-v4-checkpoints"]).length);require.cache[require.resolve("../game")]=undefined;require("../game");click("CONTINUE");assert.ok(all(ids.stage).some(n=>n.className==="map-layout"));
console.log("PASS: title, hidden biography, cemetery, conservatory, inventory, combat controls, map, persistence/resume.");
