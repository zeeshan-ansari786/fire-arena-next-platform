import {test,expect} from "@playwright/test";

const dir="docs/fire-arena/screenshots/header-fix";

test("header: FA Apex logo, horizontal search pill, themes, no lean",async({page})=>{
 await page.setViewportSize({width:1366,height:768});
 await page.goto("/");
 await expect(page.locator("html")).toHaveAttribute("data-theme","night");
 // Actual FA Apex SVG mark, not plain FA text
 const logo=page.locator("header .logo svg.logo-mark-svg");
 await expect(logo).toBeVisible();
 await expect(page.locator("header .logo")).toContainText("Fire Arena");
 // Search: horizontal pill, icon+label+Ctrl K on one row
 const search=page.locator(".search-trigger");
 const box=await search.boundingBox();
 expect(box).not.toBeNull();
 expect(box!.width).toBeGreaterThan(box!.height*2);
 expect(box!.height).toBeLessThanOrEqual(48);
 const label=await search.locator(".search-label").boundingBox();
 const kbd=await search.locator(".search-kbd").boundingBox();
 expect(label).not.toBeNull();expect(kbd).not.toBeNull();
 expect(Math.abs(label!.y-kbd!.y)).toBeLessThan(8);
 expect(kbd!.x).toBeGreaterThan(label!.x);
 // No lean: hero/card transform stays none after pointer travel
 const hero=page.locator(".hero").first();
 const hb=await hero.boundingBox();
 await page.mouse.move(hb!.x+40,hb!.y+80);
 await page.mouse.move(hb!.x+hb!.width-40,hb!.y+80,{steps:12});
 await page.waitForTimeout(250);
 const tr=await hero.evaluate(e=>getComputedStyle(e).transform);
 expect(["none","matrix(1, 0, 0, 1, 0, 0)"]).toContain(tr); // identity: zero rotation
 // Theme menu switches all four, default Night first
 for(const name of ["Purple","Emerald","White","Night"]){
  await page.getByRole("button",{name:"Colour theme"}).hover();
  await page.getByRole("menuitemradio",{name}).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme",name.toLowerCase());
  await page.mouse.move(20,400);
  await page.waitForTimeout(700);
  await page.screenshot({path:`${dir}/desktop-${name.toLowerCase()}.png`});
 }
 // overflow
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(0);
});

test("mobile: search icon pill, menu has themes, logo visible",async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto("/?theme=night");
 await expect(page.locator("header .logo svg.logo-mark-svg")).toBeVisible();
 const box=await page.locator(".search-trigger").boundingBox();
 expect(box!.width).toBe(44);expect(box!.height).toBe(44);
 await page.getByRole("button",{name:"Open menu"}).click();
 await expect(page.getByRole("menuitemradio",{name:"Purple"})).toBeVisible();
 await page.getByRole("menuitemradio",{name:"Emerald"}).click();
 await expect(page.locator("html")).toHaveAttribute("data-theme","emerald");
 await page.screenshot({path:`${dir}/mobile-menu-emerald.png`});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)).toBeLessThanOrEqual(0);
});
