import { expect, test, type Page } from "@playwright/test";

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 375, height: 812 };

/** Opens the page and waits until its scripts run. The pinned scenes are the sign for that. */
async function open(page: Page) {
  await page.goto("/");
  await expect(page.locator(".pin-spacer").first()).toBeAttached();
}

/** Scrolls to a part of a pinned section, from 0 to 1. */
async function scrollThrough(page: Page, section: string, part: number) {
  await page.evaluate(
    ([section, part]) => {
      const pinned = document.querySelector(section)!.closest(".pin-spacer")!;
      const { top, height } = pinned.getBoundingClientRect();
      const y = scrollY + top + (height - innerHeight) * part;
      scrollTo({ top: y, behavior: "instant" });
    },
    [section, part] as const,
  );
}

for (const [name, size] of Object.entries({ desktop: DESKTOP, phone: PHONE })) {
  test(`scrolling plays the four steps of the story on a ${name}`, async ({ page }) => {
    await page.setViewportSize(size);
    await open(page);
    const section = "#how-it-works";
    await expect(page.locator(`.pin-spacer ${section}`)).toBeVisible();
    const active = page.locator(`${section} li[data-active] h3`);
    for (const [part, title] of [
      [0.02, "1. Upload one flat photo"],
      [0.3, "2. Lumen reads the surfaces"],
      [0.6, "3. Place your lamps"],
      [0.98, "4. Export every version"],
    ] as const) {
      // Again until it fits, because the page can still grow just after it loads.
      await expect(async () => {
        await scrollThrough(page, section, part);
        await expect(active).toHaveText(title, { timeout: 500 });
      }).toPass();
      const box = (await page.locator(section).boundingBox())!;
      expect(Math.abs(box.y)).toBeLessThan(2);
    }
    // The live picture took over from the stills.
    await expect(page.locator(`${section} img.opacity-0`)).toBeAttached();
  });
}

test("without WebGL the story shows a still for every step", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await open(page);
  const still = page.locator("#how-it-works canvas").locator("xpath=preceding-sibling::img");
  for (const [part, file] of [
    [0.02, "step-1"],
    [0.3, "step-2"],
    [0.6, "step-3"],
    [0.98, "step-4"],
  ] as const) {
    await expect(async () => {
      await scrollThrough(page, "#how-it-works", part);
      await expect(still).toHaveAttribute("src", new RegExp(file), { timeout: 500 });
    }).toPass();
    await expect(still).toHaveCSS("opacity", "1");
  }
});

test("scrolling moves the use cases sideways and lights the last one", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await open(page);
  const last = page.locator("#use-cases li").last();
  await expect(async () => {
    await scrollThrough(page, "#use-cases", 1);
    await expect(last).toBeInViewport({ ratio: 1, timeout: 500 });
  }).toPass();
  await expect
    .poll(() => last.evaluate((card) => parseFloat(card.style.getPropertyValue("--lit"))))
    .toBeGreaterThanOrEqual(120);
});

test("people swipe the use cases on a phone", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await open(page);
  await expect(page.locator(".pin-spacer #use-cases")).toHaveCount(0);
  const row = page.locator("#use-cases ul");
  await row.scrollIntoViewIfNeeded();
  await row.evaluate((list) => list.scrollTo({ left: list.scrollWidth, behavior: "instant" }));
  await expect(row.getByRole("listitem").last()).toBeInViewport({ ratio: 0.9 });
});

for (const [label, target] of [
  ["How it works", "#how-it-works"],
  ["Features", "#features"],
  ["Use cases", "#use-cases"],
  ["Pricing", "#pricing"],
]) {
  test(`the "${label}" link leads to its section`, async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await open(page);
    await page.getByRole("banner").getByRole("link", { name: label }).click();
    await expect(page.locator(`${target} h2`)).toBeInViewport({ ratio: 1 });
    await expect(page).toHaveURL(`/${target}`);
    await expect
      .poll(async () => {
        const before = await page.evaluate(() => scrollY);
        await page.waitForTimeout(150);
        return (await page.evaluate(() => scrollY)) - before;
      })
      .toBe(0);
    await expect(page.locator(`${target} h2`)).toBeInViewport({ ratio: 1 });
  });
}

test("a shared link opens at its section", async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto("/#pricing");
  await page.waitForTimeout(800);
  await expect(page.locator("#pricing h2")).toBeInViewport({ ratio: 1 });
});

test("the feature tiles work with the keyboard", async ({ page }) => {
  await open(page);
  const edge = page.getByRole("slider", { name: "Edge between the old and the new light" });
  await edge.press("ArrowLeft");
  await expect(edge).toHaveValue("49");
  const lamp = page.getByRole("slider", { name: "Color of the lamp in kelvin" });
  await lamp.press("End");
  await expect(page.getByText("7,500 K")).toBeVisible();
  await page.getByRole("button", { name: "Relight all five" }).press("Enter");
  await expect(page.locator("#features [data-lit]")).toHaveCount(5);
  await page.getByRole("radio", { name: "Shop" }).press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Feed" })).toBeChecked();
});

test("the quotes move with their buttons and stop at the ends", async ({ page }) => {
  await open(page);
  const quotes = page.getByRole("region", { name: "What studios say" });
  const next = quotes.getByRole("button", { name: "Next quote" });
  await expect(quotes.getByRole("button", { name: "Previous quote" })).toBeDisabled();
  for (const position of ["2 of 4", "3 of 4", "4 of 4"]) {
    await next.click();
    await expect(quotes.getByText(position)).toBeVisible();
  }
  await expect(next).toBeDisabled();
  const list = (await quotes.getByRole("list").boundingBox())!;
  await expect
    .poll(async () => (await quotes.getByRole("listitem").last().boundingBox())!.x)
    .toBeCloseTo(list.x, 0);
});

test("yearly payment changes every price", async ({ page }) => {
  await open(page);
  await page.getByRole("radio", { name: "Yearly" }).check();
  const plans = page.locator("#pricing li");
  // Each price is there twice: the real one, and the one that counts.
  for (const [index, price] of ["1616", "4848", "152152"].entries()) {
    await expect(plans.nth(index)).toContainText(`$${price}`);
  }
  await expect(plans.first()).toContainText("$192 once a year");
});

test("a question opens its answer", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Is Lumen a real product?" }).click();
  await expect(page.getByText("No. Lumen is a portfolio project")).toBeVisible();
});

test("the email form checks the address and admits that it is a demo", async ({ page }) => {
  await open(page);
  const form = page.locator("#early-access form");
  const input = form.getByLabel("Email address");
  await input.fill("not an address");
  await form.getByRole("button", { name: "Get early access" }).click();
  await expect(form.getByRole("status")).toHaveText("Enter an address like name@example.com.");
  await expect(input).toBeFocused();
  await input.fill("name@example.com");
  await input.press("Enter");
  await expect(form.getByRole("status")).toContainText("This is a demo");
});
