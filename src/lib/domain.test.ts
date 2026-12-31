import {describe,it,expect} from "vitest";import {scoreBR,passwordOk,nextAction,achievementsFor,safeReturnTo,tournamentPhase,modeInfo,capacityText,statusLabel,joinableLabel,isValidGameUid,isValidIgn,isValidNickname,parseRosterLine,parseRoster,checkInWindow,GAME_UID_PATTERN,IGN_PATTERN} from "./domain";
describe("domain",()=>{it("scores BR",()=>{expect(scoreBR(1,5)).toEqual({placementPoints:12,killPoints:5,penaltyPoints:0,points:17});expect(scoreBR(9,0).points).toBe(0);expect(()=>scoreBR(0,1)).toThrow()});
describe("B01-B06 tournament truth",()=>{
 it("B01 Squad and B02 Duo never default to Solo",()=>{expect(modeInfo("Squad")).toMatchObject({label:"Squad",teamSize:4,teammates:3});expect(modeInfo(" duo ")).toMatchObject({label:"Duo",teamSize:2,teammates:1});expect(modeInfo("unknown").label).toBe("Mode unavailable");expect(modeInfo("").teamSize).toBeNull()});
 it("B03 status labels separate live from upcoming",()=>{expect(statusLabel("open")).toBe("Registration open");expect(statusLabel("live")).toBe("Live now");expect(statusLabel("checkin")).toBe("Check-in open")});
 it("B04 joinable copy zero one many error",()=>{expect(joinableLabel(0,"database")).toContain("No tournaments");expect(joinableLabel(1,"database")).toContain("1 tournament");expect(joinableLabel(3,"database")).toContain("3 tournaments");expect(joinableLabel(0,"error")).toContain("retry")});
 it("B06 capacity accessible text with units",()=>{expect(capacityText(0,48,"Solo")).toBe("Tournament capacity, 0 of 48 player slots filled");expect(capacityText(3,12,"Squad")).toContain("3 of 12 squads");expect(capacityText(1,24,"Duo")).toContain("1 of 24 duos");expect(capacityText(0,0,"Solo")).toContain("unavailable")});
 it("B03 phase boundaries",()=>{const start=new Date("2027-01-01T06:13:00Z");expect(tournamentPhase({status:"open",startsAt:start,now:new Date(start.getTime()-1000)})).toBe("checkin");expect(tournamentPhase({status:"open",startsAt:start,now:start})).toBe("live");expect(tournamentPhase({status:"open",startsAt:start,now:new Date(start.getTime()+20*60000)})).toBe("completed");expect(tournamentPhase({status:"cancelled",startsAt:start,now:start})).toBe("cancelled")});
});
it("password",()=>{expect(passwordOk("Arena@12345")).toBe(true);expect(passwordOk("weak")).toBe(false)});
it("next action + phase",()=>{const start=new Date("2026-12-31T14:30:00Z");expect(nextAction({status:"open",startsAt:start,now:new Date("2026-12-31T13:00:00Z")}).label).toContain("Check in by");expect(tournamentPhase({status:"open",startsAt:start,now:new Date("2026-12-31T15:00:00Z")})).toBe("completed")});
it("achievements + redirect",()=>{expect(achievementsFor({matches:5,wins:3,bestKills:10,bestPlacement:1,checkins:5,squadMatches:1})).toHaveLength(8);expect(safeReturnTo("https://evil.example")).toBe("/dashboard")})});
describe("UID / IGN no spaces",()=>{
 it("UID is 5-20 digits, spaces rejected anywhere",()=>{expect(isValidGameUid("123456789")).toBe(true);expect(isValidGameUid("12345")).toBe(true);
  for(const bad of ["1234","123456789012345678901","123 456"," 123456789","123456789 ","12a45","",null,undefined,123456789])expect(isValidGameUid(bad)).toBe(false)});
 it("IGN is one token 2-40 chars, spaces rejected",()=>{expect(isValidIgn("ShadowX")).toBe(true);expect(isValidNickname("A_B-9")).toBe(true);expect(isValidIgn("x".repeat(40))).toBe(true);
  for(const bad of ["Shadow X"," ShadowX","ShadowX ","Shadow\tX","a","x".repeat(41),"",null,undefined])expect(isValidIgn(bad)).toBe(false)});
 it("client patterns match server validators",()=>{const uid=new RegExp(`^(?:${GAME_UID_PATTERN})$`);const ign=new RegExp(`^(?:${IGN_PATTERN})$`);
  expect(uid.test("123456789")).toBe(true);expect(uid.test("123 456")).toBe(false);
  expect(ign.test("ShadowX")).toBe(true);expect(ign.test("Shadow X")).toBe(false);expect(ign.test("a")).toBe(false)});
 it("roster line is exactly UID + one-token nickname",()=>{expect(parseRosterLine("234567890 TeammateOne")).toEqual({uid:"234567890",nickname:"TeammateOne"});
  expect(parseRosterLine("  234567890   TeammateOne  ")).toEqual({uid:"234567890",nickname:"TeammateOne"});
  for(const bad of ["234567890","234567890 Team Mate","234567890 Teammate One Extra","123 TeammateOne","abcde TeammateOne","234567890 T",""])expect(parseRosterLine(bad)).toBeNull()});
 it("roster rejects any bad line, keeps good lines",()=>{expect(parseRoster("234567890 One\n345678901 Two")).toHaveLength(2);
  expect(parseRoster("234567890 One\n345678901 Two Words")).toBeNull();expect(parseRoster("")).toEqual([])});
});
describe("check-in window",()=>{
 const startsAt=new Date("2027-01-01T10:00:00Z");
 it("before window: cannot check in, opens 30 min before start by default",()=>{const w=checkInWindow({startsAt,now:new Date("2027-01-01T09:00:00Z")});
  expect(w.state).toBe("before");expect(w.canCheckIn).toBe(false);expect(w.opensAt.toISOString()).toBe("2027-01-01T09:30:00.000Z");expect(w.closesAt).toEqual(startsAt)});
 it("open at opensAt and at start (inclusive), closed after",()=>{expect(checkInWindow({startsAt,now:new Date("2027-01-01T09:30:00Z")}).canCheckIn).toBe(true);
  expect(checkInWindow({startsAt,now:startsAt}).canCheckIn).toBe(true);
  const late=checkInWindow({startsAt,now:new Date(startsAt.getTime()+1)});expect(late.state).toBe("closed");expect(late.canCheckIn).toBe(false)});
 it("explicit opens/closes override defaults",()=>{const opens=new Date("2027-01-01T09:45:00Z");const closes=new Date("2027-01-01T09:55:00Z");
  expect(checkInWindow({startsAt,checkinOpensAt:opens,checkinClosesAt:closes,now:new Date("2027-01-01T09:44:00Z")}).state).toBe("before");
  expect(checkInWindow({startsAt,checkinOpensAt:opens,checkinClosesAt:closes,now:new Date("2027-01-01T09:50:00Z")}).canCheckIn).toBe(true);
  expect(checkInWindow({startsAt,checkinOpensAt:opens,checkinClosesAt:closes,now:new Date("2027-01-01T09:56:00Z")}).state).toBe("closed")});
});
