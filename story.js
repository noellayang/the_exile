(function(root){
"use strict";
const cats={
 Littlefall:{clan:"Towerclan",role:"Deputy",color:"#f0d7a5"},
 Kestralstar:{clan:"Towerclan",role:"Leader",color:"#e9ad75"},
 Cliffspring:{clan:"Towerclan",role:"Scout",color:"#b9d7c4"},
 Reedtail:{clan:"Glassclan",role:"Healer",color:"#b6d9a4"},
 Coldsky:{clan:"Railclan",role:"Guard",color:"#a9c9dc"},
 Acornburr:{clan:"Rustclan",role:"Salvager",color:"#e3c28b"},
 Calderasnow:{clan:"Rustclan",role:"Signal keeper",color:"#e1d7dd"}
};
const places={
 street:{name:"City limits",image:"city-limits.jpg",point:[11,82],inspect:"Road sign",item:"sign",inspectText:"The arrow points out of the city. Someone scratched a name off the sign."},
 camp:{name:"Towerclan camp",image:"rooftops.jpg",point:[40,25],inspect:"Old flower box",item:"seed",inspectText:"A plant is growing in an old tin. Littlefall has scratched a little face into the mud."},
 crossing:{name:"Roof crossing",image:"roof-crossing.jpg",point:[61,34],inspect:"Roof marker",item:"marker",inspectText:"Three white marks show where the roof beams are still sound."},
 glass:{name:"Glassclan",image:"conservatory.jpg",point:[22,37],inspect:"Plant label",item:"label",inspectText:"Someone planted medicinal leaves where the label says ROSE."},
 rail:{name:"Railclan",image:"rail-station.jpg",point:[34,74],inspect:"Timetable",item:"timetable",inspectText:"The last train was meant to arrive at 6:14. There are no times after that."},
 rust:{name:"Rustclan",image:"scrapyard.jpg",point:[66,77],inspect:"Copper ring",item:"ring",inspectText:"A rusty little ring of metal. Rustclan uses these as offerings."},
 shrine:{name:"Highest tower",image:"highest-tower.jpg",point:[76,12],inspect:"Signal plate",item:"signal",inspectText:"The old characters on the plate read EMERGENCY BROADCAST. Some of the wires still hum."},
 sluice:{name:"Old spillway",image:"sluice.jpg",point:[88,56],inspect:"Water marks",item:"watermarks",inspectText:"A dark line runs around the wall above your head."},
 east:{name:"East road",image:"east-road.jpg",point:[91,88],inspect:"Road marker",item:"road",inspectText:"Beyond the city there are miles of empty road."}
};
const artifacts={sign:"Road sign",seed:"Tin seedling",marker:"Chalk roof marker",label:"Plant label",timetable:"Timetable",ring:"Copper ring",signal:"Broadcast plate",watermarks:"Water marks",road:"Road marker",rope:"Cliffspring's spare line",offering:"Signal offering",notice:"Evacuation notice"};
const n=text=>({who:"",text}), p=(who,text)=>({who,text}),
 c=(text,to,effect={})=>({text,to,effect}),
 s=(lines,next,choices=[])=>({lines,next,choices});
// Route entries have a map destination. Talking begins at the location, not on the map.
const route=[
 {place:"street",node:"arrival",talk:"Follow the voice",objective:"Find shelter before dark."},
 {place:"camp",node:"camp_intro",talk:"Talk to Kestralstar",objective:"Meet the leader of Towerclan."},
 {place:"crossing",node:"crossing",talk:"Meet Cliffspring",objective:"Learn the rooftop route."},
 {place:"glass",node:"glass",talk:"Find Reedtail",objective:"Deliver Kestralstar's message to Glassclan."},
 {place:"rail",node:"rail",talk:"Meet Coldsky",objective:"Bring Reedtail's medicine to Railclan."},
 {place:"rust",node:"rust",talk:"Look for Acornburr",objective:"Pick up the missing offering at Rustclan."},
 {place:"shrine",node:"shrine",talk:"Meet Calderasnow",objective:"Take the offering to the highest tower."},
 {place:"camp",node:"evening",talk:"Return to Littlefall",objective:"Report to camp before the night patrol."},
 {place:"sluice",node:"secret",talk:"Follow Littlefall",objective:"Meet Littlefall away from camp.",when:"close"},
 {place:"rail",node:"aftermath",talk:"Look for survivors",objective:"Find out what happened at Railclan."},
 {place:"camp",node:"reckoning",talk:"Face Towerclan",objective:"Return to Towerclan and speak to Kestralstar."},
 {place:"east",node:"departure",talk:"Decide where to go",objective:"Go to the road and decide what comes next."}
];
const scenes={
 arrival:s([
  n("The road stops at a broken overpass. A cat comes down the concrete slope."),
  p("Littlefall","Hey! You alive down there?"),
  p("Littlefall","Oh, good. I was about to have a very unpleasant conversation with the border patrol."),
  p("You","Where am I?"),
  p("Littlefall","Towerclan. Sort of. You're on the bit we haven't fixed yet."),
  p("Littlefall","Come on. The climb's nasty, but I'll go first. Don't look down.")
 ],null,[c("Thanks. What's your name?","arrival_warm",{bond:1}),c("I can climb on my own.","arrival_cool")]),
 arrival_warm:s([p("Littlefall","Littlefall. Horrible name for a roof cat, right? Don't tell the leader I said that.")],"NEXT"),
 arrival_cool:s([p("Littlefall","All right. I'll be up there if you change your mind.")],"NEXT"),
 camp_intro:s([
  p("Kestralstar","Stop there. Your paws are cut."),
  p("Littlefall","Found this one by the overpass. I thought we could spare a nest."),
  p("Kestralstar","We lost two nests when the west roof gave out. We can spare one more. Where did you come from?"),
  p("You","Somewhere east."),
  p("Kestralstar","And why did you leave?"),
  n("You look at the little cracks in the roof.")
 ],null,[c("I was told to leave.","camp_honest",{reputation:5}),c("I don't want to talk about it.","camp_private"),c("I left on my own.","camp_lie",{reputation:-3})]),
 camp_honest:s([p("Kestralstar","Thank you. That's all I need for now. Littlefall, get them a place to sleep.")],"camp_assign"),
 camp_private:s([p("Kestralstar","Then don't. But if anybody comes looking, you tell me first.")],"camp_assign"),
 camp_lie:s([p("Kestralstar","I see. You'll excuse me if I keep a watch at the gate.")],"camp_assign"),
 camp_assign:s([
  p("Littlefall","There's a spot next to mine. It's only wet if it rains sideways."),
  p("Kestralstar","Cliffspring will show you the western roofs. Take this message to Reedtail when you get there."),
  p("Kestralstar","After that, collect an offering from Rustclan. Calderasnow will be at the highest tower. Be back before nightfall."),
  p("Kestralstar","Don't use the street. The concrete underneath it is going.")
 ],null,[c("Ask Littlefall to show you your nest first.","nest_chat",{bond:1}),c("Go find Cliffspring.","NEXT")]),
 nest_chat:s([p("Littlefall","Sure. Just move the old leaf off my nest. It is not a mouse."),p("Littlefall","Don't laugh. I thought it was a mouse for like half a day.")],"NEXT"),
 crossing:s([
  p("Cliffspring","New cat! Right. See that plank? Not that one. That one."),
  p("Cliffspring","Last cat I sent across the wrong one got stuck in a window frame. Had to go get butter."),
  p("You","Butter?"),
  p("Cliffspring","No idea what it is. There was a picture on the box, though."),
  n("The view from the crossing opens over the city. The railway disappears beneath a long concrete channel."),
  p("Cliffspring","That's Railclan. They control the dry tunnels. Kestralstar's been trying to get them to let us use the north one."),
  p("Cliffspring","Want my spare line? Rail cats have a habit of not keeping ladders where you'd like them.")
 ],null,[c("Take the line. Thanks.","crossing_take",{artifact:"rope",reputation:3}),c("Leave it for Cliffspring.","crossing_leave")]),
 crossing_take:s([p("Cliffspring","Good! If you hang upside down, just pretend you're doing it on purpose.")],"NEXT"),
 crossing_leave:s([p("Cliffspring","Fair. Just don't make me come down after you.")],"NEXT"),
 glass:s([
  p("Reedtail","Don't stand on that. Or that. Definitely not that."),
  p("Reedtail","...You're not Littlefall."),
  p("You","Kestralstar sent me."),
  p("Reedtail","Of course she did. Did she tell you she wants us to move the rail patients up to her camp?"),
  p("Reedtail","There's a nursery down there, and a bunch of cats with bad lungs. I told her I'd send medicine. Not move them."),
  p("Reedtail","You can take this bundle to Coldsky. Careful with the yellow leaves. They'll make you sick if you eat them.")
 ],null,[c("Ask if there's enough for all the sick cats.","glass_help",{health:8,reputation:4}),c("Take the bundle and go.","glass_go")]),
 glass_help:s([p("Reedtail","Barely. But it's the first time anyone from Towerclan's asked me that this week."),p("Reedtail","Here, let me look at those paws before you go.")],"NEXT"),
 glass_go:s([p("Reedtail","Right. Don't drop it on a roof. We just ran out of the good stuff.")],"NEXT"),
 rail:s([
  p("Coldsky","Stay on the platform. No, further back."),
  p("You","Medicine from Reedtail."),
  p("Coldsky","Oh."),
  p("Coldsky","Sorry. We've had a lot of visitors asking about the north tunnel."),
  p("Coldsky","It's the only way into the city that stays dry in leaf-bare. Towerclan wants it. We said no."),
  p("Coldsky","They'd stick their patrol at the entrance and tell us who could come and go. No thanks."),
  n("Several kits race past. Coldsky pretends not to see one steal a feather from their nest."),
  p("Coldsky","And for the record, that's not my feather.")
 ],null,[c("Give Coldsky the spare line for the emergency ladder.","rail_line",{rescue:true,reputation:5}),c("Ask about the old tunnel instead.","rail_ask")]),
 rail_line:s([p("Coldsky","We could actually use that. The south ladder snapped last moon."),p("Coldsky","I'll put it up tonight. Cheers.")],"rail_end"),
 rail_ask:s([p("Coldsky","Old humans kept water out with the big wall by the tracks. We don't touch it. It's not ours to mess with.")],"rail_end"),
 rail_end:s([p("Coldsky","Acornburr came through earlier. Said someone from Towerclan was picking up an offering. Might as well go see them."),p("Coldsky","If they give you a shiny bit of rubbish, they'll ask for it back in a week.")],"NEXT"),
 rust:s([
  p("Acornburr","Wait, wait. You from Towerclan?"),
  p("Acornburr","Good. I found your offering. Took ages. There was a bird. The bird had a very strong opinion about it."),
  p("You","What's an offering?"),
  p("Acornburr","Oh. You really are from outside the city."),
  p("Acornburr","We leave metal things for Starclan on the highest tower. Calderasnow says the wires carry them."),
  p("Acornburr","I once offered a whole dead pigeon. Don't do that. It sat up there for three days.")
 ],null,[c("Take the copper wire and ask what Starclan says.","rust_ask",{artifact:"offering"}),c("Trade Acornburr a ration for a spare scrap.","rust_trade",{artifact:"offering",supplies:-1,reputation:3})]),
 rust_ask:s([p("Acornburr","Sometimes a word. Sometimes just this awful little screech. He'll show you.")],"NEXT"),
 rust_trade:s([p("Acornburr","Oh! Wait. This is actual food. Wow. Thanks."),p("Acornburr","Please tell him I didn't eat the offering.")],"NEXT"),
 shrine:s([
  n("The old tower is taller than everything around it. The power lines sing in the wind."),
  p("Calderasnow","Here. Put it by the little dish. Don't touch the wire."),
  p("You","Is this how you talk to Starclan?"),
  p("Calderasnow","Most nights, yes. It's the highest point in the city. The ancestors can hear you better."),
  p("Calderasnow","You can ask for something. You don't need to tell me what."),
  n("You set down the copper wire. A faint sound comes from a cracked box by the mast."),
  n("... evacuation ... north ... all personnel ..."),
  p("Calderasnow","There. Did you hear it?")
 ],null,[c("Ask if the sound could be humans.","shrine_human",{artifact:"notice"}),c("Say a few words for someone you used to know.","shrine_quiet",{artifact:"notice"}),c("Listen without making a wish.","shrine_listen",{artifact:"notice"})]),
 shrine_human:s([p("Calderasnow","Maybe. There's a notice inside the box. They were told to leave the low streets."),p("Calderasnow","Could be the last thing anyone here ever said. I don't know. I still come up.")],"shrine_end"),
 shrine_quiet:s([p("Calderasnow","... I'll give you a minute.")],"shrine_end"),
 shrine_listen:s([p("Calderasnow","Some cats hear a voice and some hear static. Don't let anyone tell you which one you're meant to hear.")],"shrine_end"),
 shrine_end:s([p("Calderasnow","Tell Kestralstar the offering's done. And if you see Littlefall, tell him I want that old key back."),p("Calderasnow","Never lends anything to anyone. Suddenly he's asking me for keys. Bloody strange.")],"NEXT"),
 evening:s([
  p("Littlefall","You're back! I saved you the good bit of the mouse."),
  p("Littlefall","Cliffspring said you didn't fall, so that's a nice bonus."),
  n("Littlefall is sitting apart from the others. A small metal key sticks out of his nest."),
  p("Littlefall","Kestralstar's got me doing something tonight. Later than usual.") 
 ],null,[c("Sit with him. Ask if he's all right.","evening_close",{bond:1}),c("Thank him for the food and head to your nest.","evening_distant",{hunger:-20})]),
 evening_close:s([p("Littlefall","I'm fine. No, that's a lie. I'm not really."),p("Littlefall","You know how, when you've agreed to do something, it feels stupid to change your mind halfway through?"),p("Littlefall","I could use a walk. Just us.")],null,[c("Go with him. You can talk privately.","confide",{bond:1,asked:true}),c("Give him some space.","evening_distant")]),
 evening_distant:s([n("You turn in for the night. Littlefall isn't in his nest when you wake."),n("At dawn, bells ring from the old tunnel. Cats are calling for help.")],"FLOOD"),
 confide:s([p("Littlefall","Come on, then. Not here. There's somewhere I need to go.")],"CHECK"),
 confide_locked:s([p("Littlefall","Actually... sorry. It's clan business. I shouldn't have asked."),p("Littlefall","I'll be back later. Go to bed, yeah?"),n("At dawn you wake to calls rising from the low streets.")],"FLOOD"),
 secret:s([
  p("Littlefall","Okay. Before you say anything, just let me finish."),
  p("Littlefall","Kestralstar's been planning this for moons. Railclan won't give us the north tunnel. Our roofs won't last another winter. Kestralstar wants the elders down in the north tunnel before leaf-bare."),
  p("Littlefall","We're going to open the spillway. The water goes into the rail dens. Then they'll have to come up to us. The north tunnel stays above the water."),
  p("You","There are kits down there."),
  p("Littlefall","I know. I was supposed to move them first. Coldsky wouldn't let our patrol in."),
  p("Littlefall","Kestralstar says it'll look like the old wall failed. She's got the camp ready for refugees already."),
  p("Littlefall","Look, I know what this sounds like. But if I don't do it, she'll send somebody else tomorrow."),
  p("You","Then don't do it."),
  p("Littlefall","I can't just walk back in there. I promised her."),
  n("Littlefall moves towards the gate. He doesn't look back."),
  p("Littlefall","Go home. Please.")
 ],null,[c("Stop him. If he won't turn back, kill him.","stop",{kill:true}),c("Let him go through with it.","allow",{allow:true})]),
 stop:s([
  n("You catch Littlefall before he reaches the gate."),
  p("Littlefall","Hey. Wait—"),
  n("He fights to get past you. When it ends, the gate is still shut."),
  n("Littlefall lies still on the cold floor. You wait for him to get up."),
  n("He doesn't.")
 ],"DRY"),
 allow:s([
  n("You step aside."),
  p("Littlefall","... Thanks."),
  n("You hear the old mechanism shift. Then the water comes."),
  p("Littlefall","Oh, stars. That's faster than she said.")
 ],"FLOOD"),
 aftermath_dry:s([
  p("Coldsky","What's happened to you?"),
  p("You","The spillway. Don't let anyone touch it."),
  p("Coldsky","Right. Slow down. Who sent you?"),
  p("Reedtail","Coldsky, get the kits out of here. Even if nothing happens, I want them on higher ground."),
  n("Cliffspring appears at the end of the platform, out of breath."),
  p("Cliffspring","Littlefall missed his shift. Kestralstar's tearing the camp apart. ... Have you seen him?")
 ],null,[c("Tell them what happened.","dry_truth",{reputation:-8}),c("Say he won't be coming back.","dry_quiet",{reputation:-4})]),
 dry_truth:s([p("Cliffspring","... No. No, that can't be right."),p("Coldsky","Get them somewhere safe. We'll deal with it upstairs.")],"NEXT"),
 dry_quiet:s([p("Cliffspring","What does that mean? What do you mean?"),p("Reedtail","Come on. We're going up now.")],"NEXT"),
 aftermath_flood:s([
  n("The platform is gone. Acornburr is standing on a broken bench with a wet bundle of herbs."),
  p("Acornburr","Have you seen Coldsky? I keep calling and nobody's answering."),
  p("Reedtail","Acornburr, bring that over here. Carefully."),
  p("Reedtail","The water went through the sleeping dens. We've got cats on the other side. We need somewhere for them to stay.")
 ],"FLOOD_BRANCH"),
 flood_saved:s([p("Coldsky","We're over here! The line held. Get the little ones off the bench first."),p("Acornburr","OH. Oh, thank the stars. I thought—"),p("Coldsky","Not yet. We've got cats missing. Help Reedtail.")],"flood_end"),
 flood_lost:s([p("Acornburr","Coldsky said they'd come back for me. They went back down for the kits."),p("Reedtail","We looked. I'm sorry, kid."),n("Acornburr puts the wet herbs down and stares at the water.")],"flood_end"),
 flood_end:s([p("Cliffspring","Towerclan's letting everybody in. Come on. I'll take you up the roofs."),p("Reedtail","I need to count who's missing before we leave.")],"NEXT"),
 reckoning_dry:s([
  p("Kestralstar","I know what happened at the gate."),
  p("Kestralstar","Littlefall was my deputy. I trusted him to do what was necessary."),
  p("You","You sent him."),
  p("Kestralstar","I did. Railclan were told about the danger. They chose to keep their tunnels."),
  p("Cliffspring","You didn't tell them you were going to open it."),
  p("Kestralstar","No. I didn't."),
  n("For a moment, no one speaks."),
  p("Kestralstar","The gate stays shut. We will find another way. I am not sending another cat down there tonight.")
 ],null,[c("Tell the others exactly what Kestralstar planned.","dry_public",{public:true}),c("Leave without another word.","dry_leave")]),
 dry_public:s([p("Cliffspring","You better tell the whole clan, then. Not just us."),p("Kestralstar","Fine. Call them together.")],"NEXT"),
 dry_leave:s([p("Kestralstar","I won't stop you. There's food by the stairs.")],"NEXT"),
 reckoning_flood:s([
  n("Rail cats fill the old stairwell. Every nest is occupied."),
  p("Kestralstar","Reedtail, take the east room. Cliffspring, get the patrol off the roof. They can sleep later."),
  p("Acornburr","Did you know the wall was going to break?"),
  p("Kestralstar","I knew there was a risk. We prepared."),
  p("Cliffspring","We prepared for a flood that hadn't happened yet?"),
  p("Littlefall","Kestralstar. We need to talk."),
  p("Kestralstar","Later.")
 ],"RECKON_BRANCH"),
 reckoning_known:s([p("You","It wasn't the wall. You did it."),p("Littlefall","... Yeah. I did."),p("Kestralstar","Littlefall."),p("Littlefall","No. They're right. I did.")],null,[c("Tell the refugees what really happened.","flood_public",{public:true}),c("Say nothing more. Walk away.","flood_leave")]),
 reckoning_unknown:s([p("Acornburr","Why'd we have all the nests ready?"),p("Littlefall","... We had a warning."),n("He doesn't look at you."),p("Cliffspring","Then why didn't Railclan?")],null,[c("Ask Kestralstar to explain herself.","flood_question",{reputation:3}),c("Walk away.","flood_leave")]),
 flood_public:s([p("Kestralstar","I will answer for my decisions. Littlefall, take the patrol outside."),p("Littlefall","I'm not taking a patrol. I'm staying here.")],"NEXT"),
 flood_question:s([p("Kestralstar","When the patients are settled, we will hold a gathering."),p("Acornburr","That's not an answer.")],"NEXT"),
 flood_leave:s([n("The deputy tries to catch your eye. You keep walking.")],"NEXT"),
 departure:s([
  n("The road east is still there. So is the city behind you."),
  n("You don't know whether the cats who sent you away are waiting for you."),
  n("For the first time in a long while, nobody is telling you which way to go.")
 ],null,[c("Stay in the city and help rebuild.","END",{home:"stay"}),c("Take the road back east.","END",{home:"return"}),c("Leave both territories behind.","END",{home:"wander"})])
};
const endings={
 stop:{title:"An empty nest",text:"Railclan keeps its tunnels. Littlefall's nest is left empty for a long time. When cats ask what happened, nobody gives quite the same answer."},
 floodSaved:{title:"The waterline",text:"The lower dens never dry. The survivors sleep above the street. Coldsky takes the first patrol back to the platform when the water settles."},
 floodLost:{title:"The last train",text:"The lower dens never dry. Reedtail keeps a list of the missing. Acornburr leaves a piece of copper on the highest tower for Coldsky."}
};
root.EXILE_STORY={cats,places,artifacts,route,scenes,endings};
})(globalThis);
