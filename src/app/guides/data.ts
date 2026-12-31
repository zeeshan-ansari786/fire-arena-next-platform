export type GuideSection={heading:string;body:string[];bullets?:string[]};
export type Guide={slug:string;title:string;summary:string;category:string;minutes:number;
 sections:GuideSection[];tips:string[]};

export const guides:Guide[]=[
{slug:"first-custom-room",title:"Join your first custom room",category:"Getting started",minutes:4,
 summary:"From finding a tournament to entering the room on time, without last-minute panic.",
 sections:[
  {heading:"Pick the right match first",body:[
   "Open the tournaments list and read three things before anything else: mode, map and start time. Solo means you play alone, duo means two players, and squad means four. If the mode needs teammates, your full roster must be ready before you register — a half-filled roster is the most common reason a slot is wasted.",
   "Check the start time in IST and keep a buffer. If the match starts at 8:00 PM, plan to be free from 7:30 PM. Custom rooms do not wait for one player."],
   bullets:["Mode and map suit your play style","Start time fits your schedule with 30 minutes spare","For duo and squad, every teammate has confirmed"]},
  {heading:"Register with correct details",body:[
   "Enter your own Free Fire UID and in-game nickname exactly as they appear in the game. One wrong digit in the UID can make your result impossible to verify later, because the result screenshot and the registration will not match.",
   "If slots are full, you may be waitlisted. A waitlisted place is not a confirmed slot — watch your notifications, because a confirmed place can open when another player cancels."]},
  {heading:"Check in, then wait for the room",body:[
   "Check-in usually opens 30 minutes before the start and closes at the start time. Checking in tells the organizer you are actually present. Players who do not check in can lose their slot to the waitlist.",
   "Room ID and password are released close to the start, normally about 10 minutes before, and only to checked-in players. This timing is deliberate: it stops the room details from being shared outside the match."]},
  {heading:"Inside the room",body:[
   "Join with the same account and nickname you registered with. Sit in your assigned slot if the organizer gives slot numbers, and do not start shouting in room chat for the password — if you can see the room, you are already in.",
   "If you get disconnected before the match starts, rejoin quickly and inform the organizer through support after the match with your UID and the tournament name."]}],
 tips:["Screenshot your registration confirmation.","Keep your phone charged and on a stable network from check-in time.","Never share the room password outside the match."]},

{slug:"check-in-and-room-release",title:"Check-in and room release, explained",category:"Match day",minutes:3,
 summary:"Why check-in exists, when the room opens, and what to do if you are late or waitlisted.",
 sections:[
  {heading:"The match-day clock",body:[
   "Every Fire Arena match runs on a simple clock. Registration closes before the start, check-in opens about 30 minutes before, the room is released about 10 minutes before, and the match begins at the listed start time. All times on the site are shown in IST.",
   "Knowing this clock removes most match-day stress. If it is 7:45 PM for an 8:00 PM match and you have not checked in, check-in is your only job — not finding the room password."],
   bullets:["About 30 minutes before: check-in opens","About 10 minutes before: room ID and password release","At start time: check-in closes and the match begins"]},
  {heading:"Why check-in protects your slot",body:[
   "Many players register and then do not show up. Check-in separates real players from empty registrations, so the organizer can promote waitlisted players who are actually online and ready.",
   "If you are confirmed but do not check in, your slot can be given away. If you are waitlisted, checking the site and your notifications near the start genuinely improves your chance of playing."]},
  {heading:"If the room details are not visible",body:[
   "First confirm three things: you are logged in with the same account, your registration is confirmed (not waitlisted or cancelled), and you have checked in. Room details are only shown to checked-in, confirmed players after the release time.",
   "If all three are true and the room is still not visible a few minutes after release, open a support ticket with the tournament name and your UID. Do not create multiple tickets for the same match."]},
  {heading:"Delays happen — read the notice",body:[
   "An organizer can delay a match, for example when a previous room runs long. When that happens the start, check-in and room times move together and a delay reason is shown. Trust the updated time on the tournament page over any old screenshot or message."]}],
 tips:["Set a phone alarm for check-in time, not only start time.","Waitlisted? Stay online until the start — promotions are time-sensitive."]},

{slug:"points-system-explained",title:"The points system, explained simply",category:"Results",minutes:4,
 summary:"Placement points plus kill points, with a worked example you can check yourself.",
 sections:[
  {heading:"Two ways to earn points",body:[
   "Your score in a battle-royale match has two parts. Placement points reward how long you survive and where you finish. Kill points reward eliminations: one point for every kill. Your total is placement points plus kill points, minus any penalty points if a rule was broken."],
   bullets:["1st place: 12 points","2nd place: 9 points","3rd place: 7 points","4th place: 5 points","5th place: 4 points","6th place: 3 points","7th place: 2 points","8th place: 1 point","9th place or lower: 0 placement points","Every kill: 1 point"]},
  {heading:"A worked example",body:[
   "Suppose your squad finishes 3rd with 6 kills. Placement gives 7 points and kills give 6 points, so the total is 13 points.",
   "Now compare a team that finishes 1st with only 2 kills: 12 plus 2 equals 14 points. And a team that finishes 8th with 10 kills gets 1 plus 10, which is 11 points. So winning still matters most, but an aggressive early game can beat a passive top finish."]},
  {heading:"Why survival alone is not enough",body:[
   "Hiding until the final zone gives placement points but almost no kill points. Rushing every fight gives kills but risks an early exit with zero placement points. The system is built so balanced play — smart rotations, taking winnable fights, and surviving to the end — scores best over many matches."]},
  {heading:"Penalties and corrections",body:[
   "Penalty points can be applied for rule breaks, such as playing with an unregistered account. If a result is corrected after verification, the points are recalculated with the same formula and the correction is recorded, so the table never changes silently."]}],
 tips:["Late game, placement jumps are worth more than one risky kill.","Early game, safe kills are almost free points."]},

{slug:"squad-roster-and-captain",title:"Squad roster and the captain's job",category:"Teams",minutes:4,
 summary:"What a captain must collect before registering, and how to keep a roster match-ready.",
 sections:[
  {heading:"The roster is a promise",body:[
   "For a squad match, the captain registers four players: their UIDs and nicknames. Those four accounts are the ones allowed to play. Swapping in a different friend at room time with a different UID can invalidate the result, even if the substitute plays honestly.",
   "Collect every teammate's UID and nickname before registration opens, and double-check the digits with each player. Copying from a screenshot is where most UID mistakes happen."],
   bullets:["Four confirmed players, not three plus hope","UID and nickname checked with each player","One substitute agreed in advance, in case someone drops"]},
  {heading:"Build the team before match day",body:[
   "Create your team on the Teams page and invite members with the invite link. The link is single-use and expires, so send a fresh one to each player and do not post it publicly — anyone holding the link can join.",
   "A saved team makes the next registration faster and shows everyone who the captain is. If the captain changes, transfer the captain role instead of creating a new team, so the member list stays intact."]},
  {heading:"Match-day duties",body:[
   "The captain checks in, receives the room details, and makes sure all four players join the correct room and slot. The captain is also the person who submits the result screenshot and raises a dispute if something looks wrong.",
   "Keep communication in one place. If one player is missing five minutes before the start, the captain decides quickly: play short-handed if the rules allow it, or inform the organizer. Silence helps nobody."]},
  {heading:"After the match",body:[
   "Submit the result promptly while the screenshot is fresh, and keep the original screenshot until the result is verified. If a teammate repeatedly misses matches, remove them from the team so the roster stays honest for the next registration."]}],
 tips:["Keep a notes file with every teammate's UID and nickname.","Send invite links privately, one per player."]},

{slug:"screenshot-proof-and-results",title:"Screenshot proof and verified results",category:"Results",minutes:3,
 summary:"What a good result screenshot shows, and how provisional results become verified.",
 sections:[
  {heading:"Take the screenshot immediately",body:[
   "The best proof is the match result screen taken as soon as the match ends. It should clearly show your placement and kills, and your nickname. A cropped or edited image creates doubt and slows verification for everyone.",
   "Take two screenshots if you can: the result screen and the scoreboard. Keep the originals on your phone until the result shows as verified."],
   bullets:["Placement visible","Kills visible","Nickname matches the registered nickname","Original image, not edited or filtered"]},
  {heading:"Provisional first, verified later",body:[
   "When a result is submitted it is provisional: recorded, but not final. An organizer or admin checks it against the screenshot and the room record. Only then does it become verified and count fully for points tables and player performance.",
   "This two-step process is why a result can appear quickly but change slightly later. A correction is not cheating by the organizer — it is the verification step doing its job, and corrections keep a record of what changed and why."]},
  {heading:"Common reasons a result is questioned",body:[
   "The usual problems are simple: the UID or nickname does not match the registration, the screenshot is from a different match, the placement and kills are not readable, or two players claim the same result. Most of these are avoided by registering correct details and screenshotting the right screen."]},
  {heading:"If your result looks wrong",body:[
   "Do not argue in room chat. Raise a dispute from the match with a short, clear reason and your screenshot proof. A dispute that says what is wrong and shows evidence gets resolved faster than a long complaint without proof."]}],
 tips:["Screenshot first, celebrate second.","Keep proof until the result is verified, not just submitted."]},

{slug:"fair-play-and-disputes",title:"Fair play rules and raising a dispute",category:"Fair play",minutes:4,
 summary:"The behaviour that keeps custom rooms clean, and how to dispute a result properly.",
 sections:[
  {heading:"Play on your own account",body:[
   "Register and play with your own Free Fire account and UID. Playing on someone else's account, or letting a stronger player play for you, breaks the basic trust of the tournament and can lead to penalty points, result removal, or a ban.",
   "Teaming with opponents, stream-sniping, exploiting bugs, and using any hack or modified client are treated the same way: the match result does not stand."],
   bullets:["Your account, your UID, your nickname","No teaming with other squads","No hacks, panels, or modified clients","No sharing room details with outsiders"]},
  {heading:"Respect the room",body:[
   "Custom rooms run on organizer time. Abusing other players, spamming room chat, or deliberately delaying the start makes matches worse for everyone and can be reported. Competitive banter is fine; harassment is not."]},
  {heading:"How to raise a dispute that gets solved",body:[
   "A good dispute has three parts: which tournament and match, exactly what is wrong, and proof. For example: the tournament name, 'my placement shows 6th but the screenshot shows 3rd', and the result screenshot.",
   "Raise it soon after the match while records are fresh. One clear dispute per problem is enough — duplicates slow the queue for everyone, including you."]},
  {heading:"What happens after you dispute",body:[
   "An admin reviews the result, the proof, and the room record, then records a decision. If the result changes, the correction and its reason are kept in the result history. If the dispute is rejected, the decision explains why, so you are not left guessing."]}],
 tips:["Proof beats volume: one screenshot settles most arguments.","Dispute the result, not the person."]},

{slug:"find-teammates-looking-for-team",title:"Find teammates with Looking for Team",category:"Teams",minutes:3,
 summary:"Write a post that good players answer, and judge replies before you invite anyone.",
 sections:[
  {heading:"Say what you need, clearly",body:[
   "A Looking for Team post works when it answers four questions: which mode, which role you need, which language you speak in voice chat, and when you usually play. 'Need squad player' tells nobody anything. 'Squad, need rusher, Hindi voice, daily 8 PM' gets real replies.",
   "Posts expire after a few days so the board stays fresh. If you are still looking, post again with updated details instead of expecting an old post to work forever."],
   bullets:["Mode: solo, duo or squad","Role: rusher, sniper, support, or all-rounder","Language you use in voice chat","Your usual playing time"]},
  {heading:"Check before you invite",body:[
   "Before sending a team invite, play one normal match together. Check the basics: does the player use voice, follow calls, and show up on time? Skill matters, but reliability wins tournaments because a missing player scores zero.",
   "Confirm the player's UID and nickname for registration, and make sure they understand check-in and room timings before match day."]},
  {heading:"Invite safely",body:[
   "Team invite links are single-use and expire. Send the link privately to the one player you chose, and generate a new link for the next player. Never post an invite link in a public group — the first person to click it takes the slot, whoever they are."]},
  {heading:"When you find your squad, remove the post",body:[
   "Once your roster is full, delete your Looking for Team post. It stops new messages you do not need and keeps the board useful for players who are still searching."]}],
 tips:["Reliable and average beats brilliant and absent.","One trial match before a tournament saves a ruined slot."]},

{slug:"organizer-hosting-checklist",title:"Organizer hosting checklist",category:"Organizers",minutes:5,
 summary:"Create, publish, run and close a tournament cleanly, step by step.",
 sections:[
  {heading:"Before you publish",body:[
   "Create the tournament as a draft first. Write a clear title, mode, map, slot count and rules, and set the start time carefully in IST. Check-in and room-release times are derived from the start, so one wrong start time breaks the whole match-day clock.",
   "Decide the roster rule in advance: solo, duo or squad, and whether substitutes are allowed. Players register based on what you publish, so changing rules after registration is unfair."],
   bullets:["Title, mode and map are unambiguous","Start time checked in IST","Slots match the mode (for example 12 squads or 48 solo)","Rules cover substitutes, proof and disputes"]},
  {heading:"Publish and watch registrations",body:[
   "Publish the draft to open registration. Watch the confirmed and waitlist counts: a long waitlist means demand for another room or a second match, while slow registration may mean the time slot is wrong for your audience.",
   "Fire Arena tournaments are free-entry with points tables. Real-money entry fees and prize pools are disabled, so do not promise cash prizes in the description or rules."]},
  {heading:"Match day operations",body:[
   "Create the custom room in game, then save the room ID and password in the organizer panel close to release time. Release is timed so only checked-in players see it; saving it early is fine, sharing it outside the panel is not.",
   "If you must delay, use the delay action with a short honest reason — start, check-in and room times move together and players see the notice. If you must cancel, cancel with a reason rather than silently not showing up."],
   bullets:["Room created and details saved in the panel","Delay or cancel always carries a reason","Waitlisted players promoted as slots free up"]},
  {heading:"Close the match properly",body:[
   "After the match, review submitted results against screenshots, verify the correct ones, and correct mistakes with a reason so the history stays transparent. Resolve disputes with a written decision, even when the answer is no.",
   "A cleanly closed match — verified results, answered disputes, no pending questions — is what brings players back to your next tournament."]}],
 tips:["Draft first, publish when the details are final.","Never share room details outside the organizer panel."]},
];

export const guideBySlug=(slug:string)=>guides.find(g=>g.slug===slug);
