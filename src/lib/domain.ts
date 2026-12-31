export const PLACEMENT_POINTS:Record<number,number>={1:12,2:9,3:7,4:5,5:4,6:3,7:2,8:1};
export function scoreBR(placement:number,kills:number,penalty=0){if(!Number.isInteger(placement)||placement<1||placement>48)throw new Error("Invalid placement");if(!Number.isInteger(kills)||kills<0||kills>100)throw new Error("Invalid kills");const placementPoints=PLACEMENT_POINTS[placement]??0;const killPoints=kills;return{placementPoints,killPoints,penaltyPoints:penalty,points:Math.max(0,placementPoints+killPoints-penalty)}}
export type ModeInfo={label:string;teamSize:number|null;unit:string;teammates:number|null};
export function modeInfo(mode:string|null|undefined):ModeInfo{const m=(mode??"").trim().toLowerCase();
 if(m==="squad"||m==="4v4")return{label:"Squad",teamSize:4,unit:"squads",teammates:3};
 if(m==="duo"||m==="2v2")return{label:"Duo",teamSize:2,unit:"duos",teammates:1};
 if(m==="solo"||m==="1v1")return{label:m==="1v1"?"1v1":"Solo",teamSize:1,unit:"player slots",teammates:0};
 return{label:"Mode unavailable",teamSize:null,unit:"slots",teammates:null}}
export function teamSizeForMode(mode:string){return modeInfo(mode).teamSize??1}
export function capacityText(registered:number,slots:number,mode:string){const u=modeInfo(mode).unit;
 if(!Number.isFinite(slots)||slots<=0)return"Tournament capacity unavailable";
 const filled=Math.max(0,Math.min(registered,slots));return`Tournament capacity, ${filled} of ${slots} ${u} filled`}
export function statusLabel(status:string){return({open:"Registration open",checkin:"Check-in open",live:"Live now",completed:"Completed",cancelled:"Cancelled",draft:"Draft"} as Record<string,string>)[status]??"Status unavailable"}
export function joinableLabel(count:number,source:string){if(source==="error")return"Tournaments unavailable — retry";
 if(source==="demo")return"Demo preview — sample tournaments";
 if(count===0)return"No tournaments open right now";
 if(count===1)return"1 tournament open for registration";
 return`${count} tournaments open for registration`}
export function passwordRules(p:string){return[{label:"At least 10 characters",ok:p.length>=10},{label:"One uppercase letter (A-Z)",ok:/[A-Z]/.test(p)},{label:"One lowercase letter (a-z)",ok:/[a-z]/.test(p)},{label:"One number (0-9)",ok:/[0-9]/.test(p)},{label:"One special character",ok:/[^A-Za-z0-9]/.test(p)},{label:"Not recently used (checked when you submit)",ok:p.length>=10}]}
export const passwordOk=(p:string)=>passwordRules(p).slice(0,5).every(r=>r.ok);
export function formatIST(d:Date|string){return new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"}).format(new Date(d))+" IST"}
export type NextAction={label:string;href?:string;at?:string};
export function nextAction(input:{status:string;startsAt:Date;checkinOpensAt?:Date|null;roomReleaseAt?:Date|null;checkedIn?:boolean;rosterMissing?:number;delayReason?:string|null;now?:Date}):NextAction{const now=input.now??new Date();if(input.status==="cancelled")return{label:"Match cancelled"};if(input.delayReason)return{label:`Host delayed: ${input.delayReason}`};if((input.rosterMissing??0)>0)return{label:`${input.rosterMissing} teammate missing`};const checkin=input.checkinOpensAt??new Date(input.startsAt.getTime()-30*60000);const room=input.roomReleaseAt??new Date(input.startsAt.getTime()-10*60000);if(!input.checkedIn&&now<checkin)return{label:`Check in by ${formatIST(new Date(input.startsAt.getTime()-5*60000))}`,at:checkin.toISOString()};if(!input.checkedIn&&now<input.startsAt)return{label:"Check in now"};if(now<room)return{label:`Room opens at ${formatIST(room)}`,at:room.toISOString()};if(now<new Date(input.startsAt.getTime()+20*60000))return{label:"Room is open — join now"};return{label:"Result pending / completed"}}
export const ACHIEVEMENTS=[["first-match","First Match","Play your first verified match"],["first-booyah","First Booyah","Win a match"],["sharpshooter","Sharpshooter","10 kills in one match"],["consistent","Consistent","5 verified matches"],["podium","Podium","Top 3 finish"],["team-player","Team Player","Play a squad match"],["checkin-pro","Check-in Pro","Check in 5 times"],["champion","Champion","Win 3 matches"]] as const;
export function achievementsFor(s:{matches:number;wins:number;bestKills:number;bestPlacement:number|null;checkins:number;squadMatches:number}){const out:string[]=[];if(s.matches>=1)out.push("first-match");if(s.wins>=1)out.push("first-booyah");if(s.bestKills>=10)out.push("sharpshooter");if(s.matches>=5)out.push("consistent");if(s.bestPlacement&&s.bestPlacement<=3)out.push("podium");if(s.squadMatches>=1)out.push("team-player");if(s.checkins>=5)out.push("checkin-pro");if(s.wins>=3)out.push("champion");return out}
export function safeReturnTo(v:string|null|undefined){return v&&v.startsWith("/")&&!v.startsWith("//")?v:"/dashboard"}
export function tournamentPhase(t:{status:string;startsAt:Date;now?:Date}){const now=t.now??new Date();if(["draft","cancelled","completed"].includes(t.status))return t.status;if(now>=new Date(t.startsAt.getTime()+20*60000))return"completed";if(now>=t.startsAt)return"live";if(now>=new Date(t.startsAt.getTime()-30*60000))return"checkin";return"open"}
/* UID / IGN validation: no spaces anywhere (join + profile). Patterns are
   HTML `pattern` values (implicitly anchored); validators are the server truth. */
export const GAME_UID_PATTERN="[0-9]{5,20}";
export const IGN_PATTERN="\\S{2,40}";
export function isValidGameUid(v:unknown):v is string{return typeof v==="string"&&/^[0-9]{5,20}$/.test(v)}
export function isValidIgn(v:unknown):v is string{return typeof v==="string"&&v.length>=2&&v.length<=40&&/^\S+$/.test(v)}
export const isValidNickname=isValidIgn;
/** One roster line is exactly `UID Nickname` — one-token nickname, no extra words. */
export function parseRosterLine(line:string):{uid:string;nickname:string}|null{const parts=line.trim().split(/\s+/).filter(Boolean);
 if(parts.length!==2)return null;const[uid,nickname]=parts;
 return isValidGameUid(uid)&&isValidIgn(nickname)?{uid,nickname}:null}
export function parseRoster(text:string):{uid:string;nickname:string}[]|null{const lines=text.split("\n").map(x=>x.trim()).filter(Boolean);
 const out:{uid:string;nickname:string}[]=[];for(const line of lines){const p=parseRosterLine(line);if(!p)return null;out.push(p)}return out}
/* Check-in window: opens at checkinOpensAt (default 30 min before start),
   closes at checkinClosesAt (default start). Both ends inclusive, matching
   the server action — UI enable/disable and server must use this one helper. */
export type CheckInWindow={opensAt:Date;closesAt:Date;state:"before"|"open"|"closed";canCheckIn:boolean};
export function checkInWindow(input:{startsAt:Date;checkinOpensAt?:Date|null;checkinClosesAt?:Date|null;now?:Date}):CheckInWindow{
 const now=input.now??new Date();
 const opensAt=input.checkinOpensAt??new Date(input.startsAt.getTime()-30*60000);
 const closesAt=input.checkinClosesAt??input.startsAt;
 const state=now<opensAt?"before":now>closesAt?"closed":"open";
 return{opensAt,closesAt,state,canCheckIn:state==="open"}}
