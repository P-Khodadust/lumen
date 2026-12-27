/**
 * Draws the still images of a scene with the same code as the live light. Run it after the scene
 * or its light changes:
 *
 *   node scripts/capture-stills.ts [scene]
 */
import { readFile, writeFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import { chromium } from "@playwright/test";

const scene = process.argv[2] ?? "still-life";
/** The whole picture, and backdrop above it for tall screens. */
const crop = { left: 0, bottom: 0, width: 1, height: 2.25 };
const size = { width: 1600, height: 900 * crop.height };

const root = new URL("..", import.meta.url);
const read = (path: string) => readFile(new URL(path, root));

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
await page.route("http://lumen.test/**", async (route) => {
  const { pathname } = new URL(route.request().url());
  if (pathname === "/") return route.fulfill({ contentType: "text/html", body: "<canvas>" });
  if (pathname.startsWith("/scenes/")) return route.fulfill({ body: await read(`public${pathname}`) });
  const source = `src/components/relight${pathname}`;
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
      draw({ lamp: REST, ...LOOKS[theme] }, crop);
      return canvas.toDataURL("image/webp", 0.86).split(",")[1];
    },
    { scene, theme, crop, size },
  );
  const path = `public/scenes/${scene}/${theme}.webp`;
  await writeFile(new URL(path, root), Buffer.from(image, "base64"));
  console.log(path);
}
await browser.close();
