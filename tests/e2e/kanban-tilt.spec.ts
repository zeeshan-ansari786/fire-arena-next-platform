import { expect, test, type Locator } from "@playwright/test";

async function angle(locator: Locator): Promise<number> {
  return locator.evaluate((el) => {
    const transform = getComputedStyle(el).transform;
    if (transform === "none") return 0;
    const values = transform.match(/matrix\(([^)]+)\)/)?.[1].split(",").map(Number);
    if (!values || values.length < 2) return Number.NaN;
    return (Math.atan2(values[1], values[0]) * 180) / Math.PI;
  });
}

test("hero and tournament cards use exact Kanban hover and travel tilt", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 900 });
  await page.goto("/");
  await page.waitForTimeout(650);

  const hero = page.locator(".hero");
  await expect(hero).toBeVisible();
  const heroBox = await hero.boundingBox();
  if (!heroBox) throw new Error("Hero has no bounding box");

  // One jump to the centre establishes the sample without horizontal travel:
  // hover must change border/shadow only, with no lift or scale.
  await page.mouse.move(heroBox.x + heroBox.width / 2, heroBox.y + heroBox.height / 2);
  await page.waitForTimeout(240);
  const hoveredBox = await hero.boundingBox();
  expect(Math.abs((hoveredBox?.y ?? 0) - heroBox.y)).toBeLessThan(1);
  expect(Math.abs((hoveredBox?.height ?? 0) - heroBox.height)).toBeLessThan(1);
  expect(await angle(hero)).toBeCloseTo(0, 1);
  const heroStyle = await hero.evaluate((el) => {
    const style = getComputedStyle(el);
    return {
      borderColor: style.borderColor,
      boxShadow: style.boxShadow,
      touchAction: style.touchAction,
      transitionDuration: style.transitionDuration,
    };
  });
  // Firefox may sample the 180ms colour transition mid-flight; poll to rest.
  await expect
    .poll(() => hero.evaluate((el) => getComputedStyle(el).borderColor), { timeout: 3_000 })
    .toBe("rgb(255, 92, 108)");
  expect(heroStyle.boxShadow).not.toBe("none");
  expect(heroStyle.touchAction).toBe("pan-y");
  expect(
    Math.max(...heroStyle.transitionDuration.split(",").map((value) => parseFloat(value))),
  ).toBeLessThanOrEqual(0.2);

  // 120px right = +10.8deg clockwise. Holding still keeps the same lean.
  await page.mouse.move(
    heroBox.x + heroBox.width / 2 + 120,
    heroBox.y + heroBox.height / 2,
    { steps: 12 },
  );
  await page.waitForTimeout(240);
  const rightAngle = await angle(hero);
  expect(rightAngle).toBeGreaterThan(10.3);
  expect(rightAngle).toBeLessThan(11.3);
  await page.waitForTimeout(350);
  expect(await angle(hero)).toBeCloseTo(rightAngle, 1);
  await page.screenshot({ path: "docs/fire-arena/screenshots/kanban-tilt/hero-right.png" });

  // A small 20px counter-move reduces the lean to about +9deg, not a flip.
  await page.mouse.move(
    heroBox.x + heroBox.width / 2 + 100,
    heroBox.y + heroBox.height / 2,
    { steps: 4 },
  );
  await page.waitForTimeout(240);
  const reducedAngle = await angle(hero);
  expect(reducedAngle).toBeGreaterThan(8.5);
  expect(reducedAngle).toBeLessThan(9.5);

  const card = page.locator(".tilt-card").first();
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(250);
  const cardBox = await card.boundingBox();
  if (!cardBox) throw new Error("Tournament card has no bounding box");
  await page.mouse.move(cardBox.x + cardBox.width / 2, cardBox.y + 80);
  await page.waitForTimeout(240);
  expect(await angle(card)).toBeCloseTo(0, 1);

  // 160px left clamps at the Kanban counter-clockwise limit of -12deg.
  await page.mouse.move(cardBox.x + cardBox.width / 2 - 160, cardBox.y + 80, { steps: 16 });
  await page.waitForTimeout(240);
  const leftAngle = await angle(card);
  expect(leftAngle).toBeLessThan(-11.5);
  expect(leftAngle).toBeGreaterThanOrEqual(-12.1);
  await page.screenshot({ path: "docs/fire-arena/screenshots/kanban-tilt/card-left.png" });

  // Mobile keeps vertical scrolling available and does not overflow.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.waitForTimeout(650);
  await expect(page.locator(".hero")).toBeVisible();
  expect(await page.locator(".hero").evaluate((el) => getComputedStyle(el).touchAction)).toBe("pan-y");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
  );
  expect(overflow).toBe(false);
  await page.screenshot({ path: "docs/fire-arena/screenshots/kanban-tilt/mobile.png" });
});
