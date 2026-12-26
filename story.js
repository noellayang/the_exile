/* Original story data. Each node is a self-contained scene.
   Edit dialogue here; engine and layout live in game.js and style.css. */
(function (root) {
"use strict";
const cats = {
  Kestralstar: { clan:"Glassclan", role:"Leader", bio:"Keeps the conservatory alive, and keeps certain things to herself." },
  Littlefall: { clan:"Glassclan", role:"Deputy", bio:"Counts mouths, leaks and arguments. Claims not to count friends." },
  Reedtail: { clan:"Glassclan", role:"Healer", bio:"Knows which plants survived the century. Less sure about cats." },
  Acornburr: { clan:"Glassclan", role:"Young scout", bio:"Collects lost things, including terrible jokes." },
  Cliffspring: { clan:"Towerclan", role:"Roof runner", bio:"Can cross the skyline without touching the street." },
  Coldsky: { clan:"Railclan", role:"Tunnel guard", bio:"Treats the old railway like a border and a responsibility." },
  Calderasnow: { clan:"Rustclan", role:"Salvager", bio:"Mends anything that can still be mended." }
};
const places = {
  verge:{ name:"The city limits", subtitle:"Where the old road sinks into weeds", image:"city-limits.jpg", tone:"flood" },
  glass:{ name:"Glassclan", subtitle:"The broken conservatory", image:"conservatory.jpg", tone:"glass" },
  beds:{ name:"The growing beds", subtitle:"Glassclan · warm soil", image:"growing-beds.jpg", tone:"glass" },
  school:{ name:"The drowned school", subtitle:"Old human ruins · low street", image:"school.jpg", tone:"flood" },
  rail:{ name:"Railclan", subtitle:"The underground platforms", image:"rail-station.jpg", tone:"rail" },
  tower:{ name:"Towerclan", subtitle:"The rooftop crossing", image:"rooftops.jpg", tone:"tower" },
  rust:{name:"Rustclan",subtitle:"The scrapyard workshops",image:"scrapyard.jpg",tone:"rust"},
  river:{name:"The sluice",subtitle:"Beneath the city",image:"sluice.jpg",tone:"flood"},
  kitchen:{name:"The canteen",subtitle:"A shelter under the conservatory",image:"canteen.jpg",tone:"glass"},
  east:{name:"The east road",subtitle:"The road back",image:"east-road.jpg",tone:"flood"},
  title:{name:"The empty city",subtitle:"A hundred winters later",image:"title-city.jpg",tone:"glass"}
};
const artifacts = {
  spoon:{name:"Bent spoon",detail:"A shining little shovel with a neck too thin for digging. Acornburr insists it is ceremonial."},
  tag:{name:"Ferry tag",detail:"A metal oval, blue paint caught in its grooves. Identical marks are scratched on the pumps at the conservatory."},
  tile:{name:"Roof tile",detail:"A piece of the old emergency route. Cliffspring marks the roofs that still connect."},
  key:{name:"Red winding key",detail:"Calderasnow's repaired tool fits the old bypass mechanism. It bears the words RELIEF ONLY."},
  paper:{name:"Evacuation notice",detail:"A preserved scrap of a municipal evacuation order. Families were told to leave by road; engineers were told to remain at the waterworks."},
  map:{name:"Pressure diagram",detail:"Water sent down the relief channel goes to the eastern basin. The glasshouse sits over the western spillway."}
};
const n = text => ({speaker:"",text});
const p = (speaker,text) => ({speaker,text});
const c = (label,to,effect={},requires=null) => ({label,to,effect,requires});
const s = (place,lines,choices=[],next=null) => ({place,lines,choices,next});
const scenes = {
  intro:s("verge",[
    n("You have been following the road for eleven days. The white stripes have faded to the colour of old teeth. Grass has come up through every crack but one."),
    n("Eleven days since your old clan sent you away. They did not tell you where to go. They only asked you not to turn up at the next gathering with the rest of the survivors."),
    n("You cannot remember the last thing your sister said to you. That isn't true. You remember it very well. You have been practising not remembering it."),
    n("When they asked whose paw was on the handle, you said you couldn’t remember. You remember that, too."),
    n("The city smells of rain and warm stone. Something moves in the brambles."),
    p("Acornburr","Don't move. I've got three very good reasons why you shouldn't, but I've forgotten two of them."),
    p("Acornburr","The other one's that you're standing on my dinner.")
  ],[c("Step back. Apologise.","intro_kind",{bond:{Acornburr:1}}),c("Tell them you haven't eaten either.","intro_hungry",{bond:{Acornburr:1}}),c("Ask whether this is a clan's territory.","intro_guarded")]),
  intro_kind:s("verge",[p("Acornburr","Oh. You can do manners. That's useful. We've been running short of those.")],[],"arrival"),
  intro_hungry:s("verge",[p("Acornburr","Well, it's only half a mouse. We could each have an extremely disappointing quarter."),n("You eat. It is the first thing in days that doesn't taste of the road.")],[],"arrival"),
  intro_guarded:s("verge",[p("Acornburr","Glassclan. Unless you're from Railclan, in which case it's none of your business."),p("Acornburr","You don't look like Railclan. They're all very pleased with their own shoulders.")],[],"arrival"),
  arrival:s("glass",[
    n("The conservatory was once a place humans kept plants that could not live outdoors. Now the plants hold the building up. Ferns have grown through the benches; a young birch leans into the roof."),
    p("Littlefall","A stray? From where?"),
    p("You","Far away."),
    p("Littlefall","Splendid. I'll let the border patrol know to look out for Far Away."),
    p("Kestralstar","Let them wash. A cat doesn't owe us a name before a drink."),
    p("Kestralstar","You can stay three days. After that, I'll ask what you intend to do with yourself.")
  ],[c("Thank her, and offer to help.","first_night",{bond:{Kestralstar:1,Littlefall:1},reputation:6}),c("Ask why she trusts strangers.","first_night",{bond:{Kestralstar:1}}),c("Say you'll be gone before then.","first_night",{bond:{Littlefall:-1}})]),
  first_night:s("kitchen",[
    n("You sleep beneath an upturned human cupboard. The roof clicks as it cools."),
    p("Reedtail","If you hear someone scratching at the wall, that's me. If you hear two someones, wake me. The ceiling's awful."),
    n("At home you slept pressed against your sister's back. You roll over so the empty space is against the wall.")
  ],[],"HUB"),
  beds:s("beds",[
    p("Reedtail","A century. That's how long the elders reckon it's been since the last human. And still their nettles get everywhere."),
    p("Acornburr","You said these were medicinal."),
    p("Reedtail","They are. Not when you sit on them."),
    n("Acornburr hops out of the bed, indignantly. Reedtail pushes a little bundle of bruised leaves towards you."),
    p("Reedtail","You flinch whenever the pipes knock. Something happened where you came from?")
  ],[c("Someone got hurt. I was there.","beds_open",{bond:{Reedtail:2},flags:{confided:true},health:12}),c("It was a long walk. That's all.","beds_closed",{health:8}),c("Help Acornburr pull weeds instead.","beds_joke",{bond:{Acornburr:2},supplies:1,health:5})]),
  beds_open:s("beds",[p("Reedtail","Being there is not the same as doing it. Doing it is not the same as wanting it. I don't know which you mean."),p("Reedtail","Come help me pack these. You needn't explain while your mouth's full of leaves.")],[],"HUB"),
  beds_closed:s("beds",[p("Reedtail","All right. I have herbs for sore feet, anyway.")],[],"HUB"),
  beds_joke:s("beds",[p("Acornburr","This is a very respectable job. Everybody says so. Nobody does it."),n("By the time you have finished, your paws smell of earth rather than rust.")],[],"HUB"),
  school:s("school",[
    n("A tree grows out of the school hall. On one wall are human shapes with bright, impossible heads. Their hands are all out of proportion."),
    p("Acornburr","I think the little ones drew these before they learnt to draw."),
    n("Under a tipped cabinet, you find a spoon and a notice, sealed beneath a sheet of cloudy plastic. The notice shows a road leading out of the city."),
    p("Acornburr","What if they went somewhere nice? A whole city just for small humans, with no walls you had to be tall to reach?")
  ],[c("Take the notice and look for more.","school_paper",{artifact:["paper","spoon"],bond:{Acornburr:1},hunger:6}),c("Let Acornburr keep the spoon; take the notice.","school_spoon",{artifact:["paper"],bond:{Acornburr:2}})]),
  school_paper:s("school",[n("The notice has a date none of the clans can read, and a picture of water rising over a road. The smallest human drawings stop abruptly at the height of a paw.")],[],"HUB"),
  school_spoon:s("school",[p("Acornburr","I'll need a name for it. Moonclaw. No, Spoonclaw."),n("You laugh hard enough that it surprises you.")],[],"HUB"),
  rail:s("rail",[
    n("Railclan's territory begins with three teeth scratched into a tile. Beyond it, the tunnel is dry and still."),
    p("Coldsky","Outsider. Keep your paws on the yellow edge. Step off and I'll have to come down after you."),
    p("Coldsky","Glassclan sends a runner every week to listen to the pipes. They tell us it's for the plants. Plants don't need that much listening."),
    n("Coldsky sets a blue metal tag beside your paws."),
    p("Coldsky","Found this after the last flood. It came from the eastern basin. Recognise it?")
  ],[c("Admit you have seen one before.","rail_truth",{artifact:["tag"],bond:{Coldsky:2},flags:{railTruth:true},reputation:4}),c("Say nothing. Ask about the flood.","rail_silent",{artifact:["tag"],bond:{Coldsky:-1}}),c("Offer to carry a warning back to camp.","rail_warning",{artifact:["tag"],bond:{Coldsky:1},reputation:5,flags:{railWarn:true}})]),
  rail_truth:s("rail",[p("Coldsky","You looked at it like you'd been bitten. I won't ask again. But whatever the glass cats are doing, I'd like to know before our kits are swimming.")],[],"HUB"),
  rail_silent:s("rail",[p("Coldsky","Water came down the service stair. We lost the lower nests. Strange thing, the sky was clear that night.")],[],"HUB"),
  rail_warning:s("rail",[p("Coldsky","Good. Tell Littlefall the lower stair is sweating again. And don't call it sweating in front of Reedtail; they'll have us all taking its temperature.")],[],"HUB"),
  tower:s("tower",[
    n("On the seventh floor, wind worries the loose window frames. Cliffspring walks the handrail like it is a garden path."),
    p("Cliffspring","Do you know what the worst thing about being up here is?"),
    p("You","The fall."),
    p("Cliffspring","The pigeons. Fall only lasts a moment. Pigeons remember your face."),
    n("The city opens beneath you. East of the river, an entire district is under water. Beyond it is the road you took."),
    p("Cliffspring","My brother went looking for prey down there. I used to hate him for it. A very economical feeling. Didn't have to ask how I'd let him go alone.")
  ],[c("Sit beside Cliffspring for a while.","tower_sit",{bond:{Cliffspring:2},artifact:["tile"]}),c("Ask for a safe route across the rooftops.","tower_route",{bond:{Cliffspring:1},artifact:["tile"],reputation:4}),c("Tell Cliffspring to move on.","tower_hard",{bond:{Cliffspring:-2},artifact:["tile"]})]),
  tower_sit:s("tower",[p("Cliffspring","Thanks. I was beginning to sound like an elder. All I need now is to complain about my hips."),n("They show you the roofs that connect, marking a broken tile with a claw.")],[],"HUB"),
  tower_route:s("tower",[p("Cliffspring","Here. The route's marked on the tile. It's no good if the water reaches the stairs, though. Get the little ones up here first.")],[],"HUB"),
  tower_hard:s("tower",[p("Cliffspring","Oh, right. Hadn't thought of that. Must remember to tell him, next time I see him."),n("They still give you a tile with marks showing the safe route.")],[],"HUB"),
  rust:s("rust",[
    n("Rustclan sleeps among metal things whose uses have been forgotten. Some are used as roofs, others as bowls. A whole nest has been made inside a washing drum."),
    p("Calderasnow","Don't lick the orange bits. Don't lick the blue bits, either. In fact, just stop looking at the bits like that."),
    p("Calderasnow","Kestralstar brought me this last winter. Wants a second one made. Says the first is all that's keeping the glasshouse dry."),
    n("The object is a red iron key, the kind that turns the old water gates. Your stomach clenches."),
    p("Calderasnow","I've never liked a tool with only one use. What if the one use turns out to be the wrong one?")
  ],[c("Trade a ration for the key.","rust_trade",{artifact:["key"],supplies:-1,bond:{Calderasnow:2}}, {minSupplies:1}),c("Help repair the winding mechanism.","rust_work",{artifact:["key"],bond:{Calderasnow:2},health:-5}),c("Ask what Kestralstar is paying for.","rust_ask",{artifact:["key"],bond:{Calderasnow:1},flags:{deal:true}})]),
  rust_trade:s("rust",[p("Calderasnow","Not bad. Most folk try paying me in promises. Have you ever eaten a promise? My stomach's got very strong opinions about them.")],[],"HUB"),
  rust_work:s("rust",[n("Your shoulder aches by the time the mechanism turns smoothly."),p("Calderasnow","There. If you break it, bring it back. If you break yourself, try Reedtail. I'm rubbish at paws.")],[],"HUB"),
  rust_ask:s("rust",[p("Calderasnow","Dry ground. That's all anybody's paying for now. Here, take the spare. Tell her I haven't forgotten the little matter of the last gate.")],[],"HUB"),
  kitchen:s("kitchen",[
    p("Littlefall","Have you ever tried counting six kits who all insist on moving while you count them?"),
    p("Acornburr","Seven."),
    p("Littlefall","Don't."),
    n("There is less prey in the pile than there was yesterday. Littlefall divides it into little heaps and pretends not to notice."),
    p("Littlefall","You can take my share if you need it. I won't be much use as a deputy if the rest of you start fainting at me.")
  ],[c("Split a ration with Littlefall.","kitchen_share",{bond:{Littlefall:2},reputation:5,hunger:-18,supplies:-1},{minSupplies:1}),c("Insist Littlefall eat. You can wait.","kitchen_give",{bond:{Littlefall:2},reputation:3,hunger:5}),c("Accept gratefully.","kitchen_take",{hunger:-20,bond:{Littlefall:1}})]),
  kitchen_share:s("kitchen",[p("Littlefall","Fine. But I'm having the bit with the tail. I have deputy privileges.")],[],"HUB"),
  kitchen_give:s("kitchen",[p("Littlefall","You're infuriating. Sit with me, then. No point eating alone.")],[],"HUB"),
  kitchen_take:s("kitchen",[p("Littlefall","Better. Tell the kits I ate already, if they ask."),n("You suddenly understand why Littlefall was counting the portions twice.")],[],"HUB"),
  day2:s("glass",[
    n("A noise like a door being slammed wakes you before dawn. The old metal ribs of the conservatory shiver."),
    p("Kestralstar","It's the waterworks. Nothing new."),
    p("Littlefall","Coldsky's runners are saying the lower platforms are getting damp."),
    p("Kestralstar","They always say that when it rains."),
    p("Littlefall","It hasn't rained."),
    n("Kestralstar turns towards the eastern wall. There is a door there, half hidden by ivy. A little blue oval is painted above it.")
  ],[c("Ask what lies behind the door.","day2_question",{bond:{Littlefall:1},flags:{questioned:true}}),c("Stay quiet and watch Kestralstar.","day2_observe",{bond:{Kestralstar:1}})]),
  day2_question:s("glass",[p("Kestralstar","Old machinery. Stay away from it."),p("Littlefall","She's not wrong about the machinery. Just the staying away part. It's getting rather hard to do.")],[],"memory1"),
  day2_observe:s("glass",[n("She watches the door until the noise stops. Then, as if nothing has happened, she tells Acornburr to take inventory of the prey pile.")],[],"memory1"),
  memory1:s("verge",[
    n("You remember a gate at home. It had the same blue oval. The eastern basin was filling; your sister was below the grating, trying to pull a kit out of the current."),
    p("You","I opened it."),
    n("Nobody is here to hear you. Your mouth knows the words before you do."),
    n("You had been told the gate would drain the water. The marker on the handle had pointed downriver. You turned it until your claws tore.")
  ],[],"HUB"),
  day3:s("glass",[
    n("Littlefall finds you beside the sleeping nests. A strip of cloth is caught on one claw."),
    p("Littlefall","She's sent the young ones to the warm beds. She doesn't want them seeing the runners who've come in."),
    p("Littlefall","An eastbound cat arrived last night. They knew you by your torn ear. Said your old territory is still there, just higher up the bank. They told me something else."),
    p("Littlefall","The basin wasn't meant to be full that night. Someone had already opened the western gate.")
  ],[c("Ask Littlefall to take you to Kestralstar.","truth",{bond:{Littlefall:1}}),c("Demand to see the gates yourself.","truth",{flags:{confrontational:true}})]),
  truth:s("river",[
    n("Beneath the conservatory the air is warm and tastes of pennies. Two old channels cross behind an iron grille. Kestralstar is waiting."),
    p("Kestralstar","I know the blue marker. There was one at your old home. I know what it means."),
    p("Kestralstar","The first humans tried to hold the river here after the floods started. They built a western spillway and an eastern relief basin. They left when they realised neither would be enough."),
    p("Kestralstar","We learnt how to work their gates, in bits. We did not learn how to make the river smaller."),
    p("You","You opened the western gate."),
    p("Kestralstar","I closed the spillway beneath our nests. It sent the water east. I thought their basin was empty. It had been empty, all winter."),
    p("Kestralstar","When you opened your gate to drain your camp, you let the river in instead. I knew that when the eastbound runner came. I didn't tell Glassclan."),
    n("For three days you have eaten from the prey pile of the cat who made your home drown. You remember your sister calling, not for you to save her, but for you to stop turning the handle."),
    p("Kestralstar","I knew what that runner meant when he described your ear. And I let you stay because I thought if I fed you, for a few days, I could pretend I'd done something about it.")
  ],[c("You let me believe I drowned her.","truth_angry",{bond:{Kestralstar:-2},flags:{anger:true},artifact:["map"]}),c("Why didn't you warn the eastern cats?","truth_why",{artifact:["map"],bond:{Littlefall:1}}),c("I turned the gate. I was there too.","truth_grief",{artifact:["map"],bond:{Kestralstar:1},flags:{owned:true}})]),
  truth_angry:s("river",[p("Kestralstar","Yes."),n("She does not say she never meant to. For once you are grateful for what she does not say.")],[],"truth_after"),
  truth_why:s("river",[p("Kestralstar","We stopped sending runners there years ago. I thought a map was the same thing as knowing who lived on it."),p("Littlefall","It isn't. It never was.")],[],"truth_after"),
  truth_grief:s("river",[p("Littlefall","You were trying to get them out. She was keeping her camp dry. Those are not the same thing."),p("Kestralstar","But it was my gate that made yours dangerous.")],[],"truth_after"),
  truth_after:s("river",[
    p("Littlefall","The river's rising again. The western gate is still closed. If we leave it like this, the east will flood a second time."),
    p("Kestralstar","Open it, and our glasshouse goes under. All of it. We might be able to get the cats out, with help."),
    n("Your home isn't gone entirely. Neither is this one. You have until nightfall to decide which will have a future."),
    p("Littlefall","Go. Talk to whoever you need to. I'll gather the elders.")
  ],[],"HUB"),
  finale:s("river",[
    n("Night pools behind the glass. Down in the channel, the water is almost level with the red line."),
    p("Kestralstar","I won't touch the gate. Not unless you ask me to."),
    n("You put one paw on the housing. Somewhere across the city, Acornburr has probably hidden a collection of useless human things beneath a nest. You remember a similarly useless collection beneath a nest of your own."),
    p("Littlefall","Whatever we're calling home after tonight, we should probably decide before the river does.")
  ],[
    c("Open the western spillway. Organise an evacuation; save the eastern territory.","evacuate",{flags:{decision:"evacuate"}}),
    c("Keep Glassclan dry. Go east and warn your old clan to flee.","return",{flags:{decision:"return"}}),
    c("Use the repaired key and allied routes to divide the flow. Make both clans leave their lowest ground.","bypass",{flags:{decision:"bypass"}},{coalition:true}),
    c("Open the gate now. Let Kestralstar lose what you lost.","revenge",{flags:{decision:"revenge"}})
  ]),
  evacuate:s("river",[n("You wait until Littlefall signals from the stairs. Then you turn the handle. The sound is not like the one you remember. This time somebody stands next to you."),p("Kestralstar","I'll tell them whose decision put us here. I will."),n("The first pane of glass gives way. You think of the birch and find, absurdly, that you hope it can swim.")],[],"END"),
  return:s("east",[n("You leave the gate untouched. You run east with a warning, your paws slipping on the road where the painted lines have vanished."),n("You do not know whether the cats will let you stay. You know the low nests have to be emptied before the water gets there."),n("Near the bank, you recognise a voice you thought you would never hear again. It isn't your sister. It is enough to stop you running.")],[],"END"),
  bypass:s("river",[p("Calderasnow","The bypass was built to relieve pressure, not to perform miracles. Both banks are going to get wet."),p("Littlefall","Then both banks get warned."),n("You turn the smaller wheel, slowly. Above you, cats relay the evacuation calls along the routes you mapped. No one gets to keep everything."),p("Kestralstar","I'll take the first shift on the eastern bank. They should hear it from me.")],[],"END"),
  revenge:s("river",[n("You turn the gate before Littlefall gives the signal. Kestralstar cries out and races towards the stairs."),n("The conservatory fills. The noise drowns out everything, even the thought you intended to have when it happened."),n("You run before dawn. You thought there would be a moment when the weight lifted. At the top of the road, you find yourself listening for a familiar voice that cannot answer.")],[],"END")
};
const locations=[
 {id:"beds",node:"beds",desc:"Visit Reedtail and Acornburr"},
 {id:"school",node:"school",desc:"Search the human school"},
 {id:"rail",node:"rail",desc:"Meet the tunnel guard"},
 {id:"tower",node:"tower",desc:"Cross the rooftops"},
 {id:"rust",node:"rust",desc:"Find the salvager"},
 {id:"kitchen",node:"kitchen",desc:"Spend time with the deputy"}
];
const endings={
 evacuate:{title:"A glassless sky",place:"glass",text:"By morning Glassclan has no roof. The eastern cats send a runner to say the water passed below their new nests. Littlefall begins counting survivors, and does not count Kestralstar as leader until the cats have heard her account. You stay to help plant the first growing bed on higher ground. It is not the old home. That is why you can bear to call it one."},
 return:{title:"The road remembers",place:"east",text:"You return not as the cat who left, but as the cat who has come to tell the truth. Some of the old clan turn their backs. Others listen. The eastern cats leave the low ground before the flood; there is no room to mourn properly until the morning. You put a smooth stone where your sister's nest used to be. You don't ask it to forgive you."},
 bypass:{title:"The borrowed ground",place:"tower",text:"Both banks lose their lowest dens. Neither can pretend the river belongs to somebody else any longer. The four clans make a rough agreement to send runners before touching the gates; it takes three meetings and a truly extraordinary amount of complaining. You choose a nest on the boundary, where cats can find you from either direction. On the first quiet evening, you tell Acornburr your sister's name."},
 revenge:{title:"Water without a name",place:"verge",text:"You never learn every name of the cats displaced that night. You hear rumours: survivors in the scrapyard, a deputy looking for missing kits, a leader who no longer sleeps indoors. You keep walking. Revenge had seemed like a destination. It turns out to be another road."}
};
root.EXILE_STORY={cats,places,artifacts,scenes,locations,endings};
})(typeof globalThis!=="undefined"?globalThis:window);
