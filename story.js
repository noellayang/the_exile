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
 rail_intro:s([n("An abandoned railway stretches into a black tunnel. Something moves in the bushes."),p("Coldsky","Hello, stranger. Which clan are you from?"),p("You","A faraway forest."),p("Coldsky","Forest. Is that a clan?"),p("You","No. It's a place with trees."),p("Coldsky","We've got three. Don't get excited. Two are dead."),n("A drop of black water hits the platform. Coldsky kicks a metal plate over the puddle."),p("Coldsky","Mind your paws. The water's foul. Winter's worse. It freezes the ladders."),p("Coldsky","See this? Steel. Good steel. Nothing grows on it if you keep it clean.")],null,[c("Offer the screw from the scrapyard.","rail_screw",{bond:{Coldsky:2},flag:"railHelp"},{item:"screw"}),c("Help her move a loose plate.","rail_help",{bond:{Coldsky:1},flag:"railHelp"}),c("Ask about the city.","rail_city")]),
 rail_screw:s([p("Coldsky","Where'd you find that? Fits my plate. Huh. Thanks, forest cat.")],"rail_city"),
 rail_help:s([p("Coldsky","Careful. ... There. Better. You can stay on this bit.")],"rail_city"),
 rail_city:s([p("Coldsky","Towerclan owns the roofs. Got all the dry ground, still wants the north tunnel."),p("Coldsky","We don't need a ruler. We need a winter that doesn't kill us."),p("Coldsky","You should go up to the highest tower if you want to understand this place. There's usually a Rustclan cat there.")],null,[c("Promise to come back and help.","rail_promise",{bond:{Coldsky:1}}),c("Thank her and leave.","@shrine")]),
 rail_promise:s([p("Coldsky","Don't make promises you can't keep. But... all right.")],"@shrine"),
 shrine_cal:s([n("The highest building in the city hums. A copper offering sits under the power lines."),p("Calderasnow","YOU!"),p("Calderasnow","Oh. Sorry. I thought— never mind."),p("Calderasnow","You put something metal down here. Starclan hears it through the wires."),p("You","How do you know?"),p("Calderasnow","Gentlestar told me. And then... well. He's dead. I don't know if it still works."),n("A cracked box spits out a strange noise. ... evacuation ... north ..."),p("Calderasnow","Sometimes they sound like that.")],null,[c("Stay and listen with him.","shrine_cal_warm",{bond:{Calderasnow:1},item:"notice"}),c("Ask about the old recording.","shrine_cal_end",{item:"notice"})]),
 shrine_cal_warm:s([p("Calderasnow","You don't have to say anything. I just... usually do this alone.")],"shrine_cal_end"),
 shrine_cal_end:s([p("Calderasnow","Towerclan's camp is up that way. They're very good at asking questions. Don't tell them everything.")],"@tower"),
 shrine_reed:s([p("Reedtail","Oh! Hello again. Or just hello. Have we met?"),p("Reedtail","Calderasnow used to leave copper here. For Starclan. The wires make funny sounds."),n("A cracked box whispers: evacuation ... north ..."),p("Reedtail","Maybe it's the humans. Maybe it's cats up there. I like to think somebody listens."),p("Reedtail","Towerclan's up the roofs. Be careful with your words there.")],"@tower"),
 tower_intro:s([p("Kestralstar","Welcome. We've heard a forest cat has been visiting the lower city."),p("You","Already?"),p("Kestralstar","We keep track of visitors. It's for everyone's safety."),p("Kestralstar","I'm Kestralstar. You'll have a warm nest here. Cliffspring will show you which roofs are safe."),p("Kestralstar","Why did you leave the forest?")],null,[c("I was told to leave.","tower_end"),c("Tell her part of the terrible thing you did.","tower_reveal",{exposure:1}),c("I would rather not say.","tower_end")]),
 tower_reveal:s([p("You","I told some cats a place was safe. I knew it wasn't. They trusted me."),p("Kestralstar","I see. Thank you for telling me."),n("Her expression doesn't change. She makes a small mark in a ledger.")],"tower_end"),
 tower_end:s([p("Kestralstar","Enjoy your stay. If Reedtail offers you anything, ask what it is before you eat it.")],"@cliff"),
 cliff_intro:s([p("Cliffspring","Right. Roofs. Step where I step."),n("A piece of concrete falls into the street below."),p("Cliffspring","... I meant to do that. Very educational."),p("Cliffspring","All right, I hate this building. Can we go round? The patrol ledger says it's safe. The building has not read the ledger.")],null,[c("Help her find a safer route.","cliff_warm",{bond:{Cliffspring:2},flag:"roofHelp"}),c("Tell her she should follow the rules.","cliff_end")]),
 cliff_warm:s([p("Cliffspring","Finally. A cat with a brain. Take the other end of this plank, will you?")],"cliff_end"),
 cliff_end:s([p("Cliffspring","You look like you've got a story. Not the fun kind.")],null,[c("Tell her about what happened in the forest.","cliff_past",{bond:{Cliffspring:1},exposure:1}),c("Tell her about the long walk instead.","cliff_walk",{bond:{Cliffspring:1}}),c("Change the subject.","@little")]),
 cliff_past:s([p("You","Some cats got hurt because I lied to them. I knew what could happen."),p("Cliffspring","Oh. ... I don't know what to say to that."),p("Cliffspring","I'll be honest. Kestralstar asks me to write down anything unusual. I don't like lying to you.")],"@little"),
 cliff_walk:s([p("Cliffspring","Four days? Without a proper roof? I would've complained every single step.")],"@little"),
 little_intro:s([p("Littlefall","New cat! I made it down three floors without using the stairs. Want to see?"),p("You","... No."),p("Littlefall","Good call. Kestralstar says the stairs are for cats who want to live."),p("Littlefall","You seen the other clans yet? Bet they were lovely."),p("Littlefall","Sorry. That came out stupid. Want to sit?")],null,[c("Sit with him and share a meal.","little_warm",{bond:{Littlefall:2},hunger:-12}),c("Tell him about the forest incident.","little_past",{bond:{Littlefall:1},exposure:1}),c("Go back to your nest.","@politics")]),
 little_warm:s([p("Littlefall","I saved the bit you actually eat. Not the tail. I know, devastating."),p("Littlefall","You're not from here. It's nice talking to somebody who doesn't already know me.")],"@politics"),
 little_past:s([p("You","I let somebody take the blame for what I did. That's why they sent me away."),p("Littlefall","Oh. That's... a lot."),p("Littlefall","I'll keep it quiet. I mean, unless I'm asked. Sorry. That's how it works here.")],"@politics"),
 reed_politics:s([p("Reedtail","There are three patients in the fern bed. Or four. One is a plant."),p("Reedtail","Our leader hasn't been here in moons. Everyone takes whatever herb they fancy. We've had two cats collapse this week. Nobody's keeping track of what they've taken."),p("You","Can you organise the medicines?"),p("Reedtail","I can. If somebody helps me remember who's had what.")],null,[c("Help him sort the herbs and prepare a supply rota.","reed_help",{bond:{Reedtail:2},flag:"glassSupport"}),c("Leave him to it.","@map",{flag:"glassDone"})]),
 reed_help:s([p("Reedtail","A label! Why didn't I think of a label?"),p("Reedtail","Tell the other clans we'll share medicine if they share food.")],"@map"),
 rail_politics:s([p("Coldsky","Back again. The leak's gotten worse."),p("Coldsky","I've got a list of dry platforms. Could use cats to move the kits. Towerclan won't let us up without a permit.")],null,[c("Offer to negotiate open access to dry ground.","rail_support",{bond:{Coldsky:2},flag:"railSupport"}),c("Leave the problem to Railclan.","@map",{flag:"railDone"})]),
 rail_support:s([p("Coldsky","If you can make them listen, I'll bring everyone to a meeting. No tunnel tolls. No guards deciding who's worth saving.")],"@map"),
 rust_politics:s([p("Brassstar","No extra mouths! No visits! And no questions about the food pile."),p("Acornburr","Our leader's orders."),p("You","There isn't any food pile."),p("Brassstar","Then stop looking at it."),p("Acornburr","... Right."),n("The leader disappears behind the scrap wall.")],null,[c("Offer a food-sharing agreement with the other clans.","rust_support",{bond:{Acornburr:1},flag:"rustSupport"}),c("Ask Calderasnow how he feels about his leader.","cal_private",{}, {alive:"Calderasnow"}),c("Leave the clan to its rules.","@map",{flag:"rustDone"})]),
 rust_support:s([p("Acornburr","Cross-clan prey? That's not..."),p("Acornburr","Fine. If they bring food, I'll talk to Brassstar. Don't make me regret this.")],"@map"),
 cal_private:s([p("Calderasnow","He sent me to fight you with nothing in my stomach."),p("Calderasnow","I wanted to be a good warrior. I don't know what that means now."),p("Calderasnow","Some days I think I'll leave. Then I look at the yard and I can't.")],null,[c("Tell him he can leave without hurting anyone.","cal_leave",{bond:{Calderasnow:1},companion:true,flag:"rustDone"},{bond:["Calderasnow",3]}),c("Push him toward a violent overthrow.","cal_kill",{companion:true,kill:"Brassstar",harm:2,flag:"rustDone"},{bond:["Calderasnow",3]}),c("Listen and offer to arrange a food-sharing agreement.","cal_support",{bond:{Calderasnow:1},flag:"rustSupport"}),c("Let him make his own decision.","@map",{flag:"rustDone"})]),
 cal_leave:s([p("Calderasnow","I can just... go?"),p("Calderasnow","Okay. I'll go with you when you leave. I want to see a tree that isn't in a pot.")],"@map"),
 cal_kill:s([n("You leave him with your suggestion. By morning, Brassstar is dead."),p("Calderasnow","I did it. I thought I'd feel something different."),p("Calderasnow","Can we go? Please.")],"@map"),
 cal_support:s([p("Calderasnow","Food first. Yeah. Maybe we should try food first.")],"@map"),
 cliff_politics:s([p("Cliffspring","Kestralstar wants me to mark the west roof safe. It isn't."),p("Cliffspring","I signed one of those reports last winter. A cat died. I'm not doing it again.")],null,[c("Back her plan for open inspections and a public council.","cliff_reform",{bond:{Cliffspring:1},flag:"roofSupport"}),c("Turn her anger against Kestralstar.","cliff_coup",{kill:"Kestralstar",harm:2,flag:"roofSupport"},{bond:["Cliffspring",3]}),c("Stay out of it.","@map",{flag:"roofDone"})]),
 cliff_reform:s([p("Cliffspring","Good. Everyone gets to see the real reports. Even if Her Great Majesticness doesn't like it.")],"@map"),
 cliff_coup:s([n("Cliffspring takes your words to heart. A fight breaks out in the leader's den."),n("Kestralstar is dead when the patrol arrives."),p("Cliffspring","I wanted her to stop. This wasn't..."),p("Cliffspring","Don't tell me this makes me a good leader.")],"@map"),
 grave_little:s([n("Littlefall is standing beside Darkmoon's stone. He didn't bring a flower."),p("Littlefall","That's my sister. Older than me."),p("Littlefall","She drowned during the last fight over the roofs. Everyone wanted high ground. Nobody wanted her."),p("Littlefall","Sorry. Not really a fun visit, is it?")],null,[c("Sit beside him without making excuses.","grave_warm",{bond:{Littlefall:2},flag:"graveTalk"}),c("Ask whether he blames the lower clans.","grave_anger",{bond:{Littlefall:1},flag:"graveTalk"}),c("Leave him alone.","@map",{flag:"graveTalk"})]),
 grave_warm:s([p("Littlefall","Thanks. You can stay. Just for a bit.")],"@map"),
 grave_anger:s([p("Littlefall","Yes. I do. Every time they say it wasn't their fault."),p("Littlefall","I know. I sound awful.")],"@map"),
 final_intro:s([n("The city goes quiet. The river is high tonight."),n("Littlefall has left his nest. You see his tracks heading towards the spillway.")],"@final"),
 secret:s([p("Littlefall","You followed me."),p("Littlefall","Darkmoon had nowhere to go. The ground clans fought us for the roofs and she drowned."),p("Littlefall","I found the old gates. If the low city floods, Towerclan will be the only clan on dry ground."),p("You","That includes the nursery. All of them."),p("Littlefall","I know."),p("Littlefall","I thought I'd feel better saying it out loud.")],null,[c("Bring the clans together. Tell him there is another way.","peace",{flag:"peace"},{coalition:true}),c("Refuse to help. Ask him to come back with you.","mercy",{flag:"mercy"},{bond:["Littlefall",4],flag:"roofSupport"}),c("Exploit his grief and turn him against himself.","little_tragedy",{kill:"Littlefall",harm:3}),c("Let him carry out his plan.","flood",{harm:3})]),
 peace:s([p("You","Coldsky, Reedtail, Rustclan. They agreed to talk. Cliffspring will open the reports."),p("Littlefall","... And what, Darkmoon just didn't matter?"),p("You","She mattered. So do the cats still here."),n("He steps away from the gate. The council meets before dawn."),p("Littlefall","I'm not promising I won't be angry tomorrow. But I'm coming.")],"@peace"),
 mercy:s([p("Littlefall","I don't know what I'm supposed to do now."),p("You","Come back. We can deal with it in the morning."),n("He lets go of the gate. No one dies at the spillway tonight.")],"@peace"),
 little_tragedy:s([n("You use what he told you in confidence. Littlefall leaves before dawn."),n("Littlefall dies by suicide before dawn. The gate remains closed."),n("The city is spared, but there is no clean way to tell the story of what you did.")],"@peace"),
 flood:s([n("The water comes before morning. The railway disappears first, then the gardens and scrapyard."),n("From the roofs, the city looks like a lake. No voices come from below."),p("Littlefall","... We made it."),n("He looks down. You don't reply.")],"@flood"),
 flood_unseen:s([n("The bells start at midnight. By dawn the low city is gone."),n("Littlefall returns to Towerclan. He tells nobody where he has been."),n("You realise the city has changed while you were sleeping.")],"@flood"),
 detention:s([n("A patrol stops you at the stairwell."),p("Kestralstar","We've received enough reports. I cannot allow someone like you to move freely through the city."),p("You","They told you?"),p("Kestralstar","They were doing their duty."),n("You are taken down to Railclan's muddy chambers. The iron door shuts.")],"@prison"),
 prison:s([n("Water drips from the ceiling. Your paws sink into mud."),n("You thought telling the truth might make someone understand. Instead, it became another report.")],null,[c("Ask Coldsky to hear you out.","prison_escape",{}, {bond:["Coldsky",3]}),c("Remain in the chamber.","@detained")]),
 prison_escape:s([p("Coldsky","I read the report. I'm not saying what you did was fine."),p("Coldsky","But you helped us. And this isn't Towerclan's prison. Come on."),n("She opens the door. You're free, but Towerclan knows you've escaped.")],"@escaped"),
 departure:s([n("You stand at the same road where you first entered Saffron City."),n("It would be easy to say the city made you this way. You know that's not the whole truth.")],null,[c("Stay and try to repair what remains.","@end",{home:"stay"}),c("Return to the forest and face the past.","@end",{home:"return"}),c("Leave both places behind.","@end",{home:"wander"})])
};
const endings={
 peace:{title:"The morning after",text:"The low city still stands. There are leaks, empty nests and arguments at the council. Nothing is fixed in a single night."},
 flood:{title:"Above the water",text:"Towerclan survives on the roofs. The other three territories are gone. The silence below is not peace."},
 tragedy:{title:"A name on a stone",text:"The gates remain closed. Littlefall's name is added to the cemetery. The city is alive, but the choice that saved it is not something you can undo."},
 detained:{title:"The muddy chambers",text:"You remain behind the iron door. The city continues without you. You never learn whether it gets better."},
 escaped:{title:"Outside the ledger",text:"You slip away from Towerclan's records. The city is still full of problems. For now, it has one fewer prisoner."}
};
root.EXILE_STORY={cats,places,artifacts,initialGraves,scenes,endings};
})(globalThis);
