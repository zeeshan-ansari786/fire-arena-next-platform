import {test,expect} from "@playwright/test";
test("home and theme menu",async({page})=>{await page.goto("/");await expect(page.getByText("Your next room")).toBeVisible();await page.getByLabel("Colour theme").hover();await expect(page.getByRole("button",{name:"Emerald"})).toBeVisible();});
