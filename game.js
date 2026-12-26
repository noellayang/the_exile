(function(root){
"use strict";
const D=root.EXILE_STORY, SAVE="the-exile-v2";
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const visitedRoutes=(s)=>D.route.slice(0,s.step+1).filter(r=>!r.when||s.close).map(r=>r.place);
const current=s=>D.route[s.step];
const stateNew=()=>({version:2,mode:"location",step:0,place:"street",node:null,line:0,bond:0,hunger:28,health:90,reputation:50,supplies:4,items:[],known:[],history:[],rested:[],close:false,rescue:false,outcome:null,public:false,home:null,deaths:[]});
function eligible(s,ch){
  if(ch.effect?.rescue&&!s.items.includes("rope"))return false;
  if(ch.effect?.supplies<0&&s.supplies<-ch.effect.supplies)return false;
  return true;
}
function add(s,id){if(!s.items.includes(id))s.items.push(id)}
function effect(s,e={}){
  for(const k of ["bond","hunger","health","reputation","supplies"])
    if(Number.isFinite(e[k]))s[k]=clamp(s[k]+e[k],0,k==="bond"?4:k==="supplies"?9:100);
  if(e.artifact)add(s,e.artifact);
  if(e.rescue)s.rescue=true;
  if(e.asked)s.asked=true;
  if(e.public)s.public=true;
  if(e.home)s.home=e.home;
}
function enter(s,place){
  if(s.mode!=="map"||!visitedRoutes(s).includes(place))return false;
  if(s.place!==place){s.hunger=clamp(s.hunger+4,0,100);if(s.hunger>=80)s.health=clamp(s.health-5,0,100)}
  s.place=place;s.mode="location";if(!s.known.includes(place))s.known.push(place);return true
}
function scene(s,node){
  if(!D.scenes[node])throw Error("Unknown scene "+node);
  s.mode="dialogue";s.node=node;s.line=0;
}
function talk(s){
  if(s.mode!=="location"||s.place!==current(s).place)return false;
  const key=current(s).node;
  if(key==="aftermath")scene(s,s.outcome==="stop"?"aftermath_dry":"aftermath_flood");
  else if(key==="reckoning")scene(s,s.outcome==="stop"?"reckoning_dry":"reckoning_flood");
  else scene(s,key);
  return true
}
function nextRoute(s){
  s.step++;if(s.step===8&&!s.close)s.step++;
  if(s.step>=D.route.length)throw Error("Route overflow");
  s.mode="map";s.node=null;s.line=0;
}
function flood(s){
  s.outcome=s.rescue?"floodSaved":"floodLost";
  if(!s.rescue&&!s.deaths.includes("Coldsky"))s.deaths.push("Coldsky");
  s.step=9;s.mode="map";s.node=null;s.line=0;
}
function transition(s,target){
  switch(target){
    case "NEXT":nextRoute(s);break;
    case "CHECK":if(s.bond>=3&&s.asked){s.close=true;nextRoute(s)}else scene(s,"confide_locked");break;
    case "FLOOD":flood(s);break;
    case "DRY":s.outcome="stop";if(!s.deaths.includes("Littlefall"))s.deaths.push("Littlefall");s.step=9;s.mode="map";s.node=null;s.line=0;break;
    case "FLOOD_BRANCH":scene(s,s.rescue?"flood_saved":"flood_lost");break;
    case "RECKON_BRANCH":scene(s,s.close?"reckoning_known":"reckoning_unknown");break;
    case "END":s.mode="ending";s.node=null;s.line=0;break;
    default:scene(s,target);
  }
}
function advance(s,i=null){
  if(s.mode!=="dialogue")return false;
  const d=D.scenes[s.node];
  if(s.line<d.lines.length-1){if(i!==null)return false;s.line++;return true}
  if(d.choices.length){
    if(!Number.isInteger(i)||!d.choices[i]||!eligible(s,d.choices[i]))return false;
    const ch=d.choices[i];s.history.push(ch.text);effect(s,ch.effect);transition(s,ch.to);return true
  }
  if(!d.next)return false;
  transition(s,d.next);return true;
}
function openMap(s){if(s.mode!=="location")return false;s.mode="map";return true}
function inspect(s){if(s.mode!=="location")return false;const pl=D.places[s.place];if(s.items.includes(pl.item))return false;add(s,pl.item);return true}
function rest(s){if(s.mode!=="location"||s.place!=="camp"||s.rested.includes(s.step))return false;s.rested.push(s.step);effect(s,{health:15,hunger:-8});return true}
function eat(s){if(s.mode!=="location"||s.supplies<1)return false;effect(s,{supplies:-1,hunger:-27});return true}
function valid(s){
  return !!s&&s.version===2&&["map","location","dialogue","ending"].includes(s.mode)&&Number.isInteger(s.step)&&s.step>=0&&s.step<D.route.length&&!!D.places[s.place]&&
    ["bond","hunger","health","reputation","supplies"].every(k=>Number.isFinite(s[k])&&s[k]>=0&&s[k]<=(k==="bond"?4:k==="supplies"?9:100))&&["items","known","history","rested","deaths"].every(k=>Array.isArray(s[k]))&&
    s.items.every(x=>D.artifacts[x])&&s.deaths.every(x=>D.cats[x])&&(!s.outcome||D.endings[s.outcome])&&(s.mode!=="dialogue"||(D.scenes[s.node]&&Number.isInteger(s.line)&&s.line>=0&&s.line<D.scenes[s.node].lines.length))&&
    (s.mode!=="ending"&&(s.home===null||["stay","return","wander"].includes(s.home))||s.mode==="ending"&&!!D.endings[s.outcome]&&["stay","return","wander"].includes(s.home));
}
function background(s,place){if(s.outcome&&s.outcome!=="stop"){if(place==="rail")return "rail-flooded.jpg";if(place==="sluice")return "sluice-flooded.jpg"}if(place==="camp"&&(s.step===7||s.step===8))return "roof-night.jpg";return D.places[place].image}
const E={stateNew,eligible,enter,openMap,talk,advance,inspect,rest,eat,valid,background,current,visitedRoutes};
root.EXILE_ENGINE=E;
if(typeof document==="undefined")return;
const $=id=>document.getElementById(id);
let saveData=null,s=null,atTitle=true,storage=true,timer;
const portraitCache=new Map();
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
  if(!D.cats[name])return [];
  const cls="character"+(idle?" idle":"");
  if(portraitCache.has(name))return [img(portraitCache.get(name),cls+" cutout",name)];
  const original=img("assets/cats/"+name+".jpg",cls,name);
  // Render the original JPEG as a sprite: remove only edge-connected white
  // canvas pixels, leaving the original illustration and files unchanged.
  // The embedded bytes make this possible when opened directly from file://.
  const data=root.EXILE_PORTRAITS?.[name];
  if(data&&typeof Image!=="undefined"){
    const source=new Image();
    source.onload=()=>{
      if(!original.isConnected)return;
      try{
        const canvas=document.createElement("canvas"),scale=Math.min(1,760/Math.max(source.width,source.height));
        canvas.width=Math.round(source.width*scale);canvas.height=Math.round(source.height*scale);
        const ctx=canvas.getContext("2d",{willReadFrequently:true});if(!ctx)return;
        ctx.drawImage(source,0,0,canvas.width,canvas.height);
        const frame=ctx.getImageData(0,0,canvas.width,canvas.height),pixels=frame.data,w=canvas.width,h=canvas.height;
        const seen=new Uint8Array(w*h),queue=new Int32Array(w*h);let head=0,tail=0;
        function addPixel(i){if(i<0||i>=w*h||seen[i])return;seen[i]=1;const j=i*4;if(Math.min(pixels[j],pixels[j+1],pixels[j+2])<217||Math.max(pixels[j],pixels[j+1],pixels[j+2])-Math.min(pixels[j],pixels[j+1],pixels[j+2])>20)return;queue[tail++]=i}
        for(let x=0;x<w;x++){addPixel(x);addPixel((h-1)*w+x)}
        for(let y=0;y<h;y++){addPixel(y*w);addPixel(y*w+w-1)}
        while(head<tail){const i=queue[head++],x=i%w;pixels[i*4+3]=0;if(x>0)addPixel(i-1);if(x<w-1)addPixel(i+1);addPixel(i-w);addPixel(i+w)}
        ctx.putImageData(frame,0,0);const sprite=canvas.toDataURL("image/png");portraitCache.set(name,sprite);original.replaceWith(img(sprite,cls+" cutout",name));
      }catch{/* Original blend-mode image remains visible if canvas is restricted. */}
    };
    source.src=data;
  }
  return [el("div","character-glow"),original]
}
function title(){
  const content=el("div");content.append(backdrop("title-city.jpg"),el("div","scene-shade"));
  const box=el("section","title-panel");box.append(el("h1","","THE EXILE"),el("p","","A hundred winters after the humans left."));
  const actions=el("div","title-buttons");if(saveData)actions.append(btn("> CONTINUE",resume));actions.append(btn("> "+(saveData?"NEW STORY":"BEGIN"),()=>saveData?confirmNew():start()),btn("> CONTROLS",help));box.append(actions);content.append(box,el("span","title-caption","A story in the empty city"));return content
}
function sceneBase(place){const wrapper=el("div");wrapper.append(backdrop(background(s,place)),el("div","scene-shade"),el("div","location-label",D.places[place].name),player());return wrapper}
const actorByStep=["Littlefall","Kestralstar","Cliffspring","Reedtail","Coldsky","Acornburr","Calderasnow","Littlefall","Littlefall","Reedtail","Kestralstar",null];
function locationView(){
  const wrapper=sceneBase(s.place);
  const r=current(s),active=r.place===s.place;
  if(active)wrapper.append(...character(actorByStep[s.step],true));
  if(active)wrapper.append(btn((s.step===11?"[ DECIDE ] ":"[ TALK ] ")+r.talk,()=>{if(talk(s))commit()},"hotspot talk"));
  const pl=D.places[s.place];
  if(!s.items.includes(pl.item))wrapper.append(btn("[ LOOK ] "+pl.inspect,()=>{if(inspect(s)){commit();notify(pl.inspectText)}},"hotspot inspect"));
  if(s.place==="camp"&&!s.rested.includes(s.step))wrapper.append(btn("[ REST ]",()=>{if(rest(s)){commit();notify("You rested. Health +15.")}},"hotspot camp"));
  wrapper.append(btn("[ OPEN CITY MAP ]",()=>{if(openMap(s))commit()},"hotspot travel"));return wrapper;
}
function mapView(){
  const wrap=el("section","map-screen");wrap.append(el("h1","map-title","CITY MAP"));
  const map=el("div","map-layout");map.append(backdrop("city-map.jpg"));
  const allowed=visitedRoutes(s);
  Object.entries(D.places).forEach(([id,pl])=>{
    const active=current(s).place===id,unlocked=allowed.includes(id);
    const status=active?"* ":!unlocked?"? ":"";
    const b=btn(status+pl.name,()=>{if(enter(s,id))commit()},"map-point"+(active?" active":!unlocked?" locked":id===s.place?" current":""),!unlocked);
    b.style.left=pl.point[0]+"%";b.style.top=pl.point[1]+"%";b.setAttribute("aria-label",pl.name+(active?", current objective":!unlocked?", locked":""));map.append(b)
  });
  wrap.append(map,el("p","map-legend","* Your next stop    ? Not yet accessible.    Revisit unlocked areas."));return wrap
}
function dialogueView(){
  const d=D.scenes[s.node],l=d.lines[s.line];const wrap=sceneBase(s.place);
  // Keep the last speaking cat in the scene when the player replies.
  let shown=l.who;
  if(!D.cats[shown]){for(let i=s.line-1;i>=0;i--){if(D.cats[d.lines[i].who]){shown=d.lines[i].who;break}}}
  if(D.cats[shown]&&!s.deaths.includes(shown))wrap.append(...character(shown));
  const choices=s.line===d.lines.length-1&&d.choices.length>0;
  const box=el("section","speech"+(choices?" has-choices":""));box.setAttribute("aria-live","polite");
  if(l.who){const name=el("div","speaker",l.who==="You"?"YOU":l.who.toUpperCase());name.style.color=D.cats[l.who]?.color||"#e3dfb9";box.append(name)}
  box.append(el("p","speech-text"+(!l.who?" narration":""),l.text));
  if(choices){
    const list=el("div","choices");
    d.choices.forEach((ch,i)=>{const ok=eligible(s,ch);const b=btn("",()=>{if(advance(s,i))commit()},"",!ok);b.append(el("span","choice-icon",String(i+1)+">"),el("span","",ch.text+(!ok?(ch.effect.rescue?" [need the line]":" [need food]"):"")));list.append(b)});
    box.append(list)
  }else{const row=el("div","speech-actions");row.append(btn("NEXT >",()=>{if(advance(s))commit()}));box.append(row)}
  wrap.append(box);return wrap
}
function endingView(){
  const info=D.endings[s.outcome];const wrap=sceneBase("east");const box=el("div","ending-box");
  box.append(el("h1","",info.title),el("p","",info.text));
  const home=s.home==="stay"?"You go back up the rooftops. There are nests to move, and cats who need somewhere to sleep.":s.home==="return"?"You take the east road. You don't know what you'll find at the end, but you stop making up answers before you get there.":"You leave the city before sunrise. You don't know where you're going. For once, that is all right.";
  box.append(el("p","",home));
  if(s.public)box.append(el("small","","The survivors know what happened at the spillway."));
  if(s.deaths.length)box.append(el("small","","Lost: "+s.deaths.join(", ")));
  box.append(btn("VIEW BAG",bag),btn("TITLE",()=>{atTitle=true;render()}));wrap.append(box);return wrap;
}
function render(){
  $("stage").replaceChildren(atTitle?title():s.mode==="map"?mapView():s.mode==="location"?locationView():s.mode==="dialogue"?dialogueView():endingView());
  $("hud").hidden=atTitle||s?.mode==="ending";
  $("objective").textContent=atTitle?"":current(s).objective;
  $("map-btn").disabled=!!s&&s.mode==="dialogue";
  $("map-btn").textContent=s?.mode==="map"?"[ BACK ]":"[ MAP ]";
}
function modal(title,textOrNode,buttons=[]){
  $("modal-title").textContent=title;const body=$("modal-body");body.replaceChildren(typeof textOrNode==="string"?el("p","",textOrNode):textOrNode);body.append(...buttons);$("modal").hidden=false;$("close-modal").focus()
}
function closeModal(){$("modal").hidden=true}
function stat(k,v){const row=el("div","stat");row.append(el("span","",k),el("span","",String(v)));return row}
function bag(){
  if(!s)return;
  const body=el("div");body.append(stat("Hunger",s.hunger+"/100"),stat("Health",s.health+"/100"),stat("Standing",s.reputation+"/100"),stat("Rations",s.supplies),stat("Littlefall",s.bond>=3?"Close":s.bond>0?"Friendly":"Acquaintance"));
  if(s.mode==="location")body.append(btn("Eat ration",()=>{if(eat(s)){commit();bag();notify("You ate a ration.")}},"",s.supplies<1));
  body.append(el("h3","","Found objects"));
  if(!s.items.length)body.append(el("p","","Nothing yet."));
  s.items.forEach(id=>body.append(el("p","","- "+D.artifacts[id])));
  if(s.deaths.length)body.append(el("h3","","Lost cats"),el("p","",s.deaths.join(", ")));
  modal("BAG",body)
}
function confirmNew(){modal("NEW STORY","Replace your current save?",[btn("YES",start),btn("NO",closeModal)])}
function help(){modal("CONTROLS","Click a marked location on the city map, then TALK or LOOK. Click NEXT, or press Space / Enter, to advance dialogue. Press 1, 2, or 3 for choices. The bag holds items, food and your condition. Progress saves in this browser.")}
function menu(){modal("MENU",storage?"Your story saves on this device.":"Local saving is unavailable. Keep this tab open.",[btn("RESUME",closeModal),btn("TITLE",()=>{closeModal();atTitle=true;render()}),btn("NEW STORY",()=>saveData?confirmNew():start()),btn("CONTROLS",help)])}
$("map-btn").addEventListener("click",()=>{if(!s)return;if(s.mode==="map"){s.mode="location";commit()}else if(openMap(s))commit()});
$("journal-btn").addEventListener("click",bag);$("menu-btn").addEventListener("click",menu);$("close-modal").addEventListener("click",closeModal);
document.addEventListener("keydown",e=>{
  if(e.key==="Escape"){if(!$("modal").hidden){closeModal();return}if(!atTitle)menu();return}
  if(atTitle||!s||!$("modal").hidden||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
  if(s.mode==="dialogue"){
    if(/^[1-9]$/.test(e.key)){if(advance(s,Number(e.key)-1)){e.preventDefault();commit()}}
    else if([" ","Enter"].includes(e.key)&&!(document.activeElement instanceof HTMLButtonElement)){if(advance(s)){e.preventDefault();commit()}}
  }else if(e.key.toLowerCase()==="m"){if(s.mode==="map"){s.mode="location";commit()}else if(openMap(s))commit()}
});
render();
})(globalThis);
