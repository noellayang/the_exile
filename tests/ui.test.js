"use strict";
// A small DOM harness catches bad selectors, render errors and event wiring.
// This checks interaction code without requiring an installed browser.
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
const ids=Object.fromEntries(["stage","hud","objective","map-btn","journal-btn","menu-btn","modal","modal-title","modal-body","close-modal","notice"].map(x=>[x,new Element("div")]));
ids.modal.hidden=true;
globalThis.document={getElementById:id=>ids[id],createElement:tag=>new Element(tag),addEventListener(){},activeElement:null}
let stored={};globalThis.localStorage={getItem:key=>stored[key]??null,setItem:(key,value)=>stored[key]=value};
globalThis.HTMLButtonElement=Element;
require("../story");require("../game");
const all=(node)=>[node,...node.children.filter(x=>x instanceof Element).flatMap(all)]
function click(label){const b=all(ids.stage).find(n=>n.tagName==="BUTTON"&&n.textContent.includes(label));assert.ok(b,"missing button "+label);b.click()}
click("BEGIN");click("Follow the voice");
for(let i=0;i<20;i++){
 const buttons=all(ids.stage).filter(n=>n.tagName==="BUTTON"&&!n.disabled);
 const next=buttons.find(n=>n.textContent==="NEXT >");
 if(next){next.click();continue}
 const choice=buttons.find(n=>n.className===""&&n.children.some(x=>x.className==="choice-icon"));
 if(choice){choice.click();continue}
 break;
}
assert.ok(all(ids.stage).some(n=>n.className.includes("map-layout")));
click("Towerclan camp");assert.ok(all(ids.stage).some(n=>n.className==="hotspot talk"));ids["journal-btn"].click();assert.equal(ids.modal.hidden,false);ids["close-modal"].click();assert.equal(ids.modal.hidden,true);
ids["map-btn"].click();assert.ok(all(ids.stage).some(n=>n.className.includes("map-layout")));
assert.ok(stored["the-exile-v2"]);
require.cache[require.resolve("../game")]=undefined;require("../game");click("CONTINUE");assert.ok(all(ids.stage).some(n=>n.className.includes("map-layout")));
console.log("PASS: DOM harness title, location, dialogue, choice, map, bag, persistence and resume.");
