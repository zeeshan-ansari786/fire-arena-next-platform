import {test,expect} from "@playwright/test";
test("home theme search guides",async({page})=>{await page.goto("/");await expect(page.getByText("Your next room")).toBeVisible();
await page.getByLabel("Colour theme").hover();await expect(page.getByRole("menuitemradio",{name:/Emerald/})).toBeVisible();await page.keyboard.press("Escape");
await page.keyboard.press("Control+k");await expect(page.getByPlaceholder(/Search/)).toBeVisible();await page.keyboard.press("Escape");
await page.goto("/guides");await expect(page.getByText(/custom room/i).first()).toBeVisible();
await page.goto("/tournaments?mode=Solo");await expect(page.getByText("Free Solo Clash")).toBeVisible();
await page.setViewportSize({width:390,height:844});await page.goto("/");await expect(page.getByLabel("Colour theme")).toBeVisible();
const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1);expect(overflow).toBe(false);});
