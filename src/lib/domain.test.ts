import {describe,it,expect} from "vitest";import {scoreBR,passwordOk,nextAction,achievementsFor,safeReturnTo,tournamentPhase} from "./domain";
describe("domain",()=>{it("scores BR",()=>{expect(scoreBR(1,5)).toEqual({placementPoints:12,killPoints:5,penaltyPoints:0,points:17});expect(scoreBR(9,0).points).toBe(0);expect(()=>scoreBR(0,1)).toThrow()});
it("password",()=>{expect(passwordOk("Arena@12345")).toBe(true);expect(passwordOk("weak")).toBe(false)});
it("next action + phase",()=>{const start=new Date("2026-12-31T14:30:00Z");expect(nextAction({status:"open",startsAt:start,now:new Date("2026-12-31T13:00:00Z")}).label).toContain("Check in by");expect(tournamentPhase({status:"open",startsAt:start,now:new Date("2026-12-31T15:00:00Z")})).toBe("completed")});
it("achievements + redirect",()=>{expect(achievementsFor({matches:5,wins:3,bestKills:10,bestPlacement:1,checkins:5,squadMatches:1})).toHaveLength(8);expect(safeReturnTo("https://evil.example")).toBe("/dashboard")})});
