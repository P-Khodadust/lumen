/**
 * Fills a new Sanity project with the texts from src/content. It never changes a document that
 * already exists, so it is safe to run again:
 *
 *   pnpm sanity exec scripts/seed-sanity.ts --with-user-token
 */
import { readFile } from "node:fs/promises";
import { basename } from "node:path";
import { getCliClient } from "sanity/cli";
import { editableHome } from "../src/content/home";
import { posts } from "../src/content/posts";

const client = getCliClient({ apiVersion: "2026-12-01" });

async function upload(path: string) {
  const { _id } = await client.assets.upload("image", await readFile(`public${path}`), {
    filename: basename(path),
  });
  return { _type: "image", asset: { _type: "reference", _ref: _id } };
}

/** Sanity needs a type and a stable key for everything in a list. */
const list = <Item extends object>(type: string, items: Item[]) =>
  items.map((item, index) => ({ _type: type, _key: `${type}-${index}`, ...item }));

async function seed() {
  const { testimonials, pricing, faq, ...rest } = editableHome;
  const quotes = await Promise.all(
    testimonials.items.map(async (item) => ({ ...item, image: await upload(item.image) })),
  );
  const plans = pricing.plans.map((plan) => ({ ...plan, details: list("detail", plan.details) }));
  await client.createIfNotExists({
    _id: "home",
    _type: "home",
    ...rest,
    testimonials: { ...testimonials, items: list("testimonial", quotes) },
    pricing: { ...pricing, plans: list("plan", plans) },
    faq: { ...faq, items: list("question", faq.items) },
  });

  for (const { slug, cover, ...post } of posts) {
    await client.createIfNotExists({
      _id: `post-${slug}`,
      _type: "post",
      ...post,
      slug: { _type: "slug", current: slug },
      cover: { ...(await upload(cover.src)), alt: cover.alt },
    });
  }
  console.log(`The home page and ${posts.length} posts are in Sanity.`);
}

await seed();
