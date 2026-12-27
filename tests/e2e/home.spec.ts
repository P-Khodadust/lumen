import { expect, test, type Page } from "@playwright/test";
import { cropFor } from "../../src/components/relight/renderer";

const SIZES = [
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

/** The still of the current theme. The other one is hidden. */
const stillOn = (page: Page) =>
  page
    .getByAltText("A white jug on a red block, with a blue cup and three green pears")
    .filter({ visible: true });

for (const size of SIZES) {
  test(`the page fits a ${size.width} px wide screen`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto("/");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });

  test(`the still lines up with the live scene at ${size.width} px`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto("/");
    const canvas = (await page.locator("canvas").first().boundingBox())!;
    const still = (await stillOn(page).boundingBox())!;
    const crop = cropFor(canvas.width, canvas.height);
    const picture = { width: canvas.width / crop.width, height: canvas.height / crop.height };
    expect(still.width).toBeCloseTo(picture.width, 0);
    expect(canvas.x + canvas.width - still.x - still.width).toBeCloseTo(0, 0);
    expect(still.y + still.height - canvas.y - canvas.height).toBeCloseTo(
      crop.bottom * picture.height,
      0,
    );
  });
}

test("the light starts and the headline stays readable", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("canvas[data-ready]")).toBeAttached();
  const headline = page.getByRole("heading", { level: 1, name: "Move the light after the shoot" });
  await expect(headline).toBeVisible();
  // The split letters are gone after the animation.
  await expect(headline.locator("div")).toHaveCount(0);
  await expect(headline).toHaveCSS("opacity", "1");
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the still stays and nothing moves", async ({ page }) => {
    const lightFiles: string[] = [];
    page.on("request", (request) => {
      if (request.url().endsWith("/surface.webp")) lightFiles.push(request.url());
    });
    await page.goto("/");
    // The theme only changes once the page's scripts run, so the light had its chance to start.
    await page.getByRole("button", { name: "Switch between dark and light theme" }).click();
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(stillOn(page)).toBeVisible();
    expect(lightFiles).toEqual([]);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("opacity", "1");
    await expect(page.getByRole("button", { name: /moving logos/ })).toBeHidden();
  });

  test("the scroll story is a list with a picture for every step", async ({ page }) => {
    await page.goto("/");
    const story = page.locator("#how-it-works");
    await expect(story.getByRole("listitem").getByRole("img")).toHaveCount(4);
    await expect(story.locator("canvas")).toBeHidden();
    await expect(page.locator(".pin-spacer")).toHaveCount(0);
  });

  test("numbers and prices do not count", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByLabel("Lumen in numbers")).toContainText("2,418,0002,418,000");
    await page.getByRole("radio", { name: "Yearly" }).check();
    await expect(page.locator("#pricing li").first()).toContainText("$1616");
  });
});

test("the theme choice survives a reload", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(28, 28, 28)");
  await page.getByRole("button", { name: "Switch between dark and light theme" }).click();
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await page.reload();
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)");
});

test("the phone menu works with the keyboard", async ({ page }) => {
  await page.setViewportSize(SIZES[0]);
  await page.goto("/");
  const open = page.getByRole("button", { name: "Open menu" });
  await expect(async () => {
    await open.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible({ timeout: 500 });
  }).toPass();
  await expect(page.getByRole("dialog").getByRole("link", { name: "Pricing" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(open).toBeFocused();
});

test("the moving logos can be paused", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Pause the moving logos" }).click();
  await expect(page.getByRole("button", { name: "Play the moving logos" })).toBeVisible();
  const row = page.getByText("Kiln Street").first().locator("..");
  await expect(row).toHaveCSS("animation-play-state", "paused");
});
