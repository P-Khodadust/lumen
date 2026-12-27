import { createClient, defineQuery, type QueryParams } from "next-sanity";
import { editableHome, type EditableHome } from "@/content/home";
import { posts, type Post } from "@/content/posts";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";

const client = projectId
  ? createClient({ projectId, dataset, apiVersion: "2026-12-01", useCdn: true })
  : null;

/** Changes in Sanity show up on the site after about this many seconds. */
const REFRESH = 60;

/** Without a Sanity project, or before it is filled, the site shows the texts from the code. */
async function load<Content>(query: string, fallback: Content, params: QueryParams = {}) {
  if (!client) return fallback;
  const content = await client.fetch<Content | null>(query, params, {
    next: { revalidate: REFRESH },
  });
  return content ?? fallback;
}

const HOME = defineQuery(`*[_id == "home"][0]{
  hero{headline, text},
  features{
    headline,
    compare{title, text},
    warmth{title, text},
    folder{title, text},
    sizes{title, text},
    colors{title, text}
  },
  testimonials{headline, items[]{quote, name, role, "image": image.asset->url}},
  pricing{headline, note, plans[]{name, text, monthly, yearly, details[]{label, value}}},
  faq{headline, items[]{question, answer}}
}`);

const POST_FIELDS = `
  "slug": slug.current,
  title,
  excerpt,
  publishedAt,
  "cover": {"src": cover.asset->url, "alt": cover.alt},
  body
`;
const POSTS = defineQuery(
  `*[_type == "post" && defined(slug.current)] | order(publishedAt desc){${POST_FIELDS}}`,
);
const POST = defineQuery(`*[_type == "post" && slug.current == $slug][0]{${POST_FIELDS}}`);

export const getHome = () => load<EditableHome>(HOME, editableHome);

export const getPosts = () => load<Post[]>(POSTS, posts);

export const getPost = (slug: string) =>
  load<Post | undefined>(POST, client ? undefined : posts.find((post) => post.slug === slug), {
    slug,
  });
