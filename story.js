(function(root){
"use strict";
const cats={
 Kestralstar:{clan:"Towerclan",role:"Leader",sex:"She-cat",color:"#e9ad75",bio:"The leader of Towerclan. She keeps a record of every visitor and assigns patrols by the condition of the roofs."},
 Littlefall:{clan:"Towerclan",role:"Warrior",sex:"Tom-cat",color:"#f0d7a5",bio:"A Towerclan warrior who helps with the night patrols."},
 Cliffspring:{clan:"Towerclan",role:"Deputy",sex:"She-cat",color:"#b9d7c4",bio:"Towerclan's deputy. She checks the rooftops and keeps track of which crossings are still safe."},
 Coldsky:{clan:"Railclan",role:"Warrior",sex:"She-cat",color:"#a9c9dc",bio:"A warrior who patrols the old railway and looks after its steel walkways and leaking platforms."},
 Reedtail:{clan:"Glassclan",role:"Medicine cat",sex:"Tom-cat",color:"#d5b5e5",bio:"The medicine cat at the botanical conservatory. He tends the surviving plants and prepares herbs for patients from the lower city."},
 Acornburr:{clan:"Rustclan",role:"Deputy",sex:"Tom-cat",color:"#e3c28b",bio:"Rustclan's deputy. He enforces the leadership's border rules and organises the scrapyard patrols."},
 Calderasnow:{clan:"Rustclan",role:"Warrior",sex:"Tom-cat",color:"#e1d7dd",bio:"A Rustclan warrior posted at the scrapyard border. He also knows the old offering site at the city's highest tower."},
 Brassstar:{clan:"Rustclan",role:"Leader",sex:"Tom-cat",color:"#d9ab75",bio:"The current leader of Rustclan, successor to Gentlestar. He controls the clan's remaining prey and patrol assignments."}
};
const places={
 street:{name:"City limits",image:"city-limits.jpg",point:[10,83],item:"sign",inspect:"Road sign",inspectText:"The sign welcomes everybody. The gates do not."},
 glass:{name:"Conservatory",image:"conservatory.jpg",point:[20,35],item:"herb",inspect:"Healing herbs",inspectText:"A small bundle of medicinal leaves. Reedtail seems not to mind."},
 rust:{name:"Scrapyard",image:"scrapyard.jpg",point:[64,75],item:"scrap",inspect:"Empty prey bones",inspectText:"Nothing left to eat here."},
 rail:{name:"Railway",image:"rail-station.jpg",point:[34,74],item:"timetable",inspect:"Timetable",inspectText:"The last train was meant to arrive at 6:14."},
 cemetery:{name:"Cemetery",image:"cemetery.jpg",point:[11,12],inspect:"Read gravestones"},
 shrine:{name:"Highest tower",image:"highest-tower.jpg",point:[78,12],item:"signal",inspect:"Broadcast plate",inspectText:"EMERGENCY BROADCAST. Some of the wires still hum."},
 camp:{name:"Towerclan camp",image:"rooftops.jpg",point:[42,22],item:"ledger",inspect:"Patrol ledger",inspectText:"Your description is listed under visitors. Somebody has added a question mark."},
 crossing:{name:"Roof crossing",image:"roof-crossing.jpg",point:[59,39],item:"marker",inspect:"Roof marker",inspectText:"White chalk marks: unsafe after rain."},
 sluice:{name:"Old spillway",image:"sluice.jpg",point:[88,55],item:"watermarks",inspect:"Water marks",inspectText:"A dark line runs around the wall above your head."},
 prison:{name:"Mud chambers",image:"mud-chambers.jpg",point:[40,91]},
 east:{name:"East road",image:"east-road.jpg",point:[92,88],item:"road",inspect:"Road marker",inspectText:"Beyond the city there are miles of empty road."}
};
const artifacts={sign:"Saffron City sign",herb:"Healing herb",screw:"Loose screw",scrap:"Prey bones",timetable:"Train timetable",signal:"Broadcast plate",ledger:"Patrol ledger",marker:"Chalk marker",watermarks:"Flood marks",road:"Road marker",offering:"Copper offering",notice:"Evacuation notice"};
const initialGraves=[
 {name:"Darkmoon",text:"beloved but not forgotten. A single wilted rose sits atop the stone."},
 {name:"Gentlestar",text:"55th leader of Rustclan. We will always remember you for your brilliant leadership."},
 {name:"Pinewing",text:"I miss you."}
];
const n=(text,bg)=>({who:"",text,bg}),p=(who,text)=>({who,text}),c=(text,to,effect={},req=null)=>({text,to,effect,req}),s=(lines,next,choices=[])=>({lines,next,choices});
const scenes={
 intro:s([n("A lost cat comes to the edge of a faraway city…"),n("Welcome to Saffron City! We welcome you.","road-sign.jpg"),n("You have been travelling for four days since your banishment."),n("You need food. Somewhere to sleep would be nice too."),n("Two paths diverge in front of you.")],null,[c("Botanical conservatory","@map",{phase:"explore",goal:"glass"}),c("Scrapyard","@map",{phase:"explore",goal:"rust"})]),
 glass_intro:s([
 n("It smells like lilies. Purple flowers grow between the trees. Some dead prey lie beside them."),
 n("A spotted cat sits alone, grinding something. He doesn't look up."),
 p("You","Where am I?"),
 p("Reedtail","This is the botanical garden."),
 n("He's chewing a strange grass. His pupils are enormous."),
 p("You","What are you eating?"),
 n("He carries on grinding herbs. Then his nose twitches."),
 p("Reedtail","You smell very lovely! Where are you from?"),
 p("You","A forest. I've been travelling for a long time."),
 p("Reedtail","I haven't heard of a forest."),
 p("You","It's very far away."),
 p("Reedtail","... That sounds wonderful. Barely any trees here. And the ones we have are mostly in pots."),
 n("He looks at you for a little too long."),
 p("You","Where can I go from here?"),
 p("Reedtail","Glassclan's here. Then there's Rustclan, Railclan and Towerclan. Don't eat anything with blue spots.")
 ],null,[c("Thank him. Ask about the plants.","glass_plants",{bond:{Reedtail:1}}),c("Leave him to his work.","glass_done")]),
 glass_plants:s([p("Reedtail","Oh! Plants! Right. This one helps with wounds. That's why I put it there."),p("Reedtail","Wait. Did I already tell you that?")],"glass_done"),
 glass_done:s([n("He returns to his work. A little bundle of healing leaves sits beside his paws.")],"@map",[]),
 rust_intro:s([n("You step on a screw. Take it?")],null,[c("YES","rust_attack",{item:"screw"}),c("NO","rust_attack")]),
 rust_attack:s([n("A tall white cat springs from a heap of metal."),p("You","What the—"),p("Calderasnow","Prepare to die!!!")],"@fight"),
 rust_win:s([n("The white cat falls to the ground. He's terribly thin."),n("The scrapyard is full of little bones. You haven't seen a single mouse."),p("Acornburr","Calderasnow. Who's this?"),p("Calderasnow","A rogue..."),p("You","I came in peace. I've been travelling for four days."),p("Acornburr","You're not welcome in Rustclan. Our leader says we chase off any cat who crosses the border."),p("You","He's starving. You're still making him fight?"),p("Acornburr","It's the rule."),n("You step back across the border. Acornburr looks satisfied."),n("He looks at Calderasnow, then walks away.")],null,[c("Use the healing herb.","rust_heal",{}, {item:"herb"}),c("Leave him for now.","@wounded")]),
 rust_wait:s([n("Calderasnow is breathing shallowly. He watches you, too tired to move.")],null,[c("Use the healing herb.","rust_heal",{}, {item:"herb"}),c("Leave him for now.","@map")]),
 rust_heal:s([n("You put the medicine where Reedtail told you. After a while, Calderasnow gets up."),p("Calderasnow","... Why?"),p("You","You looked like you needed it."),n("He looks at you a moment, then runs into the yard.")],"@healed"),
 rail_mourn:s([n("A Rustclan patrol passes you on the way to the railway. You ask about the white cat."),n("Calderasnow died before anyone came back for him.")],"rail_intro"),
 rail_intro:s([
 n("You arrive at an abandoned railway. Something moves in the bushes. You hold your ground until a sleek, dark grey cat emerges."),
 p("Coldsky","Hello, stranger. What are you doing in a place like this?"),
 n("There is grime between her paws."),
 p("You","I'm from a faraway forest."),
 p("You","Brr... It's so cold here."),
 p("Coldsky","Is it? I suppose the weather has changed. There are things you can do in other clans that you can't do here."),
 p("You","Why do you still live here?"),
 p("Coldsky","Haven't you heard? Other clans will chase you out the moment you cross their border."),
 p("Coldsky","Everyone hates being a Railclan cat. Even Railclan cats."),
 n("She pushes a loose steel plate over a puddle."),
 p("Coldsky","At least this stuff lasts. Steel. Not like wood.")
 ],null,[c("I found a screw. Would it fit?","rail_screw",{bond:{Coldsky:2},flag:"railHelp"},{item:"screw"}),c("Here. Let me help with that.","rail_help",{bond:{Coldsky:1},flag:"railHelp"}),c("What about Towerclan?","rail_city")]),
 rail_screw:s([p("Coldsky","Where'd you find that? Fits my plate. Huh. Thanks, forest cat.")],"rail_city"),
 rail_help:s([p("Coldsky","Careful. ... There. Better. You can stay on this bit.")],"rail_city"),
 rail_city:s([p("You","Can't the cats above ground help?"),p("Coldsky","They can. They don't."),p("Coldsky","When it rains, Towerclan puts guards at the stairs. We have to ask permission to go somewhere dry."),p("You","That doesn't sound fair."),p("Coldsky","Fair. That's a nice forest word."),p("Coldsky","Go to the tallest building if you're curious about the city. Cats gather there sometimes.")],null,[c("I'll come back. I mean it.","rail_promise",{bond:{Coldsky:1}}),c("Thank you for telling me.","@shrine")]),
 rail_promise:s([p("Coldsky","Don't make promises you can't keep. But... all right.")],"@shrine"),
 shrine_cal:s([n("You find Calderasnow by the tallest building, the gathering site."),p("You","You look better."),n("Calderasnow looks in your direction but stays silent."),p("Calderasnow","Do you like Saffron City?")],null,[c("Yes. I think so.","shrine_yes",{bond:{Calderasnow:1},item:"notice"}),c("Not really.","shrine_no",{bond:{Calderasnow:1},item:"notice"})]),
 shrine_cal_warm:s([p("Calderasnow","I've been kicked out of Rustclan. They can go to hell for all Starclan can care."),p("You","What is Starclan?"),p("Calderasnow","Are you kidding me? It's where the dead cats go when they... well, die. Only the good ones, I guess."),p("You","Oh. How do you know?"),p("Calderasnow","Our ancestors used to see them. It's been a while. Cats say they see them now, but half the time they've been at Reedtail's special grass."),p("You","Do you?"),p("Calderasnow","Um. Maybe? Look, we're getting off topic."),p("Calderasnow","This is the offering site. If you're not starving, you can leave something here. Maybe your dead leader will show up."),n("An old box crackles. You hear a word: evacuation."),p("You","Did you hear that?"),p("Calderasnow","Yeah. That's why I come here. I don't know who it is.")],"shrine_cal_end"),
 shrine_cal_end:s([p("Calderasnow","Towerclan's camp is up that way. They're very good at asking questions. Don't tell them everything.")],"@tower"),
 shrine_reed:s([p("Reedtail","Oh! Hello again. Or just hello. Have we met?"),p("Reedtail","Calderasnow used to leave copper here. For Starclan. The wires make funny sounds."),n("A cracked box whispers: evacuation ... north ..."),p("Reedtail","Maybe it's the humans. Maybe it's cats up there. I like to think somebody listens."),p("Reedtail","Towerclan's up the roofs. Be careful with your words there.")],"@tower"),
 tower_intro:s([p("Kestralstar","Welcome. We've heard a forest cat has been visiting the lower city."),p("You","Already?"),p("Kestralstar","We keep track of visitors. It's for everyone's safety."),p("Kestralstar","I'm Kestralstar. You'll have a warm nest here. Cliffspring will show you which roofs are safe."),p("Kestralstar","Why did you leave the forest?")],null,[c("I was told to leave.","tower_end"),c("Tell her part of the terrible thing you did.","tower_reveal",{exposure:1}),c("I would rather not say.","tower_end")]),
 tower_reveal:s([p("You","I told some cats a place was safe. I knew it wasn't. They trusted me."),p("Kestralstar","I see. Thank you for telling me."),n("Her expression doesn't change. She makes a small mark in a ledger.")],"tower_end"),
 tower_end:s([p("Kestralstar","Enjoy your stay. If Reedtail offers you anything, ask what it is before you eat it.")],"@cliff"),
 cliff_intro:s([p("Cliffspring","Hi, stranger."),p("You","Hi."),p("Cliffspring","Are you here to patrol? Don't you just love patrolling? I'm the deputy, so I patrol twice as much as the average cat."),p("You","Do you enjoy being a deputy?"),p("Cliffspring","Yes! It means you're going to be a leader one day. Isn't that exciting?")],null,[c("Yes. I suppose it is.","cliff_yes"),c("No. It sounds like a lot of work.","cliff_no")]),
 cliff_warm:s([p("You","We can go around the broken part. Nobody has to know."),p("Cliffspring","Finally. Someone who values having four working legs. Take the other end of that plank."),n("You find a safer path together.")],"cliff_end"),
 cliff_end:s([p("Cliffspring","Sometimes the key to life is just to wait."),p("You","Yes, I guess."),p("Cliffspring","So. What were you doing out in the forest?")],null,[c("Tell her about what happened in the forest.","cliff_past",{bond:{Cliffspring:1},exposure:1}),c("It was a long walk. I don't want to get into it.","cliff_walk",{bond:{Cliffspring:1}}),c("I'd rather hear about the city.","@little")]),
 cliff_past:s([p("You","Some cats got hurt because I lied to them. I knew what could happen."),p("Cliffspring","Oh. ... I don't know what to say to that."),p("Cliffspring","I'll be honest. Kestralstar asks me to write down anything unusual. I don't like lying to you.")],"@little"),
 cliff_walk:s([p("Cliffspring","Four days? Without a proper roof? I would've complained every single step.")],"@little"),
 little_intro:s([n("A dark cat watches you from a distance. For a while he says nothing."),p("Littlefall","What is your name, stranger?"),p("You","..."),p("Littlefall","I like your spots."),p("You","Thank you."),p("Littlefall","They're very peculiar!"),p("You","I'm from very far away."),p("Littlefall","Why? Why did you leave?"),p("You","It's kind of a long story."),p("Littlefall","Tell me later then.")],null,[c("Would you like to sit a little longer?","little_warm",{bond:{Littlefall:2},hunger:-12}),c("Actually... I can tell you what happened.","little_past",{bond:{Littlefall:1},exposure:1}),c("I'll see you later.","@politics")]),
 little_warm:s([n("He moves over so you have somewhere to sit."),p("Littlefall","Here. I saved half a mouse. I don't usually share these."),p("You","Why me?"),p("Littlefall","I don't know. I like talking to you. You're not from here."),n("For a moment neither of you says anything.")],"@politics"),
 little_past:s([p("You","I let somebody take the blame for what I did. That's why they sent me away."),p("Littlefall","Oh. That's... a lot."),p("Littlefall","I'll keep it quiet. I mean, unless I'm asked. Sorry. That's how it works here.")],"@politics"),
 reed_politics:s([p("Reedtail","There are three patients in the fern bed. Or four. One is a plant."),p("Reedtail","Our leader hasn't been here in moons. Everyone takes whatever herb they fancy. We've had two cats collapse this week. Nobody's keeping track of what they've taken."),p("You","Can you organise the medicines?"),p("Reedtail","I can. If somebody helps me remember who's had what.")],null,[c("Help him sort the herbs and prepare a supply rota.","reed_help",{bond:{Reedtail:2},flag:"glassSupport"}),c("Leave him to it.","@map",{flag:"glassDone"})]),
 reed_help:s([p("Reedtail","A label! Why didn't I think of a label?"),p("Reedtail","Tell the other clans we'll share medicine if they share food.")],"@map"),
 rail_politics:s([p("Coldsky","Back again. The leak's gotten worse."),p("Coldsky","I counted the dry platforms. There isn't enough space for every cat. Towerclan won't let us up without a permit."),p("You","Then we need to talk about getting you somewhere safe.")],"@debate:rail"),
 rail_support:s([p("Coldsky","If you can make them listen, I'll bring everyone to a meeting. No tunnel tolls. No guards deciding who's worth saving.")],"@map"),
 rust_politics:s([p("Brassstar","No extra mouths! No visits! And no questions about the food pile."),p("Acornburr","Our leader's orders."),p("You","There isn't any food pile."),p("Brassstar","Then stop looking at it."),p("Acornburr","... Right."),n("The leader disappears behind the scrap wall.")],null,[c("Offer a food-sharing agreement with the other clans.","rust_support",{bond:{Acornburr:1},flag:"rustSupport"}),c("Ask Calderasnow how he feels about his leader.","cal_private",{}, {alive:"Calderasnow"}),c("Leave the clan to its rules.","@map",{flag:"rustDone"})]),
 rust_support:s([p("Acornburr","Cross-clan prey? That's not..."),p("Acornburr","Fine. If they bring food, I'll talk to Brassstar. Don't make me regret this.")],"@map"),
 cal_private:s([p("Calderasnow","He sent me to fight you with nothing in my stomach."),p("Calderasnow","I wanted to be a good warrior. I don't know what that means now."),p("You","What do you want, Calderasnow?"),p("Calderasnow","I don't know. Some days I want to run. Some days I want to tear the whole place down.")],"@debate:cal"),
 cal_leave:s([p("Calderasnow","I can just... go?"),p("Calderasnow","Okay. I'll go with you when you leave. I want to see a tree that isn't in a pot.")],"@map"),
 cal_kill:s([n("You leave him with your suggestion. By morning, Brassstar is dead."),p("Calderasnow","I did it. I thought I'd feel something different."),p("Calderasnow","Can we go? Please.")],"@map"),
 cal_support:s([p("Calderasnow","Food first. Yeah. Maybe we should try food first.")],"@map"),
 cliff_politics:s([p("Cliffspring","Kestralstar wants me to mark the west roof safe. It isn't."),p("Cliffspring","I signed one of those reports last winter. A cat died."),p("You","Why did you sign it?"),p("Cliffspring","Because I'm the deputy. Because she told me to. Because I thought if I waited long enough, things would get better.")],"@debate:cliff"),
 cliff_reform:s([p("Cliffspring","Good. Everyone gets to see the real reports. Even if Her Great Majesticness doesn't like it.")],"@map"),
 cliff_coup:s([n("Cliffspring takes your words to heart. A fight breaks out in the leader's den."),n("Kestralstar is dead when the patrol arrives."),p("Cliffspring","I wanted her to stop. This wasn't..."),p("Cliffspring","Don't tell me this makes me a good leader.")],"@map"),
 grave_little:s([p("Littlefall","I suppose you've visited the other clans?"),p("You","Yes. Why?"),p("Littlefall","Do you like them?")],null,[c("Yes.","grave_like",{bond:{Littlefall:1},flag:"littleInterest"}),c("Not really.","grave_dislike")]),
 grave_warm:s([n("Littlefall doesn't answer immediately. You wonder if you upset him."),p("Littlefall","Darkmoon was my sister."),p("You","I'm sorry."),p("Littlefall","It's okay. It's the other clans who should be."),n("His expression changes. He looks at the flower."),p("Littlefall","I heard it's going to rain a lot tomorrow. You should stay on high ground."),p("You","Why are you telling me this?"),p("Littlefall","Because I like you, stranger."),n("He leaves before you can ask anything else.")],"@map"),
 grave_anger:s([p("Littlefall","Yes. I do. Every time they say it wasn't their fault."),p("Littlefall","I know. I sound awful.")],"@map"),
 final_intro:s([n("The city is quiet. A cold wind blows across the roofs."),p("Cliffspring","Have you seen Littlefall? He said something about the old barriers. I thought he was joking."),p("You","What exactly did he say?"),p("Cliffspring","That tomorrow the other clans wouldn't need the stairs anymore."),n("You remember the flower at Darkmoon's grave. You look towards the railway.")],"@final"),
 secret:s([n("You find Littlefall at the high barriers."),p("You","What are you doing?"),p("Littlefall","You can't stop me. The city's going to flood any second now."),p("You","Do you understand what you're doing?"),p("Littlefall","I'd rather not."),n("He laughs. You don't."),p("Littlefall","Darkmoon had nowhere to go. Everybody fought over the roofs and she drowned."),p("Littlefall","When the water rises, Towerclan will be the only clan left on dry ground."),p("You","There are kits down there. You know that."),p("Littlefall","I know.")],"@debate:little"),
 peace:s([p("You","Coldsky, Reedtail, Rustclan. They agreed to talk. Cliffspring will open the reports."),p("Littlefall","... And what, Darkmoon just didn't matter?"),p("You","She mattered. So do the cats still here."),n("He steps away from the gate. The council meets before dawn."),p("Littlefall","I'm not promising I won't be angry tomorrow. But I'm coming.")],"@peace"),
 mercy:s([p("Littlefall","I don't know what I'm supposed to do now."),p("You","Come back. We can deal with it in the morning."),n("He lets go of the gate. No one dies at the spillway tonight.")],"@peace"),
 little_tragedy:s([n("Littlefall loses his footing and falls onto the tracks."),n("You freeze."),n("He gets up. For a moment you're relieved."),p("You","Littlefall! Wait!"),n("He looks up at you, then disappears into the darkness."),n("He doesn't return to Towerclan that night."),n("The next morning, Coldsky tells you that Littlefall has been found dead."),n("You sit beside Darkmoon's stone. A second grave is being made."),n("You wanted to stop the flood. You cannot take back what happened.")],"@tragedy"),
 flood:s([n("You hear the city's old alarms."),n("The water comes before morning. The railway disappears first, then the gardens and scrapyard.","ending-flood.jpg"),n("From the roofs, the city looks like a lake. Pieces of buildings float across the street.","ending-flood.jpg"),p("Littlefall","... We made it."),n("You don't answer.")],"@flood"),
 flood_unseen:s([n("The bells start at midnight. By dawn the low city is gone."),n("Littlefall returns to Towerclan. He tells nobody where he has been."),n("You realise the city has changed while you were sleeping.")],"@flood"),
 detention:s([n("A patrol stops you at the stairwell."),p("Kestralstar","We've received enough reports. I cannot allow someone like you to move freely through the city."),p("You","They told you?"),p("Kestralstar","They were doing their duty."),n("You are taken down to Railclan's muddy chambers. The iron door shuts.")],"@prison"),
 prison:s([n("Water drips from the ceiling. Your paws sink into mud."),n("You thought telling the truth might make someone understand. Instead, it became another report.")],null,[c("Ask Coldsky to hear you out.","prison_escape",{}, {bond:["Coldsky",3]}),c("Remain in the chamber.","@detained")]),
 prison_escape:s([p("Coldsky","I read the report. I'm not saying what you did was fine."),p("Coldsky","But you helped us. And this isn't Towerclan's prison. Come on."),n("She opens the door. You're free, but Towerclan knows you've escaped.")],"@escaped"),
 departure:s([n("You stand at the same road where you first entered Saffron City."),n("It would be easy to say the city made you this way. You know that's not the whole truth.")],null,[c("Stay and try to repair what remains.","@end",{home:"stay"}),c("Return to the forest and face the past.","@end",{home:"return"}),c("Leave both places behind.","@end",{home:"wander"})]),
 shrine_yes:s([p("You","Yes. There's something strange about it, but I like it."),p("Calderasnow","Huh. Give it time.")],"shrine_cal_warm"),
 shrine_no:s([p("You","Not really. It's cold and everybody seems angry."),p("Calderasnow","Finally. Somebody with sense.")],"shrine_cal_warm"),
 cliff_yes:s([p("Cliffspring","Exactly! Sometimes the key to life is just to wait.")],"cliff_roof"),
 cliff_no:s([p("Cliffspring","Well. Yes. But if I patrol twice as much, surely I get to be leader twice as fast?")],"cliff_roof"),
 cliff_roof:s([n("A chunk of concrete falls away from the roof."),p("Cliffspring","... Don't move. I hate this part."),p("You","Aren't we supposed to cross here?"),p("Cliffspring","The ledger says it's safe. The building didn't read the ledger.")],null,[c("Let's go around. I can help.","cliff_warm",{bond:{Cliffspring:2},flag:"roofHelp"}),c("We should follow the patrol route.","cliff_end")]),
 grave_like:s([p("Littlefall","Really? Strange. Well, either way, I suggest you keep high ground. There are frequent floods, you know?")],"grave_flower"),
 grave_dislike:s([p("Littlefall","I see. Well, stay on high ground. There are frequent floods.")],"grave_flower"),
 grave_flower:s([n("You watch him bring a fresh flower to a grave engraved DARKMOON. You wonder who she was.")],null,[c("Who was Darkmoon?","grave_warm",{bond:{Littlefall:2},flag:"darkmoonKnown"}),c("Leave him alone.","@map",{flag:"graveTalk"})]),
 rail_verdict:s([p("Coldsky","Well? What are we going to tell Towerclan?")],null,[c("We can ask for dry platforms and a fair agreement.","rail_support",{bond:{Coldsky:2},flag:"railSupport"},{openness:["rail",2]}),c("I can't promise anything yet.","@map",{flag:"railDone"})]),
 cal_verdict:s([p("Calderasnow","So... what do I do now?")],null,[c("You can leave without hurting anyone. Come with me.","cal_leave",{bond:{Calderasnow:1},companion:true,flag:"rustDone"},{bond:["Calderasnow",3],openness:["cal",2]}),c("Rustclan needs new leadership. I won't defend Brassstar.","cal_kill",{companion:true,kill:"Brassstar",harm:2,flag:"rustDone"},{bond:["Calderasnow",3],pressure:["cal",2]}),c("Let's try a food-sharing agreement first.","cal_support",{bond:{Calderasnow:1},flag:"rustSupport"},{openness:["cal",1]}),c("It's your decision. I won't make it for you.","@map",{flag:"rustDone"})]),
 cliff_verdict:s([p("Cliffspring","I can't keep signing those reports. What do you think?")],null,[c("Tell everyone the truth. Let the council inspect the roofs.","cliff_reform",{bond:{Cliffspring:1},flag:"roofSupport"},{openness:["cliff",2]}),c("Cliffspring, you have a choice. Challenge her for the clan.","cliff_coup",{kill:"Kestralstar",harm:2,flag:"roofSupport"},{bond:["Cliffspring",3],pressure:["cliff",2]}),c("I can't tell you what to do.","@map",{flag:"roofDone"})]),
 little_verdict:s([n("You start to climb the terrace. Littlefall backs away."),p("Littlefall","Stop! Don't come any closer."),p("You","Littlefall. We can still change things.")],null,[c("The clans have agreed to talk. Come back with me.","peace",{flag:"peace"},{coalition:true,openness:["little",2]}),c("I'll go with you. We can deal with this together.","mercy",{flag:"mercy"},{bond:["Littlefall",4],flag:"roofSupport",openness:["little",3]}),c("I can't let you do this. I'll stop you if I have to.","little_duel"),c("Step aside. Let the flood happen.","flood",{harm:3})]),
 little_duel:s([p("Littlefall","You don't understand."),p("You","I'm not going to stand here while the city disappears."),n("He fixes his eyes on you. The old barrier is shaking.")],"@fight:Littlefall"),
 leader_challenge:s([p("Kestralstar","You're still here."),p("You","You let cats die because you were afraid of losing control."),p("Kestralstar","And you believe you can do better?"),p("You","Yes. I'm challenging you for leadership."),n("She closes the ledger. The patrol steps back.")],null,[c("Stand your ground.","@fight:Kestralstar"),c("Withdraw the challenge.","@map")]),
 leader_win:s([n("Kestralstar lowers her head. The patrol is silent."),p("Kestralstar","Fine. It's your clan now. Let's see what you do with it."),n("Cliffspring looks from the ledger to you."),p("Cliffspring","So. What are we doing about the west roof?"),n("For the first time, the answer is yours.")],"@leader")

};
const debates={
 rail:{cat:"Coldsky",rounds:[
 {prompt:"Towerclan won't listen to a cat like me. Why should I try?",choices:[["You know the railway better than anyone. Tell them what you need.","Hm. They'd have to listen to the facts, then.",1,0,2],["If you wait for permission, you'll lose the platform.","I know that. You don't have to remind me.",0,1,-2],["I don't know what to tell you.","Fair enough.",0,0,0]]},
 {prompt:"What happens to the kits when the next flood comes?",choices:[["We can arrange a safe route before the rain. No one should need a permit.","That's a plan I can actually work with.",1,0,2],["Make the roof cats afraid of losing the tunnel.","I'm not going to start another fight.",0,1,-3],["That's for your clan to decide.","Right. Of course.",0,0,0]]},
 {prompt:"And if Kestralstar says no?",choices:[["We'll ask the other clans to stand with you.","... All right. I'll give it a chance.",1,0,2],["Then we force the issue.","I'd rather have dry nests than another war.",0,1,-3],["I can't promise anything.","At least you're honest.",0,0,0]]}],verdict:"rail_verdict"},
 cliff:{cat:"Cliffspring",rounds:[
 {prompt:"I've waited for my turn. I don't want to lose everything now.",choices:[["Being deputy doesn't mean you have to agree with her.","I know. It's just hard to say it out loud.",1,0,2],["You've done all the work. Why should she get the credit?","... I've been thinking about that.",0,1,-3],["Maybe you should wait.","That's what I've been doing.",0,0,0]]},
 {prompt:"What am I supposed to tell the cats who trust me?",choices:[["Tell them the roofs aren't safe. They deserve to know.","Yes. I'll show them the reports.",1,0,2],["Make the leadership dispute public.","That would make it very difficult for her to ignore me.",0,1,-3],["Just keep it quiet.","That hasn't worked so far.",0,0,0]]},
 {prompt:"I want to be leader someday. Does that make me selfish?",choices:[["No. What matters is what you do with the responsibility.","That's... actually helpful.",1,0,2],["You don't owe her another season of your life.","Maybe you're right about the leadership.",0,1,-4],["I can't answer that for you.","I suppose not.",0,0,0]]}],verdict:"cliff_verdict"},
 cal:{cat:"Calderasnow",rounds:[
 {prompt:"I don't even know if I'm allowed to leave.",choices:[["You decide where you live. Nobody owns you.","I've never thought of it like that.",1,0,2],["Brassstar doesn't deserve your loyalty.","He certainly hasn't earned it lately.",0,1,-3],["You don't have to decide now.","... Okay.",0,0,0]]},
 {prompt:"What about the cats still in the scrapyard?",choices:[["We can bring food or help them make their own arrangements.","Food. Yes. That would help.",1,0,2],["The leadership is the problem, not you.","I know. I'm tired of being blamed.",0,1,-3],["They'll have to decide for themselves.","Maybe.",0,0,0]]},
 {prompt:"Where would I even go?",choices:[["You can travel with me, if that's what you want.","With you? ... I'd like that.",1,0,2],["You don't have to protect the old order.","I don't want anything to do with it.",0,1,-4],["You can take your time.","Thanks.",0,0,0]]}],verdict:"cal_verdict"},
 little:{cat:"Littlefall",rounds:[
 {prompt:"Everything's been wrong since Darkmoon died.",choices:[["Where I come from, the clans share what they have. We could try that here.","Isn't that nice? ... I don't know if we can.",1,0,2],["The cats below aren't responsible for every terrible thing that happened.","You sound like the other clans.",1,0,1],["I don't have an answer for that.","... Neither do I.",0,0,0]]},
 {prompt:"Even if I stopped now, what would change?",choices:[["You can still change how things are. Start by coming back.","You really think they'd listen?",1,0,2],["There are cats below who don't even know what's happening.","I know. I know.",1,0,1],["I can't make that choice for you.","No. You can't.",0,0,0]]},
 {prompt:"I don't want to be here when the rain comes.",choices:[["You don't have to face this alone. Step back from the barrier.","... I wish it were that easy.",1,0,2],["We can talk to Cliffspring. You don't need to do anything tonight.","Cliffspring. Right.",1,0,1],["I need you to stop. The city is in danger.","I heard you.",0,0,0]]}],verdict:"little_verdict"}
};
const endings={
 peace:{title:"The morning after",text:"The low city still stands. There are leaks, empty nests and arguments at the council. Nothing is fixed in a single night."},
 flood:{title:"Above the water",text:"Towerclan survives on the roofs. The other three territories are gone. The silence below is not peace."},
 tragedy:{title:"A name on a stone",text:"The gates remain closed. Littlefall's name is added to the cemetery. The city is alive, but the choice that saved it is not something you can undo."},
 detained:{title:"The muddy chambers",text:"You remain behind the iron door. The city continues without you. You never learn whether it gets better."},
 escaped:{title:"Outside the ledger",text:"You slip away from Towerclan's records. The city is still full of problems. For now, it has one fewer prisoner."},
 leader:{title:"The highest seat",text:"The patrol answers to you now. The ledger is yours to keep, burn, or rewrite. The roof still needs repairing."}
};
root.EXILE_STORY={cats,places,artifacts,initialGraves,scenes,debates,endings};
})(globalThis);
