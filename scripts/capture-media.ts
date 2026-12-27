/**
 * Takes the pictures and the recording for the README, and the picture for link previews, from
 * the running site. Start the site, then run:
 *
 *   node scripts/capture-media.ts http://localhost:3200 [pictures|film]
 *
 * The recording needs `pnpm playwright install ffmpeg` once.
 */
import { mkdir } from "node:fs/promises";
import { chromium, type Page } from "@playwright/test";

const [address = "http://localhost:3200", only] = process.argv.slice(2);
const root = new URL("..", import.meta.url).pathname;
const PHONE = { width: 390, height: 844 };
const SCREEN = { width: 1440, height: 900 };
const FILM = { width: 1280, height: 720 };

await mkdir(`${root}docs/images`, { recursive: true });
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=gl", "--ignore-gpu-blocklist"],
});

async function open(
  path: string,
  { size = SCREEN, scale = 1, theme = "dark" }: { size?: typeof SCREEN; scale?: number; theme?: string } = {},
) {
  const context = await browser.newContext({ viewport: size, deviceScaleFactor: scale });
  await context.addInitScript((value) => localStorage.setItem("theme", value), theme);
  const page = await context.newPage();
  await page.goto(address + path, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  return page;
}

/** Scrolls at a steady speed, as a hand on a trackpad would. */
const scroll = (page: Page, to: number, seconds: number) =>
  page.evaluate(
    ([to, seconds]) =>
      new Promise<void>((done) => {
        const from = scrollY;
        const start = performance.now();
        const step = (now: number) => {
          const share = Math.min((now - start) / (seconds * 1000), 1);
          const eased = share * share * (3 - 2 * share);
          scrollTo({ top: from + (to - from) * eased, behavior: "instant" });
          if (share < 1) requestAnimationFrame(step);
          else done();
        };
        requestAnimationFrame(step);
      }),
    [to, seconds],
  );

/** The scroll position where a section, or a part of its pinned scene, fills the screen. */
const positionOf = (page: Page, selector: string, part = 0) =>
  page.evaluate(
    ([selector, part]) => {
      const section = document.querySelector(selector as string)!;
      const { top, height } = (section.closest(".pin-spacer") ?? section).getBoundingClientRect();
      return scrollY + top + Math.max(height - innerHeight, 0) * (part as number);
    },
    [selector, part] as const,
  );

async function picture(page: Page, name: string, selector?: string, part?: number) {
  if (selector) {
    await scroll(page, await positionOf(page, selector, part), 1.5);
    await page.waitForTimeout(1200);
  }
  await page.screenshot({ path: `${root}${name}`, type: "jpeg", quality: 88 });
  console.log(name);
}

async function pictures() {
  const preview = await open("/", { size: { width: 1200, height: 630 } });
  await preview.getByText("Your cursor is the lamp").evaluate((hint) => hint.remove());
  await picture(preview, "src/app/(site)/opengraph-image.jpg");
  await preview.context().close();

  const dark = await open("/");
  await picture(dark, "docs/images/hero-dark.jpg");
  await picture(dark, "docs/images/story.jpg", "#how-it-works", 0.62);
  await picture(dark, "docs/images/features.jpg", "#features");
  await picture(dark, "docs/images/use-cases.jpg", "#use-cases", 0.4);
  await dark.context().close();

  const light = await open("/", { theme: "light" });
  await picture(light, "docs/images/hero-light.jpg");
  await picture(light, "docs/images/pricing.jpg", "#pricing");
  await light.context().close();

  const phone = await open("/", { size: PHONE, scale: 2 });
  await picture(phone, "docs/images/phone-hero.jpg");
  await picture(phone, "docs/images/phone-story.jpg", "#how-it-works", 0.62);
  await phone.goto(`${address}/blog`, { waitUntil: "networkidle" });
  await picture(phone, "docs/images/phone-blog.jpg");
  await phone.context().close();
}

async function film() {
  const page = await open("/", { size: FILM });
  await page.mouse.move(700, 300);
  await page.screencast.start({ path: `${root}docs/scroll.webm`, size: FILM, quality: 95, fps: 30 });
  for (const [x, y] of [[1150, 200], [600, 160], [950, 330]]) {
    await page.mouse.move(x, y, { steps: 50 });
    await page.waitForTimeout(250);
  }
  // Each stop: a section, how far into its scene, and the seconds it takes to get there.
  for (const [selector, part, seconds] of [
    ["#how-it-works", 0, 1.6],
    ["#how-it-works", 1, 8],
    ["#features", 0, 1.8],
    ["#use-cases", 0, 2.2],
    ["#use-cases", 1, 5],
    ["#pricing", 0, 3.2],
    ["#early-access", 0, 2.4],
  ] as const) {
    await scroll(page, await positionOf(page, selector, part), seconds);
  }
  await page.waitForTimeout(700);
  await page.getByRole("banner").getByRole("link", { name: "Blog" }).click();
  await page.waitForTimeout(1600);
  await page.getByRole("article").first().getByRole("link").click();
  await page.waitForTimeout(1800);
  await page.screencast.stop();
  console.log("docs/scroll.webm");
  await page.context().close();
}

// One after the other: two at once would make the recording stutter.
if (only !== "film") await pictures();
if (only !== "pictures") await film();
await browser.close();
