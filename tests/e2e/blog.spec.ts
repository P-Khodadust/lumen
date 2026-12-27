import { expect, test, type Page } from "@playwright/test";

/** Counts the page changes that the browser animates. */
async function watchTransitions(page: Page) {
  await page.addInitScript(() => {
    const start = document.startViewTransition.bind(document);
    document.startViewTransition = (update) => {
      const transition = start(update);
      void transition.ready.then(() => {
        const moves = document
          .getAnimations()
          .filter(({ effect }) => (effect as KeyframeEffect).pseudoElement?.startsWith("::view"))
          .map(({ effect }) => effect!.getComputedTiming().duration as number);
        document.documentElement.dataset.longest = String(Math.max(...moves));
      });
      return transition;
    };
  });
}

const longest = (page: Page) =>
  page.evaluate(() => Number(document.documentElement.dataset.longest ?? Number.NaN));

test("a post opens from the home page and leads back to the list", async ({ page }) => {
  await watchTransitions(page);
  await page.goto("/");
  await page.getByRole("banner").getByRole("link", { name: "Blog" }).click();
  await expect(page).toHaveURL("/blog");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Notes on light");
  await expect.poll(() => longest(page)).toBeGreaterThan(400);

  const first = page.getByRole("article").first().getByRole("link");
  const title = await first.innerText();
  await first.click();
  await expect(page).toHaveURL(/\/blog\/.+/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  await expect(page).toHaveTitle(new RegExp(title));
  const cover = page.getByRole("article").getByRole("img");
  await expect(cover).toHaveJSProperty("complete", true);
  expect(await cover.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);

  await page.getByRole("link", { name: "Notes on light" }).click();
  await expect(page).toHaveURL("/blog");
});

for (const path of ["/blog/not-a-post", "/not-a-page"]) {
  test(`${path} is not found, and leads back home`, async ({ page }) => {
    expect((await page.goto(path))?.status()).toBe(404);
    await page.getByRole("link", { name: "Go to the home page" }).click();
    await expect(page).toHaveURL("/");
  });
}

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("pages change at once", async ({ page }) => {
    await watchTransitions(page);
    await page.goto("/blog");
    await page.getByRole("article").first().getByRole("link").click();
    await expect(page).toHaveURL(/\/blog\/.+/);
    await expect.poll(() => longest(page)).toBe(0);
  });
});

for (const width of [375, 768, 1280, 1920]) {
  test(`the blog fits a ${width} px wide screen`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/blog", "/blog/make-a-window-with-one-lamp"]) {
      await page.goto(path);
      const spare = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(spare).toBe(0);
    }
  });
}

for (const path of ["/", "/blog", "/blog/make-a-window-with-one-lamp"]) {
  test(`a shared link to ${path} shows a picture`, async ({ page, request }) => {
    await page.goto(path);
    const picture = await page.locator('meta[property="og:image"]').getAttribute("content");
    const { pathname, search, origin } = new URL(picture!);
    const own = origin.includes("localhost");
    const response = await request.get(own ? pathname + search : picture!);
    expect(response.headers()["content-type"]).toBe("image/jpeg");
  });
}
