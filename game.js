(function(root){
"use strict";
const D=root.EXILE_STORY,SAVE="the-exile-v6",CHECKPOINTS="the-exile-v6-checkpoints";
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const isAlive=(s,cat)=>!s.deaths.includes(cat);
const bond=(s,cat)=>s.bonds[cat]||0;
const coalition=s=>["glassSupport","railSupport","rustSupport","roofSupport"].every(x=>s.flags[x])&&!s.deaths.includes("Kestralstar")&&!s.deaths.includes("Brassstar");
function stateNew(){return {version:6,mode:"dialogue",phase:"intro",place:"street",node:"intro",line:0,goal:"street",health:90,hunger:35,reputation:50,supplies:2,bonds:{},flags:{},items:[],met:[],deaths:[],history:[],rested:[],exposure:0,harm:0,companion:false,calWounded:false,flood:false,outcome:null,home:null,fight:null,debate:null,verdicts:{},morality:50,day:1,trialResult:null,spentItems:[],offered:[],grassSessions:0,grassFarewell:false,grassReturn:null,deathCause:null}}
function eligible(s,ch){
 const r=ch.req;if(!r)return true;
 return (!r.item||hasItem(s,r.item))&&(!r.alive||isAlive(s,r.alive))&&(!r.bond||bond(s,r.bond[0])>=r.bond[1])&&(!r.flag||s.flags[r.flag])&&(!r.coalition||coalition(s))&&(!r.openness||(s.verdicts[r.openness[0]]?.openness||0)>=r.openness[1])&&(!r.pressure||(s.verdicts[r.pressure[0]]?.pressure||0)>=r.pressure[1]);
}
function spent(s,id){return (s.spentItems||[]).includes(id)||(s.offered||[]).includes(id)||(id==="herb"&&s.flags.calHealed)||(id==="screw"&&s.history.includes("I found a screw. Would it fit?"))}
function hasItem(s,id){return s.items.includes(id)&&!spent(s,id)}
function add(s,id){if(!spent(s,id)&&!s.items.includes(id))s.items.push(id)}
function spend(s,id){s.spentItems=s.spentItems||[];if(!s.spentItems.includes(id))s.spentItems.push(id);s.items=s.items.filter(x=>x!==id)}
function shrineKnown(s){return !!s.flags.shrineKnown||["tower","cliff","little","politics","final","night","morning","aftermath","ending"].includes(s.phase)}
function guilt(s){return D.guiltStages[Math.min((s.offered||[]).length,D.guiltStages.length-1)]}
function bluelilyUnlocked(s){return guilt(s)==="Extinguished"}
function wearsBlueLily(s){return s.flags.blueLily===true}
function canTakeBlueLily(s){return bluelilyUnlocked(s)&&!wearsBlueLily(s)&&((s.mode==="location"&&s.place==="cemetery")||s.mode==="ending")}
function takeBlueLily(s){if(!canTakeBlueLily(s))return false;if(s.mode==="ending"&&s.epilogue===undefined)s.epilogue=resolveEpilogue(s);s.flags.blueLily=true;return true}
// Illustrated epilogues preserve the original political outcome and deaths.
function resolveEpilogue(s){
 if(!["tragedy","flood","escaped"].includes(s.outcome))return null;
 if(s.home==="return"&&bluelilyUnlocked(s)&&wearsBlueLily(s))return "road";
 if(s.home==="wander"&&s.companion&&isAlive(s,"Calderasnow"))return "mountains";
 if(s.home==="stay"&&s.outcome==="flood"&&s.flood&&isAlive(s,"Littlefall")&&bond(s,"Littlefall")>=3)return "water";
 if(s.home==="stay"&&s.outcome==="tragedy"&&!s.flood&&s.flags.kestralTalk&&coalition(s)&&["Reedtail","Coldsky","Acornburr","Cliffspring"].every(cat=>isAlive(s,cat)))return "spring";
 return null;
}
function epilogueFor(s){return s.epilogue===undefined?resolveEpilogue(s):s.epilogue}
const epilogues={
 road:{title:"The Road Home",art:"ending-road-home.png",alt:"An old road sign reads Forest 55 km. A little black cat wearing a blue lily faces the distant forest.",lines:()=>[
  "You find an old road sign on the edge of town.",
  "Forest (55 km)",
  "You stand there for a while. Then you keep walking."
 ]},
 mountains:{title:"Somewhere Else",art:"ending_mountains.webp",alt:"Calderasnow sits beside the black silhouette of the protagonist in the warm light of a campfire.",lines:s=>[
  "10 moons later.",
  "CALDERASNOW: Look. It's snowing up there already.",
  ...(s.deaths.includes("Brassstar")?["CALDERASNOW: I still think about the yard sometimes. Do you?"]:["CALDERASNOW: It's funny. I haven't been on a patrol in ten moons."]),
  "CALDERASNOW: Shall we go a little further tomorrow?"
 ]},
 water:{title:"The Fifth Floor",art:"ending-glowing-water.png",alt:"Two cats sit on a high rooftop above a flooded city, watching luminous fish swim in the water.",lines:()=>[
  "Some time later.",
  "LITTLEFALL: Look. There's another one.",
  "You watch the little fish swim through what used to be a window.",
  "LITTLEFALL: I didn't know they could be that colour."
 ]},
 spring:{title:"The First Spring",art:"ending-first-spring.png",alt:"Spring sunlight over a reclaimed city, with plants growing in the scrapyard and clean water beside old railway tracks.",lines:()=>[
  "The following spring.",
  "The scrapyard has mice again. Acornburr says there are too many of them.",
  "Coldsky has found a place where the water runs clear. It's above ground.",
  "Reedtail has run out of pots. There are plants growing in the old patrol office now."
 ]}
};
function offerable(s){return shrineKnown(s)&&s.mode==="location"&&s.place==="shrine"?s.items.filter(id=>hasItem(s,id)&&D.offerings[id]):[]}
function offer(s,id){
 if(!offerable(s).includes(id))return false;
 const before=guilt(s);s.offered=s.offered||[];spend(s,id);s.offered.push(id);
 const status=guilt(s);
 return {item:id,gift:D.gifts[D.offerings[id]],before,status,cleared:before!=="Extinguished"&&status==="Extinguished"};
}
function collectCopper(s){if(!shrineKnown(s)||s.mode!=="location"||s.place!=="shrine"||hasItem(s,"offering")||spent(s,"offering"))return false;add(s,"offering");return true}
function canTakeGrass(s){return s.mode==="location"&&s.place==="glass"&&s.flags.glassVisited&&isAlive(s,"Reedtail")&&!s.flood&&!hasItem(s,"grass")&&!spent(s,"grass")}
function takeGrass(s){if(!canTakeGrass(s))return false;scene(s,"grass_take");return true}
function canTalkGrass(s){return ["location","map"].includes(s.mode)&&hasItem(s,"grass")&&(s.grassSessions||0)<5}
function canFarewell(s){return canTalkGrass(s)&&(s.grassSessions||0)>0&&!s.grassFarewell&&s.outcome==="tragedy"&&s.phase==="aftermath"}
function talkGrass(s,farewell=false){
 if(!canTalkGrass(s)||farewell&&!canFarewell(s))return false;
 s.grassReturn=s.mode;
 if(farewell){s.grassFarewell=true;scene(s,"grass_farewell")}
 else {s.grassSessions=(s.grassSessions||0)+1;scene(s,"grass_"+s.grassSessions)}
 return true;
}
function meet(s,name){if(D.cats[name]&&!s.met.includes(name))s.met.push(name)}
function kill(s,name){if(!s.deaths.includes(name))s.deaths.push(name);if(name==="Calderasnow")s.calWounded=false}
function discover(s){meet(s,D.scenes[s.node]?.lines[s.line]?.who)}
function effect(s,e={}){
 for(const k of ["hunger","health","reputation","supplies"])if(Number.isFinite(e[k]))s[k]=clamp(s[k]+e[k],0,k==="supplies"?9:100);
 for(const [cat,val] of Object.entries(e.bond||{}))s.bonds[cat]=clamp(bond(s,cat)+val,0,4);
 if(e.item)add(s,e.item);if(e.consume)spend(s,e.consume);if(e.flag)s.flags[e.flag]=true;if(e.phase)s.phase=e.phase;if(e.goal)s.goal=e.goal;
 if(e.exposure)s.exposure+=e.exposure;if(e.harm){s.harm+=e.harm;s.morality=clamp(s.morality-e.harm*6,0,100)}if(e.companion)s.companion=true;if(e.kill)kill(s,e.kill);if(e.home)s.home=e.home;
}
function scene(s,node){if(!D.scenes[node])throw Error("Unknown scene "+node);s.mode="dialogue";s.node=node;s.line=0;discover(s)}
function map(s){s.mode="map";s.node=null;s.line=0}
function phase(s,phase,goal){s.phase=phase;s.goal=goal;map(s)}
function unlocked(s){
 if(s.phase==="intro")return ["street"];
 if(s.phase==="prison")return ["prison"];
 if(s.phase==="night")return ["camp"];
 if(s.phase==="morning")return ["camp","rail"];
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
 if(s.phase==="night")return place==="camp"?[{label:"Sleep until morning",node:"night_sleep"}]:[];
 if(s.phase==="morning")return place==="rail"?[{label:"Find Coldsky by the platform",node:"rail_discovery"}]:[];
 if(s.phase==="prison")return place==="prison"?[{label:"Wait by the door",node:"prison"}]:[];
 if(place==="glass"&&!s.flags.glassVisited&&isAlive(s,"Reedtail"))return [{label:"Approach the spotted cat",node:"glass_intro"}];
 if(place==="rust"&&!s.flags.rustVisited)return [{label:"Enter the scrapyard",node:"rust_intro"}];
 if(place==="rust"&&s.calWounded&&isAlive(s,"Calderasnow"))return [{label:"Check Calderasnow",node:"rust_wait"}];
 if(s.phase==="explore"&&place==="rail"&&s.flags.rustVisited)return [{label:"Approach the railway",node:"rail_intro"}];
 if(s.phase==="shrine"&&place==="shrine")return [{label:"Investigate the highest tower",node:s.flags.calHealed?"shrine_cal":"shrine_reed"}];
 if(s.phase==="tower"&&place==="camp")return [{label:"Meet Towerclan",node:"tower_intro"}];
 if(s.phase==="cliff"&&place==="crossing")return [{label:"Follow Cliffspring",node:"cliff_intro"}];
 if(s.phase==="little"&&place==="camp")return [{label:"Talk to Littlefall",node:"little_intro"}];
 if(s.phase==="politics"){
  if(place==="glass"&&!s.flags.glassDone&&!s.flags.glassSupport)return [{label:"Help the conservatory",node:"reed_politics"}];
  if(place==="rail"&&!s.flags.railDone&&!s.flags.railSupport)return [{label:"Speak with Coldsky",node:"rail_politics"}];
  if(place==="rust"&&!s.flags.rustDone&&!s.flags.rustSupport)return [{label:"Meet Rustclan's leader",node:"rust_politics"}];
  if(place==="crossing"&&!s.flags.roofDone&&!s.flags.roofSupport)return [{label:"Speak with Cliffspring",node:"cliff_politics"}];
  if(place==="cemetery"&&!s.flags.graveTalk&&!s.flags.darkmoonKnown)return [{label:"Sit with Littlefall",node:"grave_little"}];
  if(place==="shrine"&&s.companion&&!s.flags.calLate)return [{label:"Sit with Calderasnow",node:"cal_shrine_late"}];
  if(place==="camp")return [{label:"End the day (last chance to visit)",node:isAlive(s,"Cliffspring")?"final_intro":"final_clue"}]
 }
 if(s.phase==="final"&&place==="sluice")return [{label:"Find Littlefall",node:"secret"}];
 if(s.phase==="aftermath"&&place==="camp"&&isAlive(s,"Kestralstar")&&s.outcome!=="escaped"&&!s.flags.kestralTalk)return s.flags.cliffPersuaded&&isAlive(s,"Cliffspring")?[{label:"Challenge Kestralstar with Cliffspring",node:"leader_challenge"},{label:"Speak with Kestralstar instead",node:"kestral_last"}]:[{label:"Speak with Kestralstar",node:"kestral_last"}];
 if(s.phase==="aftermath"&&place==="shrine"&&s.companion&&!s.flags.calLate)return [{label:"Sit with Calderasnow",node:"cal_shrine_late"}];
 if(s.phase==="aftermath"&&place==="east"&&(s.flags.kestralTalk||s.outcome==="escaped"))return [{label:"Decide your future",node:s.flags.kestralTalk?"no_challenge_reflection":"departure"}];
 return [];
}
function objective(s){
 if(s.phase==="explore")return s.calWounded?"Calderasnow is injured. You may return to the garden or continue to Railclan.":s.flags.rustVisited?"Find Railclan.":s.goal==="glass"&&!s.flags.glassVisited?"Explore the conservatory.":"Explore the scrapyard.";
 if(s.phase==="politics")return "Visit the clans, help or exploit your friends. End the day at Towerclan when ready.";
 if(s.phase==="night")return "Littlefall is missing. Return to Towerclan and sleep.";
 if(s.phase==="morning")return "Day "+s.day+" — Go to the railway. Coldsky is waiting.";
 if(s.phase==="aftermath")return s.flags.kestralTalk||s.outcome==="escaped"?"Visit the city or decide your future at the east road.":s.flags.cliffPersuaded&&isAlive(s,"Cliffspring")?"Return to Towerclan. Cliffspring will stand with you.":"Return to Towerclan for a final conversation with Kestralstar.";
 return {intro:"Find shelter.",shrine:"Visit the highest tower.",tower:"Meet Towerclan.",cliff:"Follow Cliffspring over the roofs.",little:"Return to camp.",final:"Go to the spillway.",prison:"The door is locked."}[s.phase]||"";
}
function enter(s,place){if(s.mode!=="map"||!unlocked(s).includes(place))return false;if(s.place!==place){s.hunger=clamp(s.hunger+3,0,100);if(s.hunger>=85)s.health=clamp(s.health-5,1,100)}s.place=place;s.mode="location";return true}
function talk(s,index=0){if(s.mode!=="location")return false;const act=actions(s)[index];if(!act)return false;if(act.node==="rail_intro"&&s.calWounded){s.calWounded=false;s.flags.calUnhealed=true;scene(s,"rail_mourn");return true}if(act.node==="cal_shrine_late")s.flags.calLate=true;scene(s,act.node);return true}
function openMap(s){if(s.mode!=="location"||s.phase==="prison")return false;map(s);return true}
function inspect(s){if(s.mode!=="location")return false;const pl=D.places[s.place];if(!pl?.item||hasItem(s,pl.item)||spent(s,pl.item)||s.flood&&["glass","rust","rail"].includes(s.place)||s.place==="glass"&&!s.flags.glassVisited)return false;add(s,pl.item);return true}
function rest(s){if(s.mode!=="location"||s.place!=="camp"||s.rested.includes(s.phase))return false;s.rested.push(s.phase);effect(s,{health:15,hunger:-8});return true}
function eat(s){if(s.mode!=="location"||s.supplies<1)return false;effect(s,{supplies:-1,hunger:-25});return true}
function after(s,which){s.outcome=which;s.phase="aftermath";s.goal="east";map(s)}
const battleSpecs={Calderasnow:{hp:52,player:50,damage:10,win:"rust_win",lose:"dead"},Littlefall:{hp:66,player:65,damage:11,win:"little_tragedy",lose:"flood"},Kestralstar:{hp:84,player:85,damage:13,win:"leader_win",lose:"dead"}};
function beginFight(s,opponent){
 const spec=battleSpecs[opponent];s.fight={opponent,player:spec.player,playerMax:spec.player,enemy:spec.hp,enemyMax:spec.hp,turn:0,log:opponent+" stands before you."};s.mode="fight";s.node=null;s.line=0;
}
const LIMIT=6;
function beginDebate(s,id){
 const resentment=id==="cal"&&s.flags.calUnhealed?2:0;
 s.debate={id,round:0,moral:0,pressure:resentment,persuasion:0,reply:null,spoken:null};s.mode="debate";s.node=null;s.line=0;
}
function debateChoice(s,i){
 if(s.mode!=="debate"||s.debate.reply!==null)return false;
 const d=s.debate,choice=D.debates[d.id].rounds[d.round].choices[i];if(!choice)return false;
 const [words,reply,moral,pressure,m,persuasion=0]=choice;
 d.moral=clamp(d.moral+moral,0,LIMIT);d.pressure=clamp(d.pressure+pressure,0,LIMIT);d.persuasion=clamp(d.persuasion+persuasion,0,LIMIT);
 s.morality=clamp(s.morality+m,0,100);s.history.push(words);d.spoken=words;d.reply=reply;return true;
}
function finishTrial(s,d){
 const full=d.moral>=LIMIT?"moral":d.pressure>=LIMIT?"pressure":d.persuasion>=LIMIT?"persuasion":"unresolved";
 let result, next;
 if(d.id==="rail"){
  if(full==="moral"){result="Coldsky agrees to a safe-passage and food-sharing council.";next="rail_support";effect(s,{bond:{Coldsky:2},flag:"railSupport"})}
  else{result="Coldsky won't commit to an agreement.";next="@map";s.flags.railDone=true}
 }else if(d.id==="cal"){
  s.flags.rustDone=true;
  if(full==="moral"){result="Calderasnow agrees to leave Rustclan and travel with you.";next="cal_leave";effect(s,{bond:{Calderasnow:2},companion:true})}
  else if(full==="pressure"){result="Calderasnow has reached his limit. He turns on Rustclan's leadership.";next="cal_kill";effect(s,{harm:2})}
  else{result="Calderasnow isn't ready to leave.";next="@map"}
 }else if(d.id==="cliff"){
  s.flags.roofDone=true;
  if(full==="moral"){result="Cliffspring agrees to expose the unsafe roof reports.";next="cliff_reform";effect(s,{bond:{Cliffspring:1},flag:"roofSupport"})}
  else if(full==="persuasion"&&bond(s,"Cliffspring")>=3){result="Cliffspring agrees to stand beside you in a challenge to Kestralstar.";next="cliff_coup";s.flags.cliffPersuaded=true}
  else if(full==="persuasion"){result="Cliffspring is persuaded by your argument, but she does not trust you enough to challenge Kestralstar.";next="cliff_refuse"}
  else if(full==="pressure"){result="Cliffspring is overwhelmed. The argument ends abruptly.";next="cliff_accident"}
  else{result="Cliffspring remains loyal to Kestralstar.";next="cliff_refuse"}
 }else{
  if(full==="moral"){result="Littlefall appreciates that you came to speak with him, but he refuses to abandon his plan. You will have to fight him.";next="little_duel";s.flags.littleMoral=true}
  else{result=full==="pressure"?"Littlefall refuses to stop. The confrontation is escalating.":"Littlefall has not agreed to stop. You must decide what to do.";next="little_standoff"}
 }
 s.verdicts[d.id]={morality:d.moral,pressure:d.pressure,persuasion:d.persuasion,outcome:full,result};s.trialResult={id:d.id,result,next,moral:d.moral,pressure:d.pressure,persuasion:d.persuasion};s.debate=null;s.mode="result";
}
function debateNext(s){
 if(s.mode!=="debate"||s.debate.reply===null)return false;const d=s.debate,def=D.debates[d.id];
 if(d.moral>=LIMIT||d.pressure>=LIMIT||d.persuasion>=LIMIT||d.round===def.rounds.length-1){finishTrial(s,d);return true}
 d.round++;d.reply=null;d.spoken=null;return true;
}
function confirmConsequence(s,id,result){const v=s.verdicts[id];v.result=result;s.trialResult={id,result,next:"@map",moral:v.morality,pressure:v.pressure,persuasion:v.persuasion};s.mode="result";s.node=null;s.line=0}
function acceptResult(s){if(s.mode!=="result"||!s.trialResult)return false;const next=s.trialResult.next;s.trialResult=null;transition(s,next);return true}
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
 case "@healed":s.flags.calHealed=true;s.flags.rustVisited=true;s.calWounded=false;s.bonds.Calderasnow=2;spend(s,"herb");s.goal="rail";map(s);break;
 case "@shrine":phase(s,"shrine","shrine");break;
 case "@tower":s.flags.shrineKnown=true;phase(s,"tower","camp");break;
 case "@cliff":phase(s,"cliff","crossing");break;
 case "@little":case "@politics":
  if(s.exposure>=2){s.place="camp";scene(s,"detention")}
  else if(target==="@politics"&&!s.flags.kestralKits&&s.node!=="kestral_kits"){s.place="camp";scene(s,"kestral_kits")}
  else {if(s.node==="kestral_kits")s.flags.kestralKits=true;phase(s,target==="@little"?"little":"politics","camp")}

  break;
 case "@final":if(bond(s,"Littlefall")>=3){phase(s,"final","sluice")}else scene(s,"flood_unseen");break;
 case "@night":phase(s,"night","camp");break;
 case "@morning":s.day++;s.place="camp";phase(s,"morning","rail");break;
 case "@tragedy":kill(s,"Littlefall");after(s,"tragedy");break;
 case "@cal_private":scene(s,s.flags.calUnhealed?"cal_resent":"cal_private");break;
 case "@cal_loss":kill(s,"Acornburr");kill(s,"Brassstar");s.companion=true;confirmConsequence(s,"cal","Acornburr and Brassstar are dead. Calderasnow is now your travelling companion.");break;
 case "@cliff_loss":kill(s,"Cliffspring");s.flags.cliffPersuaded=false;confirmConsequence(s,"cliff","Cliffspring died in the roof collapse. You can no longer challenge Kestralstar with her.");break;
 case "@kestral_done":s.flags.kestralTalk=true;map(s);break;
 case "@cliff_leader":case "@leader":
  kill(s,"Kestralstar");if(target==="@leader")kill(s,"Cliffspring");
  s.outcome=target==="@leader"?"leader":"cliff_leader";s.phase="ending";s.mode="ending";s.home="stay";s.node=null;s.line=0;break;
 case "@flood":
  s.day++;s.flood=true;for(const cat of ["Coldsky","Reedtail","Acornburr","Brassstar","Calderasnow"])if(cat!=="Calderasnow"||!s.companion)kill(s,cat);
  s.place="camp";after(s,"flood");break;
 case "@prison":s.phase="prison";s.place="prison";s.goal="prison";s.mode="location";s.node=null;s.line=0;break;
 case "@detained":s.outcome="detained";s.phase="ending";s.mode="ending";s.home="stay";break;
 case "@escaped":after(s,"escaped");break;
 case "@end":s.phase="ending";s.mode="ending";s.node=null;s.line=0;s.epilogue=resolveEpilogue(s);s.epilogueStep=0;break;
 case "@grass_take":add(s,"grass");s.mode="location";s.node=null;s.line=0;break;
 case "@grass_done":s.mode=s.grassReturn==="map"?"map":"location";s.grassReturn=null;s.node=null;s.line=0;break;
 case "@grass_overdose":s.deathCause="overdose";s.health=0;s.mode="dead";s.node=null;s.line=0;s.grassReturn=null;break;
 default:throw Error("Unknown transition "+target);
 }
}
function advance(s,i=null){
 if(s.mode!=="dialogue")return false;const d=D.scenes[s.node];
 if(s.line<d.lines.length-1){if(i!==null)return false;s.line++;discover(s);return true}
 if(d.choices.length){if(!Number.isInteger(i)||!d.choices[i]||!eligible(s,d.choices[i]))return false;const ch=d.choices[i];s.history.push(ch.text);effect(s,ch.effect);transition(s,ch.to);return true}
 if(!d.next)return false;transition(s,d.next);return true;
}
function battleAllies(s,opponent){const allies=[];if(s.companion&&isAlive(s,"Calderasnow")&&opponent!=="Calderasnow")allies.push("Calderasnow");if(opponent==="Kestralstar"&&s.flags.cliffPersuaded&&isAlive(s,"Cliffspring"))allies.push("Cliffspring");return allies}
function fight(s,move){
 if(s.mode!=="fight"||!["scratch","bite","guard"].includes(move))return false;
 const f=s.fight,spec=battleSpecs[f.opponent];f.turn++;
 // Bite always connects: heavier damage, but a heavier counterattack.
 let dmg=move==="scratch"?14:move==="bite"?22:0;
 const allies=battleAllies(s,f.opponent);
 const assist=move!=="guard"?allies.length*2:0;
 dmg+=assist;f.enemy=clamp(f.enemy-dmg,0,f.enemyMax);
 if(f.enemy===0){s.health=clamp(s.health-(f.playerMax-f.player),1,100);s.fight=null;if(f.opponent==="Kestralstar")kill(s,"Kestralstar");scene(s,f.opponent==="Littlefall"&&s.flags.littleMoral?"little_tragedy_moral":spec.win);return true}
 const enemy=move==="guard"?Math.max(4,spec.damage-6):move==="bite"?spec.damage+5:spec.damage;
 f.player=clamp(f.player-enemy,0,f.playerMax);
 f.log=move==="guard"?"You hold your ground. "+enemy+" damage.":("You dealt "+dmg+" damage.")+(assist?" "+allies.join(" & ")+" assist (+"+assist+").":"")+" "+f.opponent+" retaliates: "+enemy+".";
 if(f.player===0){if(spec.lose==="flood"){s.fight=null;scene(s,"flood")}else{s.mode="dead";s.health=0;s.node=null}}
 return true;
}
function background(s,place){
 if(s.flood){if(place==="rail")return "rail-flooded.jpg";if(place==="rust")return "scrap-flooded.jpg";if(place==="glass")return "glass-flooded.jpg";if(place==="sluice")return "sluice-flooded.jpg"}
 if(place==="rail"&&s.day>=2)return "rail-morning.jpg";
 if(place==="camp"&&["little","politics","final","night"].includes(s.phase))return "roof-night.jpg";
 if(place==="cemetery"&&["politics","final","aftermath"].includes(s.phase))return "cemetery-night.jpg";
 return D.places[place].image
}
function valid(s){return !!s&&s.version===6&&["map","location","dialogue","debate","result","fight","dead","ending"].includes(s.mode)&&["intro","explore","shrine","tower","cliff","little","politics","final","night","morning","aftermath","prison","ending"].includes(s.phase)&&!!D.places[s.place]&&Array.isArray(s.items)&&Array.isArray(s.met)&&Array.isArray(s.deaths)&&Array.isArray(s.history)&&Array.isArray(s.rested)&&s.flags&&s.bonds&&s.verdicts&&Number.isFinite(s.morality)&&["health","hunger","reputation","supplies","exposure","harm"].every(k=>Number.isFinite(s[k]))&& (s.mode!=="dialogue"||(D.scenes[s.node]&&Number.isInteger(s.line)&&s.line>=0&&s.line<D.scenes[s.node].lines.length))&&(s.mode!=="debate"||(s.debate&&D.debates[s.debate.id]&&s.debate.round>=0&&s.debate.round<D.debates[s.debate.id].rounds.length))&&(s.mode!=="fight"||(s.fight&&battleSpecs[s.fight.opponent]&&Number.isFinite(s.fight.player)&&Number.isFinite(s.fight.enemy)))&&Number.isInteger(s.day)&&s.day>=1&&(s.mode!=="result"||!!s.trialResult&&typeof s.trialResult.next==="string")&&(s.mode!=="ending"||!!D.endings[s.outcome])}
function reflectionText(s,index,fallback){
 const t=D.reflections;
 if(index===1){
  if(s.flags.calHealed)return t.calHelp;
  if(s.flags.calUnhealed)return t.calUnhelped;
  if(s.flags.glassSupport)return t.glassHelp;
 }
 if(index===2){
  const parts=[];
  if(s.flags.railHelp)parts.push(t.railHelp);
  if(s.flags.railSupport)parts.push(t.railSupport);
  if(s.verdicts.cal?.outcome==="moral")parts.push(t.calLeave);
  if(s.verdicts.cal?.outcome==="pressure")parts.push(t.calHarm);
  if(s.flags.glassSupport&&s.flags.calHealed)parts.push(t.glassHelp);
  if(parts.length)return parts.join(" ");
  return "I wonder what the cats you met here will remember about you.";
 }
 if(index===3){
  if(s.flags.cliffPersuaded||s.flags.challengeWithdrawn)return t.cliffCancel;
  if(s.verdicts.cliff?.persuasion>0)return t.cliffMixed;
  if(s.harm>0)return t.harm;
  if(s.flags.calHealed||s.flags.railHelp||s.flags.railSupport||s.flags.glassSupport)return t.care;
  return t.neutral;
 }
 return fallback;
}
const E={hasItem,spent,guilt,resolveEpilogue,epilogueFor,epilogues,bluelilyUnlocked,wearsBlueLily,canTakeBlueLily,takeBlueLily,offerable,offer,shrineKnown,collectCopper,canTakeGrass,takeGrass,canTalkGrass,canFarewell,talkGrass,reflectionText,stateNew,eligible,enter,openMap,talk,advance,inspect,rest,eat,valid,background,unlocked,actions,objective,fight,bond,coalition,debateChoice,debateNext,acceptResult,battleAllies,LIMIT,canCheckpoint,checkpoint,restoreCheckpoint,SAVE_POINTS};root.EXILE_ENGINE=E;
if(typeof document==="undefined")return;
const $=id=>document.getElementById(id);
let saveData=null,s=null,atTitle=true,storage=true,timer,typingTimer,typingFinish=null,points=[];
try{const raw=localStorage.getItem(SAVE);if(raw){const parsed=JSON.parse(raw);if(valid(parsed))saveData=parsed}}catch{storage=false}
try{const loaded=JSON.parse(localStorage.getItem(CHECKPOINTS)||"[]");if(Array.isArray(loaded))points=loaded.filter(x=>restoreCheckpoint(x))}catch{}
const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x};
function btn(label,handler,cls="",disabled=false){const x=el("button",cls,label);x.type="button";x.disabled=disabled;x.addEventListener("click",handler);return x}
function uiIcon(kind){
 const glyph={talk:"›",sign:"▤",rest:"☾",partner:"◌",grave:"†",map:"↗",save:"✦",offer:"✧",paw:""}[kind]||"";
 const icon=el("span","ui-icon icon-"+kind,glyph);icon.setAttribute("aria-hidden","true");return icon;
}
function iconAction(label,kind,handler,cls="",detail=""){
 const b=btn("",handler,"icon-action "+cls);b.append(uiIcon(kind));
 const words=el("span","action-words");words.append(el("span","action-label",label));
 if(detail)words.append(el("span","action-detail",detail));
 b.append(words);b.setAttribute("aria-label",label);return b;
}
function worldMarker(label,kind,handler,detail){
 return iconAction(label,kind,handler,"world-marker marker-"+kind,detail);
}
function img(src,cls,alt=""){const x=el("img",cls);x.src=src;x.alt=alt;x.draggable=false;return x}
function save(){if(!s)return;saveData=s;try{localStorage.setItem(SAVE,JSON.stringify(s));storage=true}catch{storage=false}}
function storePoints(){try{localStorage.setItem(CHECKPOINTS,JSON.stringify(points))}catch{}}
function recordCheckpoint(entry=checkpoint(s),announce=true){if(!entry)return;points=points.filter(x=>x.id!==entry.id);points.push(entry);storePoints();if(announce)notify("Saved at "+entry.name+".")}
function loadPoint(entry){const restored=restoreCheckpoint(entry);if(restored){s=restored;atTitle=false;closeModal();commit()}}
function checkpointMenu(){const body=el("div");if(!points.length)body.append(el("p","","No checkpoint yet."));for(const pt of [...points].reverse())body.append(btn("RESTORE: "+pt.name,()=>loadPoint(pt)));modal("SAVE POINTS",body)}
function commit(){if(!points.length&&s.phase==="explore"&&s.mode==="map"&&s.place==="street")recordCheckpoint(checkpoint({...s,mode:"location"}),false);save();render()}
function stopTyping(){clearInterval(typingTimer);typingFinish=null}
function typeLine(value,p,ready){
 if(typeof window==="undefined"||window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches){p.textContent=value;ready();return}
 p.textContent="";let i=0;
 typingFinish=()=>{clearInterval(typingTimer);p.textContent=value;typingFinish=null;ready()};
 typingTimer=setInterval(()=>{p.textContent=value.slice(0,++i);if(i>=value.length)typingFinish?.()},26);
}
function notify(text){$("notice").textContent=text;clearTimeout(timer);timer=setTimeout(()=>$("notice").textContent="",3000)}
function start(){points=[];storePoints();s=stateNew();atTitle=false;closeModal();commit()}
function resume(){if(!saveData)return;s=saveData;atTitle=false;closeModal();render()}
function backdrop(name){return img("assets/backgrounds/"+name,"backdrop")}
// The flower is a separate pixel-art CSS accessory; the original sprite is untouched.
function blueLily(cls=""){
 const flower=el("span","blue-lily"+(cls?" "+cls:""));
 flower.setAttribute("aria-hidden","true");flower.append(el("span","lily-stem"),el("span","lily-bloom"));return flower;
}
function player(cls="player"){
 if(!wearsBlueLily(s))return img("assets/ui/player.png",cls,"You");
 const portrait=el("div",cls+" lily-wearer"),art=el("div","lily-wearer-art");
 portrait.setAttribute("role","img");portrait.setAttribute("aria-label","You, wearing a blue lily");
 portrait.alt="You"; // retained for sprite identification and animation tests
 art.append(img("assets/ui/player.png","lily-player-image"),blueLily("lily-on-cat"));portrait.append(art);return portrait;
}
function character(name,idle=false){
  if(!D.cats[name]||name==="Brassstar")return [];
  return [el("div","character-glow"),img("assets/cats/"+name+".webp","character cutout"+(idle?" idle":""),name)];
}
// Speech-only pose motion: original sprite files are kept intact.
function speechEmotion(words){
 if(/[!！]/.test(words))return "exclaim";
 if(/(?:\.\.\.|…)|\b(?:sorry|grief|miss you|horrible|afraid|scared)\b/i.test(words))return "quiet";
 if(/[?？]/.test(words))return "question";
 return "talk";
}
function express(wrap,sprite,words,{brief=false,hero=false}={}){
 if(!sprite)return ()=>{};
 const mood=speechEmotion(words),base=sprite.className;
 sprite.setAttribute("data-emotion",mood);
 sprite.className=base+" sprite-speaking sprite-"+mood+(brief?" sprite-brief":"");
 const icons={exclaim:"!",question:"?",quiet:"…"};
 let mark=null;
 if(icons[mood]){
  mark=el("span","sprite-reaction reaction-"+mood+(hero?" reaction-hero":""),icons[mood]);
  mark.setAttribute("aria-hidden","true");wrap.append(mark);
 }
 return ()=>{sprite.className=base;if(mark)mark.hidden=true};
}
function title(){
  const content=el("div");content.append(backdrop("title-city.jpg"),el("div","scene-shade"));
  const box=el("section","title-panel");box.append(el("h1","","THE EXILE"),el("p","","A hundred winters after the humans left."));
  const actions=el("div","title-buttons");if(saveData)actions.append(btn("> CONTINUE",resume));if(points.length)actions.append(btn("> LOAD SAVE",checkpointMenu));actions.append(btn("> "+(saveData?"NEW STORY":"BEGIN"),()=>saveData?confirmNew():start()),btn("> CONTROLS",help));box.append(actions,el("p","content-note","Contains non-graphic character death, suicide and overdose."));content.append(box,el("span","title-caption","A story in the empty city"));return content
}
function sceneBase(place,override=null){
 const wrapper=el("div"),hero=player();wrapper.heroSprite=hero;wrapper.append(backdrop(override||background(s,place)),el("div","scene-shade"),el("div","location-label",D.places[place].name+"  /  DAY "+s.day),hero);return wrapper
}
const actor={glass_intro:"Reedtail",rust_intro:null,rust_wait:"Calderasnow",rail_intro:"Coldsky",shrine_cal:"Calderasnow",shrine_reed:"Reedtail",tower_intro:"Kestralstar",cliff_intro:"Cliffspring",little_intro:"Littlefall",reed_politics:"Reedtail",rail_politics:"Coldsky",rust_politics:"Brassstar",cliff_politics:"Cliffspring",grave_little:"Littlefall",secret:"Littlefall"};
function graves(){
 const body=el("div");for(const g of D.initialGraves){const card=el("div","grave-entry");card.append(el("h3","",g.name),el("p","",g.text));body.append(card)}
 for(const name of s.deaths){const card=el("div","grave-entry");card.append(el("h3","",name),el("p","","Remembered by Saffron City."));body.append(card)}
 if(bluelilyUnlocked(s)){
  const card=el("div","grave-entry bluelily-grave");
  if(canTakeBlueLily(s)){
   const take=btn("",()=>{if(takeBlueLily(s)){closeModal();commit()}},"bluelily-pick");
   take.setAttribute("aria-label","Take the blue lily from Bluelily’s grave");
   const inscription=el("span","bluelily-inscription");
   inscription.append(el("span","bluelily-name","Bluelily"),el("span","bluelily-description","Roses are red, lilies are blue."));
   take.append(inscription,blueLily("grave-lily"));card.append(take);
  }else{
   card.append(el("h3","","Bluelily"),el("p","","Roses are red, lilies are blue."));
   if(!wearsBlueLily(s))card.append(blueLily("grave-lily"));
  }
  body.append(card);
 }
 modal("CEMETERY",body)
}
const buildingSigns={
 camp:{title:"TOWERCLAN NOTICE",body:"A strange-smelling cat has wandered into the city. If any information is found, you MUST report it to Cliffspring!!",sub:"All visitors are recorded. Do not enter a closed stairwell."},
 crossing:{title:"DANGER — CLOSED ROOF",body:"UNSAFE AFTER RAIN. Do not cross the broken concrete. Report damaged walkways to Cliffspring.",sub:"Towerclan patrols only."},
 shrine:{title:"HIGH VOLTAGE",body:"KEEP AWAY FROM POWER LINES. No climbing beyond this point.",sub:"The lettering is almost worn away."},
 rail:{title:"RAILWAY NOTICE",body:"KEEP CLEAR OF THE TRACKS. Platform may flood. Stay behind the marked line.",sub:"Human warning sign; Railclan has added a chalk arrow."}
};
function showSign(place){const sign=buildingSigns[place];if(!sign)return;const card=el("div","warning-sign");card.append(el("h3","",sign.title),el("p","",sign.body),el("small","",sign.sub));modal("INSPECT SIGN",card)}
function locationView(){
 const wrap=sceneBase(s.place),acts=actions(s),pl=D.places[s.place];
 wrap.className="location-scene";
 const a=acts[0];if(a&&s.met.includes(actor[a.node])&&!s.deaths.includes(actor[a.node]))wrap.append(...character(actor[a.node],true));
 if(s.flood&&["glass","rust","rail"].includes(s.place))wrap.append(el("div","flood-caption","Nothing answers here."));

 // One coherent group of in-world markers instead of scattered rectangular buttons.
 const markers=el("div","world-markers");
 if(canCheckpoint(s))markers.append(worldMarker("SAVE","save",()=>recordCheckpoint(),"Checkpoint"));
 if(s.place==="shrine"&&shrineKnown(s))markers.append(worldMarker("Offering site","offer",()=>offerMenu(),"Leave an object"));
 if(pl.item&&!hasItem(s,pl.item)&&!spent(s,pl.item)&&!(s.flood&&["glass","rust","rail"].includes(s.place))&&!(s.place==="glass"&&!s.flags.glassVisited)){
  markers.append(worldMarker(pl.inspect,"paw",()=>{if(inspect(s)){commit();notify(pl.inspectText)}},"Collect"));
 }
 if(s.place==="shrine"&&shrineKnown(s)&&!hasItem(s,"offering")&&!spent(s,"offering")){
  markers.append(worldMarker("Loose copper","paw",()=>{if(collectCopper(s)){commit();notify("Found a copper offering.")}},"Collect"));
 }
 if(markers.children.length)wrap.append(markers);

 // An encounter gets the strongest text contrast. Secondary actions share the same dock.
 const dock=el("section","scene-dock");
 const encounters=el("div","encounter-list");
 acts.forEach((x,i)=>encounters.append(iconAction(x.label,"talk",()=>{if(talk(s,i))commit()},"encounter-action")));
 if(encounters.children.length){
  dock.append(el("div","dock-label","ENCOUNTER"),encounters);
 }
 const extras=el("div","scene-extras");
 if(canTakeGrass(s))extras.append(iconAction("Ask about special grass","talk",()=>{if(takeGrass(s))commit()},"side-action"));
 if(s.place==="cemetery")extras.append(iconAction("Gravestones","grave",graves,"side-action"));
 if(buildingSigns[s.place])extras.append(iconAction("READ SIGN","sign",()=>showSign(s.place),"side-action"));
 if(s.place==="camp"&&!["night","morning"].includes(s.phase)&&!s.rested.includes(s.phase))extras.append(iconAction("Rest here","rest",()=>{if(rest(s)){commit();notify("You rested.")}},"side-action"));
 if(s.companion&&!s.deaths.includes("Calderasnow")&&s.phase!=="prison")extras.append(iconAction("Calderasnow","partner",()=>modal("CALDERASNOW",s.flood?"I keep thinking about the yard. I don't know what I'm supposed to feel.":"I'll stay with you. Just tell me where we're going."),"side-action"));
 if(extras.children.length){dock.append(el("div","dock-label secondary-label","LOOK AROUND"),extras)}
 if(dock.children.length)wrap.append(dock);
 return wrap
}
function mapView(){
 const wrap=el("section","map-screen");wrap.append(el("h1","map-title","Saffron City"));
 const mapEl=el("div","map-layout");mapEl.append(backdrop(s.flood?"city-map-flooded.jpg":"city-map.jpg"));
 const allowed=unlocked(s),index=el("div","map-index");
 for(const [id,pl] of Object.entries(D.places)){
   if(id==="prison"&&!allowed.includes(id))continue;
   const active=actions(s,id).length>0&&allowed.includes(id),unlockedNow=allowed.includes(id);
   const cls=active?" active":!unlockedNow?" locked":id===s.place?" current":"";
   const travel=()=>{if(enter(s,id))commit()};
   const b=btn("",travel,"map-point"+cls,!unlockedNow);
   const dot=el("span","map-pin",active?"!":!unlockedNow?"·":"◇");dot.setAttribute("aria-hidden","true");
   b.append(dot,el("span","map-point-name",pl.name));
   b.style.left=pl.point[0]+"%";b.style.top=pl.point[1]+"%";
   b.setAttribute("aria-label",pl.name+(active?", available encounter":!unlockedNow?", locked":""));b.title=pl.name+(active?" — an encounter awaits":"");
   mapEl.append(b);
   if(unlockedNow){const link=btn("",travel,"map-index-link"+cls);link.append(el("span","index-dot",active?"!":"◇"),el("span","",pl.name));index.append(link)}
 }
 const legend=el("div","map-legend");legend.append(el("span","legend-active","! Encounter"),el("span","legend-available","◇ Open"),el("span","legend-locked","· Locked"));
 wrap.append(mapEl,legend,index);return wrap
}
function dialogueView(){
 const d=D.scenes[s.node],raw=d.lines[s.line],l=s.node==="no_challenge_reflection"?{...raw,text:reflectionText(s,s.line,raw.text)}:raw;
 const cutsceneBackdrops={cal_kill:"ending-rust-conflict.jpg",cliff_accident:"ending-roof-accident.jpg",little_tragedy:"sluice.jpg",little_tragedy_moral:"sluice.jpg",night_sleep:"roof-night.jpg",rail_discovery:"rail-morning.jpg",flood:"ending-flood.jpg",flood_unseen:"ending-flood.jpg",leader_win:s.flood?"ending-leader-flood.jpg":"ending-leader.jpg",kestral_last:s.flood?"ending-leader-flood.jpg":"ending-unchanged.jpg",no_challenge_reflection:"east-road.jpg",cliff_betray:s.flood?"ending-leader-flood.jpg":"ending-leader.jpg"};
 const special=cutsceneBackdrops[s.node],wrap=sceneBase(s.place,s.node==="leader_win"?special:l.bg||special);if(special&&s.line===0)wrap.className="consequence-opening";if(/^grass_(?:[1-5]|farewell)$/.test(s.node))wrap.append(el("div","grass-haze"));
 let shown=l.who;
 if(!D.cats[shown])for(let i=s.line-1;i>=0;i--)if(D.cats[d.lines[i].who]){shown=d.lines[i].who;break}
 let speakerSprite=null;
 if(s.node==="leader_win"){const cliff=img("assets/cats/Cliffspring.webp","victor-cat","Cliffspring");wrap.append(img("assets/cats/Kestralstar.webp","fallen-cat","Kestralstar"),cliff);if(l.who==="Cliffspring")speakerSprite=cliff}
 else if(D.cats[shown]&&!s.deaths.includes(shown)){const art=character(shown);wrap.append(...art);if(l.who===shown)speakerSprite=art[1]}
 if(l.who==="You")speakerSprite=wrap.heroSprite;
 const endMotion=express(wrap,speakerSprite,l.text,{hero:l.who==="You"});
 if(s.node==="rail_discovery"&&s.line>=9)wrap.append(el("div","covered-cat"));
 const choices=s.line===d.lines.length-1&&d.choices.length>0,box=el("section","speech"+(choices?" has-choices":""));box.setAttribute("aria-live","polite");
 if(l.who){const name=el("div","speaker",l.who==="You"?"YOU":l.who.toUpperCase());name.style.color=D.cats[l.who]?.color||"#e3dfb9";box.append(name)}
 const line=el("p","speech-text"+(!l.who?" narration":"")+(l.italic?" grass-italic":""));box.append(line);
 const row=el("div","speech-actions"),next=btn("NEXT >",()=>{if(typingFinish){typingFinish();return}if(advance(s))commit()});row.append(next);
 if(choices){const list=el("div","choices");list.hidden=true;let number=0;d.choices.forEach((ch,i)=>{if(!eligible(s,ch))return;number++;const b=btn("",()=>{if(advance(s,i))commit()},s.node==="leader_win"&&ch.to==="cliff_betray"?"danger-choice":"");b.append(el("span","choice-icon",String(number)+">"),el("span","",ch.text));list.append(b)});box.append(list,row);typeLine(l.text,line,()=>{endMotion();list.hidden=false;row.hidden=true})}
 else{box.append(row);typeLine(l.text,line,endMotion)}
 wrap.append(box);return wrap
}
function hp(label,value,max){const block=el("div","combat-hp");block.append(el("div","",label+"   "+value+"/"+max));const track=el("div","hp-track"),fill=el("div","hp-fill");fill.style.width=(100*value/max)+"%";track.append(fill);block.append(track);return block}
function trialMeters(d,id){const top=el("div","debate-top");top.append(hp("MORALITY",d.moral,LIMIT),hp("PRESSURE",d.pressure,LIMIT));if(id==="cliff")top.append(hp("PERSUASION",d.persuasion,LIMIT));return top}
function debateView(){
 const d=s.debate,def=D.debates[d.id],r=def.rounds[d.round],w=sceneBase(s.place),art=character(def.cat);w.append(...art);express(w,art[1],d.reply!==null?d.reply:r.prompt,{brief:true});w.append(trialMeters(d,d.id));
 if(d.id==="little")w.append(el("div","alarm-light","!  SPILLWAY ALARM"));
 const box=el("section","speech has-choices debate-panel");box.append(el("div","speaker",def.cat.toUpperCase()+"  //  QUESTION "+(d.round+1)));
 if(d.reply!==null){box.append(el("p","spoken","YOU: "+d.spoken),el("p","speech-text",d.reply));const row=el("div","speech-actions");row.append(btn("NEXT >",()=>{if(debateNext(s))commit()}));box.append(row)}
 else{box.append(el("p","speech-text",r.prompt));const list=el("div","choices");r.choices.forEach((ch,i)=>list.append(btn((i+1)+"> "+ch[0],()=>{if(debateChoice(s,i))commit()},"verbal-choice")));box.append(list)}
 w.append(box);return w
}
function resultView(){const r=s.trialResult,w=sceneBase(s.place);if(isAlive(s,D.debates[r.id].cat))w.append(...character(D.debates[r.id].cat));w.append(trialMeters(r,r.id));const shade=el("div","trial-overlay");const box=el("section","trial-result");box.setAttribute("role","dialog");box.setAttribute("aria-label","Reasoning result");box.append(el("div","speaker","REASONING COMPLETE"),el("h2","",D.debates[r.id].cat),el("p","",r.result),btn("CONTINUE >",()=>{if(acceptResult(s))commit()}));shade.append(box);w.append(shade);return w}
function fightView(){
 const f=s.fight,w=sceneBase(s.place),allies=battleAllies(s,f.opponent);w.className="battle-scene";w.append(...character(f.opponent));const team=el("div","battle-team");
 for(const cat of allies){const member=el("div","battle-member");member.append(img("assets/cats/"+cat+".webp","battle-ally-sprite",cat),el("div","battle-ally-label",cat.toUpperCase()+"  +2"));team.append(member)}
 if(allies.length)w.append(team);
 const top=el("div","combat-top");top.append(hp("YOU",f.player,f.playerMax),hp(f.opponent.toUpperCase(),f.enemy,f.enemyMax));w.append(top);
 const box=el("section","speech combat-panel");box.append(el("div","speaker","FIGHT"+(allies.length?"  /  ALLIES +"+allies.length*2:"")),el("p","speech-text",f.log));const row=el("div","combat-options");for(const [k,l,hint] of [["scratch","SCRATCH","14 damage; normal counterattack."],["bite","BITE","22 damage; counterattack deals 5 extra damage."],["guard","GUARD","No damage dealt; reduces the counterattack."]]){const b=btn(l,()=>{if(fight(s,k))commit()});b.title=hint;row.append(b)}box.append(row);w.append(box);return w
}
function deathActions(target){
 if(points.length)target.append(btn("RESTORE LAST SAVE",()=>loadPoint(points[points.length-1])),btn("CHOOSE SAVE POINT",checkpointMenu));
 target.append(btn("RESTART STORY",confirmNew),btn("TITLE",()=>{atTitle=true;render()}));
}
function deadView(){
 if(s.deathCause==="overdose"){
  const w=el("section","illustrated-ending overdose-ending"),art=el("div","epilogue-art"),frame=el("div","epilogue-frame");
  frame.append(img("assets/backgrounds/ending-overdose.png","epilogue-picture","A solitary blue lily between rocks beside dark, still water."));
  art.append(frame);
  const panel=el("section","epilogue-panel overdose-panel");
  panel.append(el("h1","overdose-title","YOU DIED OF AN OVERDOSE"),el("p","overdose-caption","The conversation has ended."));
  const controls=el("div","epilogue-controls");deathActions(controls);panel.append(controls);w.append(art,panel);return w;
 }
 const w=el("div","death-screen");
 w.append(el("h1","","YOU DIED"),el("p","","The city has no place for the careless."));deathActions(w);return w;
}
function epilogueView(id){
 const info=epilogues[id],lines=info.lines(s),step=clamp(Number.isInteger(s.epilogueStep)?s.epilogueStep:0,0,lines.length);
 const wrap=el("section","illustrated-ending"+(step===0?" epilogue-opening":"")),art=el("div","epilogue-art");
 const frame=el("div","epilogue-frame"+(id==="mountains"?" epilogue-frame-mountains":""));
 frame.append(img("assets/backgrounds/"+info.art,"epilogue-picture",info.alt));
 // The road illustration already includes the earned flower. On other
 // illustrations, position the original collectible over the pictured cat.
 if(id!=="road"&&wearsBlueLily(s))frame.append(blueLily("epilogue-lily epilogue-lily-"+id));
 art.append(frame);
 const panel=el("section","epilogue-panel");panel.setAttribute("aria-live","polite");
 const finished=step===lines.length;
 panel.append(el("h1","epilogue-title",finished?info.title:""));
 const line=lines[step];
 if(!finished){
  const dialogue=/^([A-Z]+): (.*)$/.exec(line);
  if(dialogue)panel.append(el("div","epilogue-speaker",dialogue[1]));
  panel.append(el("p","epilogue-caption",dialogue?dialogue[2]:line));
  panel.append(btn("NEXT >",()=>{s.epilogue=id;s.epilogueStep=step+1;commit()},"epilogue-next"));
 }else{
  panel.append(el("p","epilogue-end-label","THE END"));
  const controls=el("div","epilogue-controls");
  controls.append(btn("CITY RECORD",()=>{const record=el("div");const original=D.endings[s.outcome];record.append(el("h3","",original.title),el("p","",original.text));if(s.flags.kestralTalk)record.append(el("p","","Kestralstar remains Towerclan's leader."));modal("CITY RECORD",record)}),btn("CEMETERY",graves),btn("BIOGRAPHIES",bio),btn("LOAD CHECKPOINT",checkpointMenu),btn("TITLE",()=>{atTitle=true;render()}));panel.append(controls);
 }
 wrap.append(art,panel);return wrap;
}
function endingView(){
 const id=epilogueFor(s);if(Object.hasOwn(epilogues,id))return epilogueView(id);
 const unchanged=s.flags.kestralTalk&&["tragedy","flood"].includes(s.outcome);
 const legacyLeader=s.outcome==="leader"&&isAlive(s,"Cliffspring");
 const info=D.endings[legacyLeader?"cliff_leader":s.outcome],wrap=el("div","ending-scene"),box=el("div","ending-box");
 const coup=["leader","cliff_leader"].includes(s.outcome);
 wrap.append(backdrop(coup?(s.flood?"ending-leader-flood.jpg":"ending-leader.jpg"):unchanged&&!s.flood?"ending-unchanged.jpg":"ending-"+s.outcome+".jpg"),el("div","scene-shade"));
 const cast={flood:["Littlefall","Cliffspring"],tragedy:["Coldsky","Cliffspring"],detained:[],escaped:["Coldsky"],leader:legacyLeader?["Cliffspring"]:[],cliff_leader:["Cliffspring"]}[s.outcome]||[];
 if(s.companion&&!cast.includes("Calderasnow")&&s.outcome!=="detained")cast.push("Calderasnow");
 const group=["You",...cast.filter(x=>s.met.includes(x)&&!s.deaths.includes(x))];
 group.forEach((cat,i)=>{const portrait=cat==="You"?player("ending-cat"):img("assets/cats/"+cat+".webp","ending-cat",cat);portrait.style.left=(8+i*84/group.length)+"%";portrait.style.width=Math.min(30,82/group.length)+"%";wrap.append(portrait)});
 box.append(el("h1","",unchanged?"Nothing changes":info.title),el("p","",info.text));
 if(unchanged)box.append(el("p","","Kestralstar remains Towerclan's leader. The patrols continue under the same leadership."));
 if(s.outcome==="leader"&&!legacyLeader&&s.flood)box.append(el("p","","From your new seat, you can see the drowned city."));
 if(s.outcome!=="detained"&&!coup){const home=s.home==="stay"?"You stay and try to repair what remains.":s.home==="return"?"You take the road east. The past is still there.":"You leave Saffron City behind.";box.append(el("p","",home));if(s.companion&&!s.deaths.includes("Calderasnow"))box.append(el("p","","Calderasnow stays beside you."));if(s.harm>0&&!unchanged)box.append(el("small","","You used someone else's trust to get what you wanted."));}
 box.append(btn("CEMETERY",graves),btn("BIOGRAPHIES",bio),btn("LOAD CHECKPOINT",checkpointMenu),btn("TITLE",()=>{atTitle=true;render()}));wrap.append(box);return wrap;
}
function render(){
 stopTyping();
 $("stage").replaceChildren(atTitle?title():s.mode==="map"?mapView():s.mode==="location"?locationView():s.mode==="dialogue"?dialogueView():s.mode==="debate"?debateView():s.mode==="result"?resultView():s.mode==="fight"?fightView():s.mode==="dead"?deadView():endingView());
 $("hud").hidden=atTitle||["ending","dead","fight"].includes(s?.mode);
 $("objective").textContent=atTitle?"":objective(s);
 $("objective").hidden=atTitle||!["map","location"].includes(s?.mode);
 $("map-btn").disabled=!!s&&(["dialogue","debate","result"].includes(s.mode)||s.phase==="prison");
 $("map-btn").textContent=s?.mode==="map"?"Back":"Map";
 $("map-btn").setAttribute("aria-label",s?.mode==="map"?"Return to current location":"Open city map");
}
function modal(title,textOrNode,buttons=[]){
  $("modal-title").textContent=title;const body=$("modal-body");body.replaceChildren(typeof textOrNode==="string"?el("p","",textOrNode):textOrNode);body.append(...buttons);$("modal").hidden=false;$("close-modal").focus()
}
function closeModal(){$("modal").hidden=true}
function stat(k,v){const row=el("div","stat");row.append(el("span","",k),el("span","",String(v)));return row}
function bio(){
 if(!s)return;const body=el("div");if(!s.met.length)body.append(el("p","","You haven't met anyone yet."));
 for(const name of s.met){const cat=D.cats[name],card=el("div","bio-entry"),info=el("div");if(name!=="Brassstar")card.append(img("assets/cats/"+name+".webp","bio-portrait",name));
 info.append(el("h3","",name),el("p","",cat.clan+" / "+(name==="Cliffspring"&&(s.outcome==="cliff_leader"||s.outcome==="leader"&&isAlive(s,"Cliffspring"))?"Leader":cat.role)+" / "+cat.sex),el("p","",name==="Cliffspring"&&s.outcome==="cliff_leader"?"Towerclan’s new leader. She has increased patrols and border guards.":cat.bio));
 if(name==="Littlefall"&&s.flags.darkmoonKnown)info.append(el("p","","Darkmoon was his older littermate."));
 if(s.deaths.includes(name))info.append(el("p","bio-dead","Deceased"));
 else if(bond(s,name)>=3)info.append(el("p","bio-close","Close friend"));
 card.append(info);body.append(card)}
 modal("CAT BIOGRAPHIES",body)
}
function offerMenu(result=null){
 if(!s||s.mode!=="location"||s.place!=="shrine"||!shrineKnown(s))return;
 const body=el("div","offering-menu");
 body.append(stat("GUILT",guilt(s)));
 if(result){
  const gift=el("div","offering-gift");
  gift.append(el("p","",result.gift),el("p","guilt-change","GUILT: "+(result.before!==result.status?result.before+" → "+result.status:result.status+(result.status==="Extinguished"?"":" (easing)"))));
  if(result.cleared)gift.append(el("p","guilt-cleared",D.guiltCleared));
  body.append(gift);
 }
 const ids=offerable(s);
 if(!ids.length)body.append(el("p","","You have nothing left to offer."));
 else {body.append(el("p","","Leave an object from your bag. You cannot take it back."));for(const id of ids)body.append(iconAction("OFFER: "+D.artifacts[id],id==="grass"?"grass":"paw",()=>{const item=offer(s,id);if(item){commit();offerMenu(item)}},"offer-item"))}
 body.append(btn("RETURN TO BAG",bag));modal("OFFERING SITE",body);
}
function grassPrompt(farewell=false){
 if(!canTalkGrass(s)||farewell&&!canFarewell(s))return;
 // The same precaution appears for every use, without revealing story progress.
 modal("SPECIAL GRASS","You should be careful with how much you have.",[
  btn("CANCEL",()=>bag("items")),
  btn("EAT",()=>{if(talkGrass(s,farewell)){closeModal();commit()}else bag("items")},"grass-confirm")
 ]);
}
function bag(tab="items"){
 if(!s)return;if(!["items","status","records"].includes(tab))tab="items";
 const body=el("div","bag-content");
 const summary=el("div","bag-summary");summary.append(stat("Health",s.health+"/100"),stat("Hunger",s.hunger+"/100"),stat("GUILT",guilt(s)));body.append(summary);
 const tabs=el("div","bag-tabs");tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Bag sections");
 for(const [id,label] of [["items","Items"],["status","Status"],["records","Journal"]]){
  const b=btn(label,()=>bag(id),id===tab?"selected":"");b.setAttribute("aria-pressed",id===tab?"true":"false");tabs.append(b);
 }
 body.append(tabs);
 if(tab==="items"){
  const carried=s.items.filter(id=>hasItem(s,id)),list=el("div","bag-list");
  if(!carried.length)list.append(el("p","","Nothing yet."));
  for(const id of carried){
   const row=el("div","bag-item"+(id==="grass"?" grass-item":""));
   row.append(uiIcon(id==="grass"?"grass":"paw"),el("span","item-name",D.artifacts[id]));
   if(id==="grass"){
    const ready=canTalkGrass(s);
    const use=btn("EAT",()=>grassPrompt(),"grass-eat",!ready);
    use.setAttribute("aria-label","Eat special grass");
    if(!ready)use.title="Finish the current scene first.";
    row.append(use);
   }
   list.append(row);
   if(id==="grass"&&!canTalkGrass(s))list.append(el("p","grass-unavailable","Finish the current scene first."));
  }
  body.append(list);
  if(s.mode==="location"){const eatButton=iconAction("Eat ration","paw",()=>{if(eat(s)){commit();bag("items");notify("You ate a ration.")}},"bag-action",s.supplies+" left");eatButton.disabled=s.supplies<1;body.append(eatButton)} 
  if(s.mode==="location"&&s.place==="shrine"&&shrineKnown(s))body.append(iconAction("OFFER SOMETHING","offer",()=>offerMenu(),"bag-action"));
  if(canFarewell(s))body.append(iconAction("SAY GOODBYE TO GRASS","grass",()=>grassPrompt(true),"bag-action"));
 }else if(tab==="status"){
  body.append(stat("Rations",s.supplies),stat("Conscience",s.morality+"/100"));
  if(guilt(s)==="Extinguished")body.append(el("p","guilt-cleared",D.guiltCleared));
 }else{
  body.append(el("h3","","Reasoning results"));
  if(!Object.keys(s.verdicts).length)body.append(el("p","","No results yet."));
  for(const x of Object.values(s.verdicts))body.append(el("p","journal-entry",x.result));
  body.append(el("h3","","Offerings"));
  if(!(s.offered||[]).length)body.append(el("p","","Nothing left at the shrine yet."));
  for(const id of s.offered||[]){const row=el("div","bag-item");row.append(uiIcon("offer"),el("span","",D.artifacts[id]));body.append(row)}
  if(guilt(s)==="Extinguished")body.append(el("p","guilt-cleared",D.guiltCleared));
 }
 modal("BAG",body)
}
function confirmNew(){modal("NEW STORY","Replace your current save?",[btn("YES",start),btn("NO",closeModal)])}
function help(){modal("CONTROLS","Choose a location on the city map. Gold encounter arrows advance the story; pawprints collect objects, the golden star saves, and the pale blue star opens the offering site. Other actions appear under Look around. Click NEXT, or press Space / Enter, to advance dialogue. Press 1, 2, or 3 for choices. The bag holds items, food and your guilt status. After learning about the offering site, offer unused objects at the highest tower. Objects cannot be collected twice after use. Use the EAT button beside Reedtail’s special grass in the bag during exploration. It opens optional conversations; you can stop at any time. CATS reveals biographies only after meeting them. Visit the cemetery to read memorials. Dialogue waits for you; NEXT first reveals the whole line. Combat: SCRATCH deals 14 damage. BITE deals 22 damage but exposes you to 5 extra damage if the opponent survives. GUARD reduces incoming damage. Glowing stars save checkpoints; restore them after a defeat. Verbal encounters end when a meter fills or the last question is answered. Results are recorded in the bag. Cliffspring has a separate persuasion meter. Progress saves in this browser.")}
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
  }else if(s.mode==="result"){if([" ","Enter"].includes(e.key)&&acceptResult(s)){e.preventDefault();commit()}}else if(s.mode==="debate"){if(/^[1-3]$/.test(e.key)&&debateChoice(s,Number(e.key)-1)){e.preventDefault();commit()}else if([" ","Enter"].includes(e.key)&&!(document.activeElement instanceof HTMLButtonElement)&&debateNext(s)){e.preventDefault();commit()}}else if(e.key.toLowerCase()==="m"){if(s.mode==="map"){s.mode="location";commit()}else if(openMap(s))commit()}
});
render();
})(globalThis);
