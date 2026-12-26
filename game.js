(function(root){
"use strict";
const D=root.EXILE_STORY,SAVE="the-exile-v4",CHECKPOINTS="the-exile-v4-checkpoints";
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const isAlive=(s,cat)=>!s.deaths.includes(cat);
const bond=(s,cat)=>s.bonds[cat]||0;
const coalition=s=>["glassSupport","railSupport","rustSupport","roofSupport"].every(x=>s.flags[x])&&!s.deaths.includes("Kestralstar")&&!s.deaths.includes("Brassstar");
function stateNew(){return {version:4,mode:"dialogue",phase:"intro",place:"street",node:"intro",line:0,goal:"street",health:90,hunger:35,reputation:50,supplies:2,bonds:{},flags:{},items:[],met:[],deaths:[],history:[],rested:[],exposure:0,harm:0,companion:false,calWounded:false,flood:false,outcome:null,home:null,fight:null,debate:null,verdicts:{},morality:50}}
function eligible(s,ch){
 const r=ch.req;if(!r)return true;
 return (!r.item||s.items.includes(r.item))&&(!r.alive||isAlive(s,r.alive))&&(!r.bond||bond(s,r.bond[0])>=r.bond[1])&&(!r.flag||s.flags[r.flag])&&(!r.coalition||coalition(s))&&(!r.openness||(s.verdicts[r.openness[0]]?.openness||0)>=r.openness[1])&&(!r.pressure||(s.verdicts[r.pressure[0]]?.pressure||0)>=r.pressure[1]);
}
function add(s,id){if(!s.items.includes(id))s.items.push(id)}
function meet(s,name){if(D.cats[name]&&!s.met.includes(name))s.met.push(name)}
function kill(s,name){if(!s.deaths.includes(name))s.deaths.push(name);if(name==="Calderasnow")s.calWounded=false}
function discover(s){meet(s,D.scenes[s.node]?.lines[s.line]?.who)}
function effect(s,e={}){
 for(const k of ["hunger","health","reputation","supplies"])if(Number.isFinite(e[k]))s[k]=clamp(s[k]+e[k],0,k==="supplies"?9:100);
 for(const [cat,val] of Object.entries(e.bond||{}))s.bonds[cat]=clamp(bond(s,cat)+val,0,4);
 if(e.item)add(s,e.item);if(e.flag)s.flags[e.flag]=true;if(e.phase)s.phase=e.phase;if(e.goal)s.goal=e.goal;
 if(e.exposure)s.exposure+=e.exposure;if(e.harm){s.harm+=e.harm;s.morality=clamp(s.morality-e.harm*6,0,100)}if(e.companion)s.companion=true;if(e.kill)kill(s,e.kill);if(e.home)s.home=e.home;
}
function scene(s,node){if(!D.scenes[node])throw Error("Unknown scene "+node);s.mode="dialogue";s.node=node;s.line=0;discover(s)}
function map(s){s.mode="map";s.node=null;s.line=0}
function phase(s,phase,goal){s.phase=phase;s.goal=goal;map(s)}
function unlocked(s){
 if(s.phase==="intro")return ["street"];
 if(s.phase==="prison")return ["prison"];
 const set=["street","glass","rust","cemetery"];
 if(s.flags.rustVisited||["shrine","tower","cliff","little","politics","final","aftermath","ending"].includes(s.phase))set.push("rail");
 if(["shrine","tower","cliff","little","politics","final","aftermath","ending"].includes(s.phase))set.push("shrine");
 if(["tower","cliff","little","politics","final","aftermath","ending"].includes(s.phase))set.push("camp");
 if(["cliff","little","politics","final","aftermath","ending"].includes(s.phase))set.push("crossing");
 if(["final","aftermath","ending"].includes(s.phase))set.push("sluice");
 if(["aftermath","ending"].includes(s.phase))set.push("east");
 return set;
}
function actions(s,place=s.place){
 if(s.flood&&["glass","rust","rail"].includes(place))return [];
 if(s.phase==="prison")return place==="prison"?[{label:"Wait by the door",node:"prison"}]:[];
 if(place==="glass"&&!s.flags.glassVisited&&isAlive(s,"Reedtail"))return [{label:"Approach the spotted cat",node:"glass_intro"}];
 if(place==="rust"&&!s.flags.rustVisited)return [{label:"Enter the scrapyard",node:"rust_intro"}];
 if(place==="rust"&&s.calWounded&&isAlive(s,"Calderasnow"))return [{label:"Check Calderasnow",node:"rust_wait"}];
 if(s.phase==="explore"&&place==="rail"&&s.flags.rustVisited)return [{label:"Approach the railway",node:"rail_intro"}];
 if(s.phase==="shrine"&&place==="shrine")return [{label:"Investigate the highest tower",node:isAlive(s,"Calderasnow")&&isAlive(s,"Brassstar")?"shrine_cal":"shrine_reed"}];
 if(s.phase==="tower"&&place==="camp")return [{label:"Meet Towerclan",node:"tower_intro"}];
 if(s.phase==="cliff"&&place==="crossing")return [{label:"Follow Cliffspring",node:"cliff_intro"}];
 if(s.phase==="little"&&place==="camp")return [{label:"Talk to Littlefall",node:"little_intro"}];
 if(s.phase==="politics"){
  if(place==="glass"&&!s.flags.glassDone&&!s.flags.glassSupport)return [{label:"Help the conservatory",node:"reed_politics"}];
  if(place==="rail"&&!s.flags.railDone&&!s.flags.railSupport)return [{label:"Speak with Coldsky",node:"rail_politics"}];
  if(place==="rust"&&!s.flags.rustDone&&!s.flags.rustSupport)return [{label:"Meet Rustclan's leader",node:"rust_politics"}];
  if(place==="crossing"&&!s.flags.roofDone&&!s.flags.roofSupport)return [{label:"Speak with Cliffspring",node:"cliff_politics"}];
  if(place==="cemetery"&&!s.flags.graveTalk&&!s.flags.darkmoonKnown)return [{label:"Sit with Littlefall",node:"grave_little"}];
  if(place==="camp")return [{label:"End the day (last chance to visit)",node:"final_intro"}]
 }
 if(s.phase==="final"&&place==="sluice")return [{label:"Find Littlefall",node:"secret"}];
 if(s.phase==="aftermath"&&place==="camp"&&isAlive(s,"Kestralstar")&&s.outcome!=="escaped")return [{label:"Challenge Kestralstar for leadership",node:"leader_challenge"}];
 if(s.phase==="aftermath"&&place==="east")return [{label:"Decide your future",node:"departure"}];
 return [];
}
function objective(s){
 if(s.phase==="explore")return s.calWounded?"Calderasnow is injured. You may return to the garden or continue to Railclan.":s.flags.rustVisited?"Find Railclan.":s.goal==="glass"&&!s.flags.glassVisited?"Explore the conservatory.":"Explore the scrapyard.";
 if(s.phase==="politics")return "Visit the clans, help or exploit your friends. End the day at Towerclan when ready.";
 if(s.phase==="aftermath")return "Visit the changed city or cemetery. Challenge Kestralstar at camp, or decide your future at the east road.";
 return {intro:"Find shelter.",shrine:"Visit the highest tower.",tower:"Meet Towerclan.",cliff:"Follow Cliffspring over the roofs.",little:"Return to camp.",final:"Go to the spillway.",prison:"The door is locked."}[s.phase]||"";
}
function enter(s,place){if(s.mode!=="map"||!unlocked(s).includes(place))return false;if(s.place!==place){s.hunger=clamp(s.hunger+3,0,100);if(s.hunger>=85)s.health=clamp(s.health-5,1,100)}s.place=place;s.mode="location";return true}
function talk(s,index=0){if(s.mode!=="location")return false;const act=actions(s)[index];if(!act)return false;if(act.node==="rail_intro"&&s.calWounded){kill(s,"Calderasnow");scene(s,"rail_mourn");return true}scene(s,act.node);return true}
function openMap(s){if(s.mode!=="location"||s.phase==="prison")return false;map(s);return true}
function inspect(s){if(s.mode!=="location")return false;const pl=D.places[s.place];if(!pl?.item||s.items.includes(pl.item)||s.flood&&["glass","rust","rail"].includes(s.place)||s.place==="glass"&&!s.flags.glassVisited)return false;add(s,pl.item);return true}
function rest(s){if(s.mode!=="location"||s.place!=="camp"||s.rested.includes(s.phase))return false;s.rested.push(s.phase);effect(s,{health:15,hunger:-8});return true}
function eat(s){if(s.mode!=="location"||s.supplies<1)return false;effect(s,{supplies:-1,hunger:-25});return true}
function after(s,which){s.outcome=which;s.phase="aftermath";s.goal="east";map(s)}
const battleSpecs={Calderasnow:{hp:52,player:50,damage:10,win:"rust_win",lose:"dead"},Littlefall:{hp:66,player:65,damage:11,win:"little_tragedy",lose:"flood"},Kestralstar:{hp:84,player:85,damage:13,win:"leader_win",lose:"dead"}};
function beginFight(s,opponent){
 const spec=battleSpecs[opponent];s.fight={opponent,player:spec.player,playerMax:spec.player,enemy:spec.hp,enemyMax:spec.hp,turn:0,log:opponent+" stands before you."};s.mode="fight";s.node=null;s.line=0;
}
function beginDebate(s,id){s.debate={id,round:0,openness:0,pressure:0,reply:null,spoken:null};s.mode="debate";s.node=null;s.line=0}
function debateChoice(s,i){
 if(s.mode!=="debate"||s.debate.reply!==null)return false;
 const d=s.debate,choice=D.debates[d.id].rounds[d.round].choices[i];if(!choice)return false;
 const [words,reply,o,p,m]=choice;d.openness+=o;d.pressure+=p;s.morality=clamp(s.morality+m,0,100);s.history.push(words);d.spoken=words;d.reply=reply;return true;
}
function debateNext(s){
 if(s.mode!=="debate"||s.debate.reply===null)return false;const d=s.debate,def=D.debates[d.id];
 d.round++;d.reply=null;d.spoken=null;
 if(d.round>=def.rounds.length){s.verdicts[d.id]={openness:d.openness,pressure:d.pressure};s.debate=null;scene(s,def.verdict)}
 return true;
}
const SAVE_POINTS={street:"City limits",rail:"Railway",camp:"Towerclan camp",sluice:"Old spillway"};
function canCheckpoint(s){return s.mode==="location"&&!!SAVE_POINTS[s.place]&&s.phase!=="prison"&&!s.flood||s.mode==="location"&&s.place==="camp"&&s.phase==="aftermath"}
function checkpoint(s){if(!canCheckpoint(s))return null;const copy=JSON.parse(JSON.stringify(s));return {id:s.place,name:SAVE_POINTS[s.place],state:copy,savedAt:Date.now()}}
function restoreCheckpoint(entry){if(!entry||!valid(entry.state)||entry.state.mode!=="location")return null;return JSON.parse(JSON.stringify(entry.state))}
function transition(s,target){
 if(target.startsWith("@debate:")){beginDebate(s,target.split(":")[1]);return}
 if(target.startsWith("@fight:")){beginFight(s,target.split(":")[1]);return}
 if(!target.startsWith("@")){scene(s,target);return}
 switch(target){
 case "@map":
  if(s.node==="glass_done"){s.flags.glassVisited=true;if(!s.flags.rustVisited)s.goal="rust"}
  if(s.flags.glassSupport)s.flags.glassDone=true;if(s.flags.railSupport)s.flags.railDone=true;if(s.flags.rustSupport)s.flags.rustDone=true;if(s.flags.roofSupport)s.flags.roofDone=true;
  map(s);break;
 case "@fight":beginFight(s,"Calderasnow");break;
 case "@wounded":s.flags.rustVisited=true;s.calWounded=true;s.goal="rail";map(s);break;
 case "@healed":s.flags.rustVisited=true;s.calWounded=false;s.bonds.Calderasnow=2;s.items=s.items.filter(x=>x!=="herb");s.goal="rail";map(s);break;
 case "@shrine":phase(s,"shrine","shrine");break;
 case "@tower":phase(s,"tower","camp");break;
 case "@cliff":phase(s,"cliff","crossing");break;
 case "@little":case "@politics":
  if(s.exposure>=2){s.place="camp";scene(s,"detention")}
  else phase(s,target==="@little"?"little":"politics",target==="@little"?"camp":"camp");
  break;
 case "@final":if(bond(s,"Littlefall")>=3){phase(s,"final","sluice")}else scene(s,"flood_unseen");break;
 case "@peace":after(s,"peace");break;
 case "@tragedy":kill(s,"Littlefall");after(s,"tragedy");break;
 case "@leader":s.outcome="leader";s.phase="ending";s.mode="ending";s.home="stay";s.node=null;s.line=0;break;
 case "@flood":
  s.flood=true;for(const cat of ["Coldsky","Reedtail","Acornburr","Brassstar","Calderasnow"])if(cat!=="Calderasnow"||!s.companion)kill(s,cat);
  after(s,"flood");break;
 case "@prison":s.phase="prison";s.place="prison";s.goal="prison";s.mode="location";s.node=null;s.line=0;break;
 case "@detained":s.outcome="detained";s.phase="ending";s.mode="ending";s.home="stay";break;
 case "@escaped":after(s,"escaped");break;
 case "@end":s.phase="ending";s.mode="ending";s.node=null;s.line=0;break;
 default:throw Error("Unknown transition "+target);
 }
}
function advance(s,i=null){
 if(s.mode!=="dialogue")return false;const d=D.scenes[s.node];
 if(s.line<d.lines.length-1){if(i!==null)return false;s.line++;discover(s);return true}
 if(d.choices.length){if(!Number.isInteger(i)||!d.choices[i]||!eligible(s,d.choices[i]))return false;const ch=d.choices[i];s.history.push(ch.text);effect(s,ch.effect);transition(s,ch.to);return true}
 if(!d.next)return false;transition(s,d.next);return true;
}
function fight(s,move){
 if(s.mode!=="fight"||!["scratch","bite","guard"].includes(move))return false;
 const f=s.fight,spec=battleSpecs[f.opponent];f.turn++;
 let dmg=move==="scratch"?14:move==="bite"?(f.turn%2?22:0):0;
 const assist=move!=="guard"&&s.companion&&isAlive(s,"Calderasnow")&&f.opponent!=="Calderasnow"?2:0;
 dmg+=assist;f.enemy=clamp(f.enemy-dmg,0,f.enemyMax);
 if(f.enemy===0){s.health=clamp(s.health-(f.playerMax-f.player),1,100);s.fight=null;scene(s,spec.win);return true}
 const enemy=move==="guard"?Math.max(4,spec.damage-6):move==="bite"?spec.damage+5:spec.damage;
 f.player=clamp(f.player-enemy,0,f.playerMax);
 f.log=move==="guard"?"You hold your ground. "+enemy+" damage.":(dmg?"You dealt "+dmg+" damage.":"Your bite missed.")+(assist?" Calderasnow assists (+2).":"")+" "+f.opponent+" retaliates: "+enemy+".";
 if(f.player===0){if(spec.lose==="flood"){s.fight=null;scene(s,"flood")}else{s.mode="dead";s.health=0;s.node=null}}
 return true;
}
function background(s,place){
 if(s.flood){if(place==="rail")return "rail-flooded.jpg";if(place==="rust")return "scrap-flooded.jpg";if(place==="glass")return "glass-flooded.jpg";if(place==="sluice")return "sluice-flooded.jpg"}
 if(place==="camp"&&["little","politics","final","aftermath"].includes(s.phase))return "roof-night.jpg";
 if(place==="cemetery"&&["politics","final","aftermath"].includes(s.phase))return "cemetery-night.jpg";
 return D.places[place].image
}
function valid(s){return !!s&&s.version===4&&["map","location","dialogue","debate","fight","dead","ending"].includes(s.mode)&&["intro","explore","shrine","tower","cliff","little","politics","final","aftermath","prison","ending"].includes(s.phase)&&!!D.places[s.place]&&Array.isArray(s.items)&&Array.isArray(s.met)&&Array.isArray(s.deaths)&&Array.isArray(s.history)&&Array.isArray(s.rested)&&s.flags&&s.bonds&&s.verdicts&&Number.isFinite(s.morality)&&["health","hunger","reputation","supplies","exposure","harm"].every(k=>Number.isFinite(s[k]))&& (s.mode!=="dialogue"||(D.scenes[s.node]&&Number.isInteger(s.line)&&s.line>=0&&s.line<D.scenes[s.node].lines.length))&&(s.mode!=="debate"||(s.debate&&D.debates[s.debate.id]&&s.debate.round>=0&&s.debate.round<D.debates[s.debate.id].rounds.length))&&(s.mode!=="fight"||(s.fight&&battleSpecs[s.fight.opponent]&&Number.isFinite(s.fight.player)&&Number.isFinite(s.fight.enemy)))&&(s.mode!=="ending"||!!D.endings[s.outcome])}
const E={stateNew,eligible,enter,openMap,talk,advance,inspect,rest,eat,valid,background,unlocked,actions,objective,fight,bond,coalition,debateChoice,debateNext,canCheckpoint,checkpoint,restoreCheckpoint,SAVE_POINTS};root.EXILE_ENGINE=E;
if(typeof document==="undefined")return;
const $=id=>document.getElementById(id);
let saveData=null,s=null,atTitle=true,storage=true,timer,typingTimer,typingFinish=null,points=[];
try{const raw=localStorage.getItem(SAVE);if(raw){const parsed=JSON.parse(raw);if(valid(parsed))saveData=parsed}}catch{storage=false}
try{const loaded=JSON.parse(localStorage.getItem(CHECKPOINTS)||"[]");if(Array.isArray(loaded))points=loaded.filter(x=>restoreCheckpoint(x))}catch{}
const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x};
function btn(label,handler,cls="",disabled=false){const x=el("button",cls,label);x.type="button";x.disabled=disabled;x.addEventListener("click",handler);return x}
function img(src,cls,alt=""){const x=el("img",cls);x.src=src;x.alt=alt;x.draggable=false;return x}
function save(){if(!s)return;saveData=s;try{localStorage.setItem(SAVE,JSON.stringify(s));storage=true}catch{storage=false}}
function storePoints(){try{localStorage.setItem(CHECKPOINTS,JSON.stringify(points))}catch{}}
function recordCheckpoint(entry=checkpoint(s),announce=true){if(!entry)return;points=points.filter(x=>x.id!==entry.id);points.push(entry);storePoints();if(announce)notify("Saved at "+entry.name+".")}
function loadPoint(entry){const restored=restoreCheckpoint(entry);if(restored){s=restored;atTitle=false;closeModal();commit()}}
function checkpointMenu(){const body=el("div");if(!points.length)body.append(el("p","","No checkpoint yet."));for(const pt of [...points].reverse())body.append(btn("RESTORE: "+pt.name,()=>loadPoint(pt)));modal("SAVE POINTS",body)}
function commit(){if(!points.length&&s.phase==="explore"&&s.mode==="map"&&s.place==="street")recordCheckpoint(checkpoint({...s,mode:"location"}),false);save();render()}
function stopTyping(){clearInterval(typingTimer);typingFinish=null}
function typeLine(value,p,ready){
 if(typeof window==="undefined"||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches){p.textContent=value;ready();return}
 p.textContent="";let i=0;
 typingFinish=()=>{clearInterval(typingTimer);p.textContent=value;typingFinish=null;ready()};
 typingTimer=setInterval(()=>{p.textContent=value.slice(0,++i);if(i>=value.length)typingFinish?.()},26);
}
function notify(text){$("notice").textContent=text;clearTimeout(timer);timer=setTimeout(()=>$("notice").textContent="",3000)}
function start(){points=[];storePoints();s=stateNew();atTitle=false;closeModal();commit()}
function resume(){if(!saveData)return;s=saveData;atTitle=false;closeModal();render()}
function backdrop(name){return img("assets/backgrounds/"+name,"backdrop")}
function player(){return img("assets/ui/player.png","player","You")}
function character(name,idle=false){
  if(!D.cats[name]||name==="Brassstar")return [];
  return [el("div","character-glow"),img("assets/cats/"+name+".webp","character cutout"+(idle?" idle":""),name)];
}
function title(){
  const content=el("div");content.append(backdrop("title-city.jpg"),el("div","scene-shade"));
  const box=el("section","title-panel");box.append(el("h1","","THE EXILE"),el("p","","A hundred winters after the humans left."));
  const actions=el("div","title-buttons");if(saveData)actions.append(btn("> CONTINUE",resume));if(points.length)actions.append(btn("> LOAD SAVE",checkpointMenu));actions.append(btn("> "+(saveData?"NEW STORY":"BEGIN"),()=>saveData?confirmNew():start()),btn("> CONTROLS",help));box.append(actions,el("p","content-note","Contains non-graphic character death and suicide."));content.append(box,el("span","title-caption","A story in the empty city"));return content
}
function sceneBase(place,override=null){
 const wrapper=el("div");wrapper.append(backdrop(override||background(s,place)),el("div","scene-shade"),el("div","location-label",D.places[place].name),player());return wrapper
}
const actor={glass_intro:"Reedtail",rust_intro:null,rust_wait:"Calderasnow",rail_intro:"Coldsky",shrine_cal:"Calderasnow",shrine_reed:"Reedtail",tower_intro:"Kestralstar",cliff_intro:"Cliffspring",little_intro:"Littlefall",reed_politics:"Reedtail",rail_politics:"Coldsky",rust_politics:"Brassstar",cliff_politics:"Cliffspring",grave_little:"Littlefall",secret:"Littlefall"};
function graves(){
 const body=el("div");for(const g of D.initialGraves){const card=el("div","grave-entry");card.append(el("h3","",g.name),el("p","",g.text));body.append(card)}
 for(const name of s.deaths){const card=el("div","grave-entry");card.append(el("h3","",name),el("p","","Remembered by Saffron City."));body.append(card)}
 modal("CEMETERY",body)
}
function locationView(){
 const wrap=sceneBase(s.place),acts=actions(s),pl=D.places[s.place];
 const a=acts[0];if(a&&s.met.includes(actor[a.node])&&!s.deaths.includes(actor[a.node]))wrap.append(...character(actor[a.node],true));
 if(acts.length){const stack=el("div","hotspot-list");acts.forEach((x,i)=>stack.append(btn("[ TALK ] "+x.label,()=>{if(talk(s,i))commit()},"hotspot-action")));wrap.append(stack)}
 if(s.companion&&!s.deaths.includes("Calderasnow")&&s.phase!=="prison"){wrap.append(btn("[ PARTNER ] Calderasnow",()=>modal("CALDERASNOW",s.flood?"I keep thinking about the yard. I don't know what I'm supposed to feel.":"I'll stay with you. Just tell me where we're going."),"hotspot partner"));}
 if(s.place==="cemetery")wrap.append(btn("[ LOOK ] Gravestones",graves,"hotspot inspect"));
 else if(pl.item&&!s.items.includes(pl.item)&&!(s.flood&&["glass","rust","rail"].includes(s.place))&&!(s.place==="glass"&&!s.flags.glassVisited))wrap.append(btn("[ LOOK ] "+pl.inspect,()=>{if(inspect(s)){commit();notify(pl.inspectText)}},"hotspot inspect"));
 if(s.flood&&["glass","rust","rail"].includes(s.place))wrap.append(el("div","flood-caption","Nothing answers here."));
 if(s.place==="camp"&&!s.rested.includes(s.phase))wrap.append(btn("[ REST ]",()=>{if(rest(s)){commit();notify("You rested.")}},"hotspot camp"));
 if(canCheckpoint(s)){const b=btn("",()=>recordCheckpoint(),"save-star");b.append(el("span","star-icon","✦"),el("span","star-label","SAVE"));b.setAttribute("aria-label","Save at "+SAVE_POINTS[s.place]);wrap.append(b)}
 if(s.phase!=="prison")wrap.append(btn("[ OPEN CITY MAP ]",()=>{if(openMap(s))commit()},"hotspot travel"));
 return wrap
}
function mapView(){
 const wrap=el("section","map-screen");wrap.append(el("h1","map-title","SAFFRON CITY"));
 const mapEl=el("div","map-layout");mapEl.append(backdrop(s.flood?"city-map-flooded.jpg":"city-map.jpg"));
 const allowed=unlocked(s);
 for(const [id,pl] of Object.entries(D.places)){
   if(id==="prison"&&!allowed.includes(id))continue;
   const active=actions(s,id).length>0&&allowed.includes(id),unlockedNow=allowed.includes(id);
   const b=btn((active?"* ":!unlockedNow?"? ":"")+pl.name,()=>{if(enter(s,id))commit()},"map-point"+(active?" active":!unlockedNow?" locked":id===s.place?" current":""),!unlockedNow);
   b.style.left=pl.point[0]+"%";b.style.top=pl.point[1]+"%";b.setAttribute("aria-label",pl.name+(active?", available encounter":!unlockedNow?", locked":""));mapEl.append(b);
 }
 wrap.append(mapEl,el("p","map-legend","* Available encounter    ? Locked territory"));return wrap
}
function dialogueView(){
 const d=D.scenes[s.node],l=d.lines[s.line];const wrap=sceneBase(s.place,l.bg);
 let shown=l.who;
 if(!D.cats[shown])for(let i=s.line-1;i>=0;i--)if(D.cats[d.lines[i].who]){shown=d.lines[i].who;break}
 if(D.cats[shown]&&!s.deaths.includes(shown))wrap.append(...character(shown));
 const choices=s.line===d.lines.length-1&&d.choices.length>0,box=el("section","speech"+(choices?" has-choices":""));box.setAttribute("aria-live","polite");
 if(l.who){const name=el("div","speaker",l.who==="You"?"YOU":l.who.toUpperCase());name.style.color=D.cats[l.who]?.color||"#e3dfb9";box.append(name)}
 const line=el("p","speech-text"+(!l.who?" narration":""));box.append(line);
 const row=el("div","speech-actions"),next=btn("NEXT >",()=>{if(typingFinish){typingFinish();return}if(advance(s))commit()});row.append(next);
 if(choices){const list=el("div","choices");list.hidden=true;let number=0;d.choices.forEach((ch,i)=>{if(!eligible(s,ch))return;number++;const b=btn("",()=>{if(advance(s,i))commit()});b.append(el("span","choice-icon",String(number)+">"),el("span","",ch.text));list.append(b)});box.append(list,row);typeLine(l.text,line,()=>{list.hidden=false;row.hidden=true})}
 else{box.append(row);typeLine(l.text,line,()=>{})}
 wrap.append(box);return wrap
}
function hp(label,value,max){const block=el("div","combat-hp");block.append(el("div","",label+"   "+value+"/"+max));const track=el("div","hp-track"),fill=el("div","hp-fill");fill.style.width=(100*value/max)+"%";track.append(fill);block.append(track);return block}
function debateView(){
 const d=s.debate,def=D.debates[d.id],r=def.rounds[d.round],w=sceneBase(s.place);w.append(...character(def.cat));
 const top=el("div","debate-top");top.append(hp("CONSCIENCE",s.morality,100),hp("OPENNESS",d.openness,3),hp("PRESSURE",d.pressure,3));w.append(top);
 const box=el("section","speech has-choices debate-panel");box.append(el("div","speaker",def.cat.toUpperCase()+"  //  "+(d.round+1)+"/"+def.rounds.length));
 if(d.reply!==null){box.append(el("p","spoken","YOU: "+d.spoken),el("p","speech-text",d.reply));const row=el("div","speech-actions");row.append(btn("NEXT >",()=>{if(debateNext(s))commit()}));box.append(row)}
 else{box.append(el("p","speech-text",r.prompt));const list=el("div","choices");r.choices.forEach((ch,i)=>list.append(btn((i+1)+"> "+ch[0],()=>{if(debateChoice(s,i))commit()},"verbal-choice")));box.append(list)}
 w.append(box);return w
}
function fightView(){const f=s.fight,w=sceneBase(s.place);w.append(...character(f.opponent));const partner=s.companion&&!s.deaths.includes("Calderasnow")&&f.opponent!=="Calderasnow";if(partner)w.append(img("assets/cats/Calderasnow.webp","battle-partner","Calderasnow"));const top=el("div","combat-top");top.append(hp("YOU",f.player,f.playerMax),hp(f.opponent.toUpperCase(),f.enemy,f.enemyMax));w.append(top);const box=el("section","speech combat-panel");box.append(el("div","speaker","FIGHT"+(partner?"  /  CALDERASNOW +2":"")),el("p","speech-text",f.log));const row=el("div","combat-options");for(const [k,l] of [["scratch","SCRATCH"],["bite","BITE"],["guard","GUARD"]])row.append(btn(l,()=>{if(fight(s,k))commit()}));box.append(row);w.append(box);return w}
function deadView(){const w=el("div","death-screen");w.append(el("h1","","YOU DIED"),el("p","","The city has no place for the careless."));if(points.length)w.append(btn("RESTORE LAST SAVE",()=>loadPoint(points[points.length-1])),btn("CHOOSE SAVE POINT",checkpointMenu));w.append(btn("RESTART STORY",confirmNew),btn("TITLE",()=>{atTitle=true;render()}));return w}
function endingView(){
 const info=D.endings[s.outcome],wrap=el("div","ending-scene"),box=el("div","ending-box");
 wrap.append(backdrop(s.outcome==="leader"&&s.flood?"ending-leader-flood.jpg":"ending-"+s.outcome+".jpg"),el("div","scene-shade"));
 const cast={peace:["Coldsky","Reedtail","Cliffspring","Littlefall"],flood:["Littlefall","Cliffspring"],tragedy:["Coldsky","Cliffspring"],detained:[],escaped:["Coldsky"],leader:["Cliffspring","Kestralstar"]}[s.outcome]||[];
 if(s.companion&&!cast.includes("Calderasnow")&&s.outcome!=="detained")cast.push("Calderasnow");
 const group=["You",...cast.filter(x=>s.met.includes(x)&&!s.deaths.includes(x))];
 group.forEach((cat,i)=>{const portrait=img(cat==="You"?"assets/ui/player.png":"assets/cats/"+cat+".webp","ending-cat",cat);portrait.style.left=(8+i*84/group.length)+"%";portrait.style.width=Math.min(30,82/group.length)+"%";wrap.append(portrait)});
 box.append(el("h1","",info.title),el("p","",info.text));
 if(s.outcome==="leader"&&s.flood)box.append(el("p","","From your new seat, you can see the drowned city."));
 if(s.outcome!=="detained"&&s.outcome!=="leader"){const home=s.home==="stay"?"You stay and try to repair what remains.":s.home==="return"?"You take the road east. The past is still there.":"You leave Saffron City behind.";box.append(el("p","",home));if(s.companion&&!s.deaths.includes("Calderasnow"))box.append(el("p","","Calderasnow stays beside you."));if(s.harm>0)box.append(el("small","","You used someone else's trust to get what you wanted."));}
 box.append(btn("CEMETERY",graves),btn("BIOGRAPHIES",bio),btn("LOAD CHECKPOINT",checkpointMenu),btn("TITLE",()=>{atTitle=true;render()}));wrap.append(box);return wrap;
}
function render(){
 stopTyping();
 $("stage").replaceChildren(atTitle?title():s.mode==="map"?mapView():s.mode==="location"?locationView():s.mode==="dialogue"?dialogueView():s.mode==="debate"?debateView():s.mode==="fight"?fightView():s.mode==="dead"?deadView():endingView());
 $("hud").hidden=atTitle||["ending","dead","fight"].includes(s?.mode);
 $("objective").textContent=atTitle?"":objective(s);
 $("map-btn").disabled=!!s&&(["dialogue","debate"].includes(s.mode)||s.phase==="prison");
 $("map-btn").textContent=s?.mode==="map"?"[ BACK ]":"[ MAP ]";
}
function modal(title,textOrNode,buttons=[]){
  $("modal-title").textContent=title;const body=$("modal-body");body.replaceChildren(typeof textOrNode==="string"?el("p","",textOrNode):textOrNode);body.append(...buttons);$("modal").hidden=false;$("close-modal").focus()
}
function closeModal(){$("modal").hidden=true}
function stat(k,v){const row=el("div","stat");row.append(el("span","",k),el("span","",String(v)));return row}
function bio(){
 if(!s)return;const body=el("div");if(!s.met.length)body.append(el("p","","You haven't met anyone yet."));
 for(const name of s.met){const cat=D.cats[name],card=el("div","bio-entry"),info=el("div");if(name!=="Brassstar")card.append(img("assets/cats/"+name+".webp","bio-portrait",name));
 info.append(el("h3","",name),el("p","",cat.clan+" / "+cat.role+" / "+cat.sex),el("p","",cat.bio));
 if(name==="Littlefall"&&s.flags.darkmoonKnown)info.append(el("p","","Darkmoon was his older littermate."));
 if(s.deaths.includes(name))info.append(el("p","bio-dead","Deceased"));
 else if(bond(s,name)>=3)info.append(el("p","bio-close","Close friend"));
 card.append(info);body.append(card)}
 modal("CAT BIOGRAPHIES",body)
}
function bag(){
 if(!s)return;const body=el("div");body.append(stat("Hunger",s.hunger+"/100"),stat("Health",s.health+"/100"),stat("Rations",s.supplies),stat("Conscience",s.morality+"/100"));
 if(s.mode==="location")body.append(btn("Eat ration",()=>{if(eat(s)){commit();bag();notify("You ate a ration.")}},"",s.supplies<1));
 body.append(el("h3","","Found objects"));if(!s.items.length)body.append(el("p","","Nothing yet."));s.items.forEach(id=>body.append(el("p","","- "+D.artifacts[id])));
 body.append(btn("CAT BIOGRAPHIES",bio));modal("BAG",body)
}
function confirmNew(){modal("NEW STORY","Replace your current save?",[btn("YES",start),btn("NO",closeModal)])}
function help(){modal("CONTROLS","Click a marked location on the city map, then TALK or LOOK. Click NEXT, or press Space / Enter, to advance dialogue. Press 1, 2, or 3 for choices. The bag holds items and food. CATS reveals biographies only after meeting them. Visit the cemetery to read memorials. Dialogue waits for you; NEXT first reveals the whole line. Glowing stars save checkpoints; restore them after a defeat. Verbal encounters track conscience, openness and pressure. Progress saves in this browser.")}
function menu(){modal("MENU",storage?"Your story saves on this device.":"Local saving is unavailable. Keep this tab open.",[btn("RESUME",closeModal),btn("LOAD CHECKPOINT",checkpointMenu),btn("TITLE",()=>{closeModal();atTitle=true;render()}),btn("NEW STORY",()=>saveData?confirmNew():start()),btn("CONTROLS",help)])}
$("map-btn").addEventListener("click",()=>{if(!s)return;if(s.mode==="map"){s.mode="location";commit()}else if(openMap(s))commit()});
$("journal-btn").addEventListener("click",bag);$("bio-btn").addEventListener("click",bio);$("menu-btn").addEventListener("click",menu);$("close-modal").addEventListener("click",closeModal);
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){if(!$("modal").hidden){closeModal();return}if(!atTitle)menu();return}
  if(atTitle||!s||!$("modal").hidden||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
  if(s.mode==="dialogue"){
    if(typingFinish){if([" ","Enter"].includes(e.key)){e.preventDefault();typingFinish()}return}
    if(/^[1-9]$/.test(e.key)){const d=D.scenes[s.node],idx=d.choices.map((c,i)=>eligible(s,c)?i:-1).filter(i=>i>=0)[Number(e.key)-1];if(idx!==undefined&&advance(s,idx)){e.preventDefault();commit()}}
    else if([" ","Enter"].includes(e.key)&&!(document.activeElement instanceof HTMLButtonElement)){if(advance(s)){e.preventDefault();commit()}}
  }else if(s.mode==="debate"){if(/^[1-3]$/.test(e.key)&&debateChoice(s,Number(e.key)-1)){e.preventDefault();commit()}else if([" ","Enter"].includes(e.key)&&!(document.activeElement instanceof HTMLButtonElement)&&debateNext(s)){e.preventDefault();commit()}}else if(e.key.toLowerCase()==="m"){if(s.mode==="map"){s.mode="location";commit()}else if(openMap(s))commit()}
});
render();
})(globalThis);
