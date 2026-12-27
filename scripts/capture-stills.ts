/**
 * Draws the still images of the hero and the scroll story with the same code as the live light.
 * Run it after the scene, its light or the story changes:
 *
 *   node scripts/capture-stills.ts
 */
import { readFile, writeFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { chromium } from "@playwright/test";

const scene = "still-life";
/** The whole picture, and backdrop above it for tall screens. */
const crop = { left: 0, bottom: 0, width: 1, height: 2.25 };
const size = { width: 1600, height: 900 * crop.height };

/** The moment of the story that shows each step best. */
const STORY = { width: 1000, height: 1000, moments: [0, 1.3, 2.8, 4] };

/** The cover of the pottery post: the light of the third step, in a wide picture. */
const COVER = {
  moment: 2.8,
  size: { width: 1536, height: 1024 },
  crop: { left: 0.3, bottom: 0, width: 0.7, height: 0.83 },
};

const root = new URL("..", import.meta.url);
const read = (path: string) => readFile(new URL(path, root));

async function save(path: string, image: string) {
  await writeFile(new URL(path, root), Buffer.from(image, "base64"));
  console.log(path);
}

const browser = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=gl", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage();
await page.route("http://lumen.test/**", async (route) => {
  const { pathname } = new URL(route.request().url());
  if (pathname === "/") return route.fulfill({ contentType: "text/html", body: "<canvas>" });
  if (pathname.startsWith("/scenes/")) return route.fulfill({ body: await read(`public${pathname}`) });
  const source = `src/components/${pathname === "/story" ? "story" : "relight"}${pathname}`;
  if (pathname.endsWith(".json")) {
    return route.fulfill({ contentType: "application/json", body: await read(source) });
  }
  const body = stripTypeScriptTypes(String(await read(`${source}.ts`)));
  return route.fulfill({ contentType: "text/javascript", body });
});
await page.goto("http://lumen.test/");

for (const theme of ["dark", "light"] as const) {
  const image = await page.evaluate(
    async ({ scene, theme, crop, size }) => {
      const url = "/renderer";
      const { createRenderer, LOOKS, REST } = (await import(
        url
      )) as typeof import("../src/components/relight/renderer.ts");
      const canvas = Object.assign(document.createElement("canvas"), size);
      const { draw } = await createRenderer(canvas, scene, new AbortController().signal);
      const { lampColor, fill } = LOOKS[theme];
      draw({ lamps: [{ ...REST, color: lampColor }], fill }, crop);
      return canvas.toDataURL("image/webp", 0.86).split(",")[1];
    },
    { scene, theme, crop, size },
  );
  await save(`public/scenes/${scene}/${theme}.webp`, image);
}

const story = await page.evaluate(
  async ({ scene, story: { moments, ...size } }) => {
    const urls = ["/renderer", "/story"];
    const { createRenderer } = (await import(
      urls[0]
    )) as typeof import("../src/components/relight/renderer.ts");
    const { drawStory } = (await import(
      urls[1]
    )) as typeof import("../src/components/story/story.ts");
    const canvas = Object.assign(document.createElement("canvas"), size);
    const renderer = await createRenderer(canvas, scene, new AbortController().signal);
    return moments.map((moment) => {
      drawStory(renderer, size, moment);
      return canvas.toDataURL("image/webp", 0.86).split(",")[1];
    });
  },
  { scene, story: STORY },
);
for (const [i, image] of story.entries()) await save(`public/scenes/${scene}/step-${i + 1}.webp`, image);

const cover = await page.evaluate(
  async ({ scene, cover: { moment, size, crop } }) => {
    const urls = ["/renderer", "/story"];
    const { createRenderer } = (await import(
      urls[0]
    )) as typeof import("../src/components/relight/renderer.ts");
    const { storyAt } = (await import(
      urls[1]
    )) as typeof import("../src/components/story/story.ts");
    const canvas = Object.assign(document.createElement("canvas"), size);
    const { draw } = await createRenderer(canvas, scene, new AbortController().signal);
    draw(storyAt(moment).lighting, crop);
    return canvas.toDataURL("image/webp", 0.86).split(",")[1];
  },
  { scene, cover: COVER },
);
await save("public/posts/pottery.webp", cover);
await browser.close();
