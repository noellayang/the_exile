(function(root){
"use strict";
const D=root.EXILE_STORY;
const SAVE_KEY="the-exile-v1";
const MAX_ACTIONS=2;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function newState(){
  return {version:1,mode:"scene",node:"intro",line:0,day:1,actions:MAX_ACTIONS,hunger:48,health:82,reputation:45,supplies:5,bonds:Object.fromEntries(Object.keys(D.cats).map(x=>[x,0])),artifacts:[],flags:{},visited:[],history:[],notices:[],campUsed:[],ending:null}
}
function eligible(state,req){
  if(!req)return true;
  if(req.minSupplies!==undefined&&state.supplies<req.minSupplies)return false;
  if(req.coalition)return coalition(state);
  return true;
}
function coalition(state){
  return state.artifacts.includes("key")&&state.artifacts.includes("tile")&&state.bonds.Coldsky>=1&&state.bonds.Cliffspring>=1&&state.bonds.Calderasnow>=1&&state.reputation>=40;
}
function apply(state,effect={}){
  for(const key of ["hunger","health","reputation","supplies"]){
    if(key in effect)state[key]=clamp(state[key]+effect[key],0,key==="supplies"?30:100);
  }
  for(const [cat,change] of Object.entries(effect.bond||{}))state.bonds[cat]=clamp(state.bonds[cat]+change,-5,5);
  for(const item of effect.artifact||[])if(!state.artifacts.includes(item)){state.artifacts.push(item);state.notices.push("Collected: "+D.artifacts[item].name)}
  Object.assign(state.flags,effect.flags||{});
}
function goto(state,node){
  if(node==="HUB"){state.mode="hub";state.node=null;state.line=0;return}
  if(node==="END"){state.mode="ending";state.ending=state.flags.decision;state.node=null;state.line=0;return}
  if(!D.scenes[node])throw Error("Unknown scene: "+node);
  state.mode="scene";state.node=node;state.line=0;
}
function advance(state,index=null){
  if(state.mode!=="scene")return false;
  const scene=D.scenes[state.node];
  if(state.line<scene.lines.length-1){if(index!==null)return false;state.line++;return true}
  if(scene.choices.length){
    if(!Number.isInteger(index)||!scene.choices[index]||!eligible(state,scene.choices[index].requires))return false;
    const choice=scene.choices[index];state.history.push({day:state.day,place:D.places[scene.place].name,text:choice.label});
    apply(state,choice.effect);goto(state,choice.to);return true;
  }
  if(!scene.next)return false;goto(state,scene.next);return true;
}
function visit(state,id){
  if(state.mode!=="hub"||state.actions<1||state.visited.includes(id))return false;
  const location=D.locations.find(l=>l.id===id);
  if(!location)return false;
  state.actions--;state.visited.push(id);apply(state,{hunger:7});if(state.hunger>=80){apply(state,{health:-8});state.notices.push("The outing took a toll on your health.")}goto(state,location.node);return true;
}
const campActions={
 forage:{label:"Hunt in the courtyard",description:"+2 rations · +8 hunger",effect:{supplies:2,hunger:8}},
 rest:{label:"Rest under the ferns",description:"−9 hunger · +15 health",effect:{hunger:-9,health:15}},
 share:{label:"Add prey to the shared pile",description:"−1 ration · +8 reputation",effect:{supplies:-1,reputation:8},requires:{minSupplies:1}},
 eat:{label:"Eat a ration",description:"−1 ration · −28 hunger",effect:{supplies:-1,hunger:-28},requires:{minSupplies:1}}
};
function camp(state,id){
  const action=campActions[id];
  if(!action||state.mode!=="hub"||state.actions<1||state.campUsed.includes(id)||!eligible(state,action.requires))return false;
  state.actions--;state.campUsed.push(id);apply(state,action.effect);state.notices.push(action.label);return true;
}
function endDay(state){
  if(state.mode!=="hub")return false;
  if(state.day===3){goto(state,"finale");return true}
  if(state.supplies>=2){apply(state,{supplies:-2,hunger:-12});state.notices.push("The colony ate from the shared pile.")}
  else {apply(state,{supplies:-state.supplies,hunger:20,reputation:-5});state.notices.push("There wasn't enough prey to go around.")}
  if(state.hunger>=75){apply(state,{health:-15});state.notices.push("Hunger is taking its toll.")}
  if(state.health<25)state.notices.push("You're exhausted. Rest or find Reedtail if you can.");
  state.day++;state.actions=MAX_ACTIONS;state.campUsed=[];goto(state,"day"+state.day);return true;
}
function validState(s){
  return !!s&&s.version===1&&["scene","hub","ending"].includes(s.mode)&&Number.isInteger(s.day)&&s.day>=1&&s.day<=3&&Number.isInteger(s.actions)&&s.actions>=0&&s.actions<=MAX_ACTIONS&&["hunger","health","reputation","supplies"].every(k=>Number.isFinite(s[k])&&s[k]>=0&&s[k]<=(k==="supplies"?30:100))&&
    s.bonds&&Object.keys(D.cats).every(k=>Number.isFinite(s.bonds[k]))&&s.flags&&typeof s.flags==="object"&&Array.isArray(s.artifacts)&&s.artifacts.every(k=>D.artifacts[k])&&Array.isArray(s.visited)&&Array.isArray(s.history)&&Array.isArray(s.notices)&&Array.isArray(s.campUsed)&&
    (s.mode!=="scene"||(D.scenes[s.node]&&Number.isInteger(s.line)&&s.line>=0&&s.line<D.scenes[s.node].lines.length))&&(s.mode!=="ending"||!!D.endings[s.ending]);
}
const engine={newState,eligible,coalition,apply,goto,advance,visit,camp,endDay,validState,campActions};
root.EXILE_ENGINE=engine;
if(typeof document==="undefined")return;
const $=id=>document.getElementById(id);
let state=null;
let stored=null;
let screen="title";
let toastTimer;
let storageOK=true;
try{const data=localStorage.getItem(SAVE_KEY);if(data){const parsed=JSON.parse(data);if(validState(parsed))stored=parsed}}catch{storageOK=false}
function save(){
  if(!state)return;
  try{localStorage.setItem(SAVE_KEY,JSON.stringify(state));stored=state;storageOK=true}catch{storageOK=false}
  $("save-status").textContent=storageOK?"Saved on this device":"Saving unavailable · keep this tab open";
}
function el(tag,cls,text){
  const node=document.createElement(tag);
  if(cls)node.className=cls;
  if(text!==undefined)node.textContent=text;
  return node;
}
function button(text,fn,cls="",disabled=false){
  const b=el("button",cls,text);b.type="button";b.disabled=disabled;b.addEventListener("click",fn);return b;
}
function bg(place){
  const image=el("img","bg");image.alt="";image.addEventListener("error",()=>image.remove(),{once:true});image.addEventListener("load",()=>{if(image.naturalWidth<=1&&image.naturalHeight<=1)image.remove()},{once:true});image.src="assets/backgrounds/"+place.image;return image;
}
function toast(message){
  if(!message)return;
  document.querySelector(".toast")?.remove();clearTimeout(toastTimer);
  const t=el("div","toast",message);t.setAttribute("role","status");document.body.append(t);toastTimer=setTimeout(()=>t.remove(),4200);
}
function commit(){
  const notices=state.notices.splice(0);
  save();render();if(notices.length)toast(notices.join(" • "));
}
function start(){
  state=newState();screen="game";closeDialog();commit();
}
function resume(){
  if(!stored)return;state=stored;screen="game";closeDialog();render();
}
function title(){
  const section=el("section","title-screen");section.append(bg(D.places.title));
  const content=el("div","title-content");content.append(el("div","kicker","An original feline narrative adventure"));
  const h=el("h1");h.append("The ",el("em","","Exile"));content.append(h);
  content.append(el("p","","You left your home with nothing but the memory of a gate. A hundred winters after the humans vanished, the city has learned to survive without them. It has not learned to live without secrets."));
  const actions=el("div","title-actions");
  if(stored)actions.append(button("Continue story",resume,"primary"));
  actions.append(button(stored?"New story":"Begin the story",()=>{if(stored)confirmNew();else start()},stored?"":"primary"));
  content.append(actions,el("p","small","Choice-driven narrative • Three days • Four endings"));
  section.append(content);return section;
}
function landscape(placeId,speaker="",subtitle=""){
  const place=D.places[placeId];const section=el("div","landscape "+place.tone);section.append(bg(place));
  const label=el("div","scene-label");label.append(el("div","kicker","Day "+state.day+" / "+(state.day===1?"The stranger":state.day===2?"The waterline":"The reckoning")),el("h1","",place.name),el("p","",subtitle||place.subtitle));section.append(label);
  if(D.cats[speaker]){
    const fig=el("figure","portrait");const img=el("img");img.src="assets/cats/"+speaker+".jpg";img.alt=speaker;fig.append(img,el("figcaption","",speaker+" · "+D.cats[speaker].clan));section.append(fig);
  }
  return section;
}
function meter(label,value,kind,display){
  const item=el("div","meter");const head=el("div","meter-label");head.append(el("span","",label),el("span","",display||value+" / 100"));const track=el("div","track");track.setAttribute("role","meter");track.setAttribute("aria-label",label);track.setAttribute("aria-valuemin","0");track.setAttribute("aria-valuemax","100");track.setAttribute("aria-valuenow",value);const fill=el("div","fill "+kind);fill.style.width=value+"%";track.append(fill);item.append(head,track);return item;
}
function sidebar(){
  const side=el("aside","sidebar");const condition=el("section","panel");condition.append(el("h2","","Condition"),meter("Hunger",state.hunger,"hunger"),meter("Health",state.health,"health"),meter("Reputation",state.reputation,"reputation"));
  condition.append(el("p","small","Higher hunger is worse. Rest or eat to recover; hunger and low supplies cost health and standing."));
  const supplies=el("section","panel");supplies.append(el("h2","","Camp"),pair("Shared rations",String(state.supplies)),pair("Outings left",state.actions+" / "+MAX_ACTIONS),pair("Day",state.day+" / 3"),el("p","small","Two rations feed the camp at night. Each outing or camp action uses one opportunity."));
  const bonds=el("section","panel");bonds.append(el("h2","","Relationships"));
  for(const cat of Object.keys(D.cats)){
    const v=state.bonds[cat];const label=v>=3?"Close":v>0?"Friendly":v<0?"Wary":"Neutral";
    const row=pair(cat,label);row.lastChild.className="bond"+(v<0?" negative":"");bonds.append(row);
  }
  side.append(condition,supplies,bonds);return side;
}
function pair(a,b){const row=el("div","pair");row.append(el("span","",a),el("span","",b));return row}
function sceneView(){
  const data=D.scenes[state.node],line=data.lines[state.line];const section=el("article","scene");section.append(landscape(data.place,line.speaker));
  const box=el("div","dialogue");const progress=el("div","progressline");progress.setAttribute("aria-label","Line "+(state.line+1)+" of "+data.lines.length);
  data.lines.forEach((_,i)=>progress.append(el("i",i<=state.line?"active":"")));box.append(progress);
  const live=el("div");live.setAttribute("aria-live","polite");live.append(el("div","speaker",line.speaker||"Narration"),el("p","line"+(!line.speaker?" narration":""),line.text));box.append(live);
  if(state.line===data.lines.length-1&&data.choices.length){
    const choices=el("div","choices");data.choices.forEach((choice,i)=>{
      const ok=eligible(state,choice.requires);const b=button("",()=>{if(advance(state,i))commit()},"",!ok);b.append(el("span","",String(i+1).padStart(2,"0")),el("span","",choice.label+(!ok?(choice.requires.coalition?" (requires allies, route and key)":" (not enough rations)"):"")));choices.append(b);
    });box.append(choices);
  }else{const row=el("div","continue");row.append(button("Continue →",()=>{if(advance(state))commit()}));box.append(row)}
  section.append(box);return section;
}
function hubView(){
  const section=el("article","scene");section.append(landscape("glass","","Choose where to spend the day"));
  const box=el("div","hub");box.append(el("div","kicker","Glassclan · Free time"),el("h2","","Where will you go?"),el("p","small",state.day===3?"Nightfall is coming. Find allies, gather what you need, or return to the sluice.": "Explore a ruin, meet someone new, or help the camp. You have "+state.actions+" opportunities remaining."));
  if(state.health<25||state.hunger>=75)box.append(el("div","notice","You're worn down. Eating or resting is worth an outing."));
  const map=el("div","map");
  for(const loc of D.locations){
    const place=D.places[loc.id];const visited=state.visited.includes(loc.id);const b=button("",()=>{if(visit(state,loc.id))commit()},"location",visited||state.actions<1);
    b.append(bg(place),el("span","state",visited?"Visited":"1 outing"),el("strong","",place.name),el("small","",loc.desc));map.append(b)
  }
  box.append(map,el("h3","","Camp tasks"));
  const actions=el("div","camp-actions");
  for(const [id,action] of Object.entries(campActions)){
    const b=button("",()=>{if(camp(state,id))commit()},"",state.actions<1||state.campUsed.includes(id)||!eligible(state,action.requires));b.append(el("strong","",action.label),el("div","small",action.description));actions.append(b)
  }
  box.append(actions);
  if(state.day===3)box.append(el("p","small",coalition(state)?"You have the key, a safe route and allies. The bypass is a possible alternative.":"A third way may be possible with Rustclan's key, Towerclan's route and friendly cats in all three neighbouring clans."));
  box.append(button(state.day===3?"Go to the sluice →":"End the day →",()=>{
    if(state.actions>0){openDialog("Leave for now?",el("p","","You have unused opportunities. You can continue exploring or move on."),[button("Move on",()=>{closeDialog();if(endDay(state))commit()},"primary"),button("Keep exploring",closeDialog)]);}
    else if(endDay(state))commit()
  },"end-day"));section.append(box);return section;
}
function endingView(){
  const e=D.endings[state.ending];const section=el("article","scene");section.append(landscape(e.place,"","The aftermath"));
  const box=el("div","ending");box.append(el("span","kicker","An ending"),el("h1","",e.title),el("p","",e.text));
  let extra="";
  if(state.ending==="evacuate"){extra=(state.artifacts.includes("tile")||state.bonds.Cliffspring>=1)?"Towerclan's route helps the families reach dry rooftops before the glass bursts.":"The climb out is slow without a marked route. Several cats have to double back for the elders."}
  if(state.ending==="return")extra=state.bonds.Littlefall>=2?"Littlefall walks part of the way with you. At the boundary, the deputy gives you the last of the dried prey.":"You travel alone. The road feels longer going back.";
  if(state.ending==="revenge"&&state.bonds.Acornburr>=2&&state.visited.includes("school"))extra="You find Spoonclaw in your thoughts more often than the gate. You wonder whether Acornburr ever found another one.";
  if(state.ending==="bypass")extra="Reedtail sends roots to the eastern bank, and Calderasnow sends a second key. Coldsky insists on writing the terms on a tile nobody can lose.";
  if(extra)box.append(el("p","",extra));
  if(state.health<30)box.append(el("p","","Your paws are raw, and you need several days before you can travel far again. The body has its own account of the last three days."));
  box.append(el("p","summary","You explored "+state.visited.length+" of "+D.locations.length+" locations, found "+state.artifacts.length+" artifacts and ended with "+state.reputation+" reputation."),button("Read your journal",showJournal),button("Return to title",()=>{screen="title";render()},"primary"));section.append(box);return section;
}
function render(){
  const main=$("main");main.replaceChildren();$("journal-btn").disabled=screen==="title";$("journal-count").textContent=state&&screen==="game"?"· "+state.artifacts.length:"";
  if(screen==="title"){main.append(title());return}
  const grid=el("div","scene-grid");grid.append(state.mode==="scene"?sceneView():state.mode==="hub"?hubView():endingView(),sidebar());main.append(grid);
  main.focus({preventScroll:true});
}
function openDialog(title,body,actions=[]){
  $("dialog-title").textContent=title;const target=$("dialog-body");target.replaceChildren(body);
  if(actions.length){const group=el("div","menu-list");group.append(...actions);target.append(group)}
  if(!$("overlay").open)$("overlay").showModal();
}
function closeDialog(){if($("overlay").open)$("overlay").close()}
function showJournal(){
  if(!state)return;
  const body=el("div");body.append(el("h3","","Artifacts"));
  if(!state.artifacts.length)body.append(el("p","small","Nothing collected yet."));
  for(const id of state.artifacts){const entry=el("div","journal-entry");entry.append(el("h3","",D.artifacts[id].name),el("p","",D.artifacts[id].detail));body.append(entry)}
  body.append(el("h3","","Cats you've met"));
  for(const [cat,info] of Object.entries(D.cats)){if(!["Kestralstar","Littlefall","Acornburr","Reedtail"].includes(cat)&&!state.visited.includes({Coldsky:"rail",Cliffspring:"tower",Calderasnow:"rust"}[cat]))continue;const row=el("div","journal-entry");row.append(el("h3","",cat),el("div","clan",info.clan+" · "+info.role),el("p","",info.bio));body.append(row)}
  body.append(el("h3","","Your choices"));
  if(!state.history.length)body.append(el("p","small","Your story is just beginning."));
  for(const h of state.history){const row=el("div","journal-entry");row.append(el("div","clan","Day "+h.day+" · "+h.place),el("p","",h.text));body.append(row)}
  openDialog("Journal",body);
}
function confirmNew(){openDialog("Start over?",el("p","","Starting a new story replaces your existing local save."),[button("Start new story",start,"primary"),button("Cancel",closeDialog)])}
function menu(){
  const body=el("p","small",state?"Your progress is saved automatically in this browser. There is no online account.":"A story of exile, memory and what a home costs.");
  const options=[];
  if(screen==="game")options.push(button("Return to story",closeDialog),button("Return to title",()=>{closeDialog();screen="title";render()}));
  options.push(button("New story",()=>stored?confirmNew():start()),button("How to play",()=>{
    const help=el("div");help.append(el("p","","Read the story and choose responses. Your relationships and reputation influence what you can do at the end. Each day you may visit two locations or perform camp tasks. Locations have unique encounters and can only be visited once."),el("p","","Hunger is worse when high. Shared rations sustain the camp overnight. You can continue even if your condition is poor, but choosing to support the camp builds trust. The journal records what you find and decide."),el("p","","Use Continue or Space to advance dialogue; use number keys for available choices. All progress saves locally. Missing background art uses built-in colours."));openDialog("How to play",help)
  }));openDialog("Menu",body,options);
}
$("menu-btn").addEventListener("click",menu);$("journal-btn").addEventListener("click",showJournal);$("close-dialog").addEventListener("click",closeDialog);
$("home-link").addEventListener("click",e=>{e.preventDefault();screen="title";render()});
document.addEventListener("keydown",event=>{
  if(screen!=="game"||!state||state.mode!=="scene"||$("overlay").open||event.repeat||event.altKey||event.ctrlKey||event.metaKey)return;
  if(event.target instanceof HTMLElement&&["BUTTON","A","INPUT","TEXTAREA","SELECT"].includes(event.target.tagName))return;
  if(event.key===" "){event.preventDefault();if(advance(state))commit()}
  else if(/^[1-9]$/.test(event.key)){if(advance(state,Number(event.key)-1)){event.preventDefault();commit()}}
});
render();$("save-status").textContent=storageOK?"Local save enabled":"Local save unavailable";
})(typeof globalThis!=="undefined"?globalThis:window);
