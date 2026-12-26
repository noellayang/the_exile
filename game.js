(function(root){
"use strict";
const D=root.EXILE_STORY,SAVE="the-exile-v3";
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const isAlive=(s,cat)=>!s.deaths.includes(cat);
const bond=(s,cat)=>s.bonds[cat]||0;
const coalition=s=>["glassSupport","railSupport","rustSupport","roofSupport"].every(x=>s.flags[x])&&!s.deaths.includes("Kestralstar")&&!s.deaths.includes("Brassstar");
function stateNew(){return {version:3,mode:"dialogue",phase:"intro",place:"street",node:"intro",line:0,goal:"street",health:90,hunger:35,reputation:50,supplies:2,bonds:{},flags:{},items:[],met:[],deaths:[],history:[],rested:[],exposure:0,harm:0,companion:false,calWounded:false,flood:false,outcome:null,home:null,fight:null}}
function eligible(s,ch){
 const r=ch.req;if(!r)return true;
 return (!r.item||s.items.includes(r.item))&&(!r.alive||isAlive(s,r.alive))&&(!r.bond||bond(s,r.bond[0])>=r.bond[1])&&(!r.flag||s.flags[r.flag])&&(!r.coalition||coalition(s));
}
function add(s,id){if(!s.items.includes(id))s.items.push(id)}
function meet(s,name){if(D.cats[name]&&!s.met.includes(name))s.met.push(name)}
function kill(s,name){if(!s.deaths.includes(name))s.deaths.push(name);if(name==="Calderasnow")s.calWounded=false}
function discover(s){meet(s,D.scenes[s.node]?.lines[s.line]?.who)}
function effect(s,e={}){
 for(const k of ["hunger","health","reputation","supplies"])if(Number.isFinite(e[k]))s[k]=clamp(s[k]+e[k],0,k==="supplies"?9:100);
 for(const [cat,val] of Object.entries(e.bond||{}))s.bonds[cat]=clamp(bond(s,cat)+val,0,4);
 if(e.item)add(s,e.item);if(e.flag)s.flags[e.flag]=true;if(e.phase)s.phase=e.phase;if(e.goal)s.goal=e.goal;
 if(e.exposure)s.exposure+=e.exposure;if(e.harm)s.harm+=e.harm;if(e.companion)s.companion=true;if(e.kill)kill(s,e.kill);if(e.home)s.home=e.home;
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
 if(s.phase==="shrine"&&place==="shrine")return [{label:"Investigate the highest tower",node:isAlive(s,"Calderasnow")?"shrine_cal":"shrine_reed"}];
 if(s.phase==="tower"&&place==="camp")return [{label:"Meet Towerclan",node:"tower_intro"}];
 if(s.phase==="cliff"&&place==="crossing")return [{label:"Follow Cliffspring",node:"cliff_intro"}];
 if(s.phase==="little"&&place==="camp")return [{label:"Talk to Littlefall",node:"little_intro"}];
 if(s.phase==="politics"){
  if(place==="glass"&&!s.flags.glassDone&&!s.flags.glassSupport)return [{label:"Help the conservatory",node:"reed_politics"}];
  if(place==="rail"&&!s.flags.railDone&&!s.flags.railSupport)return [{label:"Speak with Coldsky",node:"rail_politics"}];
  if(place==="rust"&&!s.flags.rustDone&&!s.flags.rustSupport)return [{label:"Meet Rustclan's leader",node:"rust_politics"}];
  if(place==="crossing"&&!s.flags.roofDone&&!s.flags.roofSupport)return [{label:"Speak with Cliffspring",node:"cliff_politics"}];
  if(place==="cemetery"&&!s.flags.graveTalk)return [{label:"Sit with Littlefall",node:"grave_little"}];
  if(place==="camp")return [{label:"End the day (last chance to visit)",node:"final_intro"}]
 }
 if(s.phase==="final"&&place==="sluice")return [{label:"Find Littlefall",node:"secret"}];
 if(s.phase==="aftermath"&&place==="east")return [{label:"Decide your future",node:"departure"}];
 return [];
}
function objective(s){
 if(s.phase==="explore")return s.calWounded?"Calderasnow is injured. You may return to the garden or continue to Railclan.":s.flags.rustVisited?"Find Railclan.":s.goal==="glass"&&!s.flags.glassVisited?"Explore the conservatory.":"Explore the scrapyard.";
 if(s.phase==="politics")return "Visit the clans, help or exploit your friends. End the day at Towerclan when ready.";
 if(s.phase==="aftermath")return "Visit the changed city or cemetery. Decide your future at the east road.";
 return {intro:"Find shelter.",shrine:"Visit the highest tower.",tower:"Meet Towerclan.",cliff:"Follow Cliffspring over the roofs.",little:"Return to camp.",final:"Go to the spillway.",prison:"The door is locked."}[s.phase]||"";
}
function enter(s,place){if(s.mode!=="map"||!unlocked(s).includes(place))return false;if(s.place!==place){s.hunger=clamp(s.hunger+3,0,100);if(s.hunger>=85)s.health=clamp(s.health-5,1,100)}s.place=place;s.mode="location";return true}
function talk(s,index=0){if(s.mode!=="location")return false;const act=actions(s)[index];if(!act)return false;if(act.node==="rail_intro"&&s.calWounded){kill(s,"Calderasnow");scene(s,"rail_mourn");return true}scene(s,act.node);return true}
function openMap(s){if(s.mode!=="location"||s.phase==="prison")return false;map(s);return true}
function inspect(s){if(s.mode!=="location")return false;const pl=D.places[s.place];if(!pl?.item||s.items.includes(pl.item)||s.flood&&["glass","rust","rail"].includes(s.place)||s.place==="glass"&&!s.flags.glassVisited)return false;add(s,pl.item);return true}
function rest(s){if(s.mode!=="location"||s.place!=="camp"||s.rested.includes(s.phase))return false;s.rested.push(s.phase);effect(s,{health:15,hunger:-8});return true}
function eat(s){if(s.mode!=="location"||s.supplies<1)return false;effect(s,{supplies:-1,hunger:-25});return true}
function after(s,which){s.outcome=which;s.phase="aftermath";s.goal="east";map(s)}
function transition(s,target){
 if(!target.startsWith("@")){scene(s,target);return}
 switch(target){
 case "@map":
  if(s.node==="glass_done"){s.flags.glassVisited=true;if(!s.flags.rustVisited)s.goal="rust"}
  if(s.flags.glassSupport)s.flags.glassDone=true;if(s.flags.railSupport)s.flags.railDone=true;if(s.flags.rustSupport)s.flags.rustDone=true;if(s.flags.roofSupport)s.flags.roofDone=true;
  map(s);break;
 case "@fight":s.fight={player:50,enemy:52,turn:0,log:"Calderasnow blocks the border."};s.mode="fight";s.node=null;break;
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
 case "@peace":after(s,s.deaths.includes("Littlefall")?"tragedy":"peace");break;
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
 const f=s.fight;f.turn++;
 let dmg=move==="scratch"?14:move==="bite"?(f.turn%2?22:0):0;
 f.enemy=clamp(f.enemy-dmg,0,52);
 if(f.enemy===0){s.health=clamp(s.health-(50-f.player),1,100);s.fight=null;scene(s,"rust_win");return true}
 const enemy=move==="guard"?4:move==="bite"?15:10;
 f.player=clamp(f.player-enemy,0,50);
 f.log=move==="guard"?"You hold your ground. "+enemy+" damage.":(dmg?"You dealt "+dmg+" damage.":"Your bite missed.")+" Calderasnow retaliates: "+enemy+".";
 if(f.player===0){s.mode="dead";s.health=0;s.node=null}
 return true;
}
function background(s,place){
 if(s.flood){if(place==="rail")return "rail-flooded.jpg";if(place==="rust")return "scrap-flooded.jpg";if(place==="glass")return "glass-flooded.jpg";if(place==="sluice")return "sluice-flooded.jpg"}
 if(place==="camp"&&["little","politics","final","aftermath"].includes(s.phase))return "roof-night.jpg";
 if(place==="cemetery"&&["politics","final","aftermath"].includes(s.phase))return "cemetery-night.jpg";
 return D.places[place].image
}
function valid(s){return !!s&&s.version===3&&["map","location","dialogue","fight","dead","ending"].includes(s.mode)&&["intro","explore","shrine","tower","cliff","little","politics","final","aftermath","prison","ending"].includes(s.phase)&&!!D.places[s.place]&&Array.isArray(s.items)&&Array.isArray(s.met)&&Array.isArray(s.deaths)&&Array.isArray(s.history)&&Array.isArray(s.rested)&&s.flags&&s.bonds&&["health","hunger","reputation","supplies","exposure","harm"].every(k=>Number.isFinite(s[k]))&& (s.mode!=="dialogue"||(D.scenes[s.node]&&Number.isInteger(s.line)&&s.line>=0&&s.line<D.scenes[s.node].lines.length))&&(s.mode!=="fight"||(s.fight&&Number.isFinite(s.fight.player)&&Number.isFinite(s.fight.enemy)))&&(s.mode!=="ending"||!!D.endings[s.outcome])}
const E={stateNew,eligible,enter,openMap,talk,advance,inspect,rest,eat,valid,background,unlocked,actions,objective,fight,bond,coalition};root.EXILE_ENGINE=E;
if(typeof document==="undefined")return;
const $=id=>document.getElementById(id);
let saveData=null,s=null,atTitle=true,storage=true,timer;
try{const raw=localStorage.getItem(SAVE);if(raw){const parsed=JSON.parse(raw);if(valid(parsed))saveData=parsed}}catch{storage=false}
const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x};
function btn(label,handler,cls="",disabled=false){const x=el("button",cls,label);x.type="button";x.disabled=disabled;x.addEventListener("click",handler);return x}
function img(src,cls,alt=""){const x=el("img",cls);x.src=src;x.alt=alt;x.draggable=false;return x}
function save(){if(!s)return;saveData=s;try{localStorage.setItem(SAVE,JSON.stringify(s));storage=true}catch{storage=false}}
function commit(){save();render()}
function notify(text){$("notice").textContent=text;clearTimeout(timer);timer=setTimeout(()=>$("notice").textContent="",3000)}
function start(){s=stateNew();atTitle=false;closeModal();commit()}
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
  const actions=el("div","title-buttons");if(saveData)actions.append(btn("> CONTINUE",resume));actions.append(btn("> "+(saveData?"NEW STORY":"BEGIN"),()=>saveData?confirmNew():start()),btn("> CONTROLS",help));box.append(actions,el("p","content-note","Contains non-graphic character death and suicide."));content.append(box,el("span","title-caption","A story in the empty city"));return content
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
 box.append(el("p","speech-text"+(!l.who?" narration":""),l.text));
 if(choices){const list=el("div","choices");let number=0;d.choices.forEach((ch,i)=>{if(!eligible(s,ch))return;number++;const b=btn("",()=>{if(advance(s,i))commit()});b.append(el("span","choice-icon",String(number)+">"),el("span","",ch.text));list.append(b)});box.append(list)}
 else{const row=el("div","speech-actions");row.append(btn("NEXT >",()=>{if(advance(s))commit()}));box.append(row)}
 wrap.append(box);return wrap
}
function hp(label,value,max){const block=el("div","combat-hp");block.append(el("div","",label+"   "+value+"/"+max));const track=el("div","hp-track"),fill=el("div","hp-fill");fill.style.width=(100*value/max)+"%";track.append(fill);block.append(track);return block}
function fightView(){const w=sceneBase("rust");w.append(...character("Calderasnow"));const f=s.fight,top=el("div","combat-top");top.append(hp("YOU",f.player,50),hp("CALDERASNOW",f.enemy,52));w.append(top);const box=el("section","speech combat-panel");box.append(el("div","speaker","FIGHT"),el("p","speech-text",f.log));const row=el("div","combat-options");for(const [k,l] of [["scratch","SCRATCH"],["bite","BITE"],["guard","GUARD"]])row.append(btn(l,()=>{if(fight(s,k))commit()}));box.append(row);w.append(box);return w}
function deadView(){const w=el("div","death-screen");w.append(el("h1","","YOU DIED"),el("p","","The city has no place for the careless."),btn("RESTART",start),btn("TITLE",()=>{atTitle=true;render()}));return w}
function endingView(){
 const info=D.endings[s.outcome],wrap=sceneBase(s.outcome==="detained"?"prison":"east"),box=el("div","ending-box");
 box.append(el("h1","",info.title),el("p","",info.text));
 if(s.outcome!=="detained"){const home=s.home==="stay"?"You stay and try to repair what remains.":s.home==="return"?"You take the road east. The past is still there.":"You leave Saffron City behind.";box.append(el("p","",home));if(s.companion&&!s.deaths.includes("Calderasnow"))box.append(el("p","","Calderasnow walks beside you."));if(s.harm>0)box.append(el("small","","You used someone else's trust to get what you wanted."));}
 box.append(btn("CEMETERY",graves),btn("BIOGRAPHIES",bio),btn("TITLE",()=>{atTitle=true;render()}));wrap.append(box);return wrap;
}
function render(){
 $("stage").replaceChildren(atTitle?title():s.mode==="map"?mapView():s.mode==="location"?locationView():s.mode==="dialogue"?dialogueView():s.mode==="fight"?fightView():s.mode==="dead"?deadView():endingView());
 $("hud").hidden=atTitle||["ending","dead","fight"].includes(s?.mode);
 $("objective").textContent=atTitle?"":objective(s);
 $("map-btn").disabled=!!s&&(s.mode==="dialogue"||s.phase==="prison");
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
 if(name==="Littlefall"&&s.flags.graveTalk)info.append(el("p","","Darkmoon was his older littermate."));
 if(s.deaths.includes(name))info.append(el("p","bio-dead","Deceased"));
 else if(bond(s,name)>=3)info.append(el("p","bio-close","Close friend"));
 card.append(info);body.append(card)}
 modal("CAT BIOGRAPHIES",body)
}
function bag(){
 if(!s)return;const body=el("div");body.append(stat("Hunger",s.hunger+"/100"),stat("Health",s.health+"/100"),stat("Rations",s.supplies));
 if(s.mode==="location")body.append(btn("Eat ration",()=>{if(eat(s)){commit();bag();notify("You ate a ration.")}},"",s.supplies<1));
 body.append(el("h3","","Found objects"));if(!s.items.length)body.append(el("p","","Nothing yet."));s.items.forEach(id=>body.append(el("p","","- "+D.artifacts[id])));
 body.append(btn("CAT BIOGRAPHIES",bio));modal("BAG",body)
}
function confirmNew(){modal("NEW STORY","Replace your current save?",[btn("YES",start),btn("NO",closeModal)])}
function help(){modal("CONTROLS","Click a marked location on the city map, then TALK or LOOK. Click NEXT, or press Space / Enter, to advance dialogue. Press 1, 2, or 3 for choices. The bag holds items and food. CATS reveals biographies only after meeting them. Visit the cemetery to read memorials. Progress saves in this browser.")}
function menu(){modal("MENU",storage?"Your story saves on this device.":"Local saving is unavailable. Keep this tab open.",[btn("RESUME",closeModal),btn("TITLE",()=>{closeModal();atTitle=true;render()}),btn("NEW STORY",()=>saveData?confirmNew():start()),btn("CONTROLS",help)])}
$("map-btn").addEventListener("click",()=>{if(!s)return;if(s.mode==="map"){s.mode="location";commit()}else if(openMap(s))commit()});
$("journal-btn").addEventListener("click",bag);$("bio-btn").addEventListener("click",bio);$("menu-btn").addEventListener("click",menu);$("close-modal").addEventListener("click",closeModal);
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){if(!$("modal").hidden){closeModal();return}if(!atTitle)menu();return}
  if(atTitle||!s||!$("modal").hidden||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
  if(s.mode==="dialogue"){
    if(/^[1-9]$/.test(e.key)){const d=D.scenes[s.node],idx=d.choices.map((c,i)=>eligible(s,c)?i:-1).filter(i=>i>=0)[Number(e.key)-1];if(idx!==undefined&&advance(s,idx)){e.preventDefault();commit()}}
    else if([" ","Enter"].includes(e.key)&&!(document.activeElement instanceof HTMLButtonElement)){if(advance(s)){e.preventDefault();commit()}}
  }else if(e.key.toLowerCase()==="m"){if(s.mode==="map"){s.mode="location";commit()}else if(openMap(s))commit()}
});
render();
})(globalThis);
