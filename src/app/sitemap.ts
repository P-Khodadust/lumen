import type { MetadataRoute } from "next";
import { siteUrl } from "@/content/site";
import { getPosts } from "@/sanity/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts();
  return [
    { url: siteUrl },
    { url: `${siteUrl}/blog`, lastModified: posts[0]?.publishedAt },
    ...posts.map(({ slug, publishedAt }) => ({
      url: `${siteUrl}/blog/${slug}`,
      lastModified: publishedAt,
    })),
  ];
}
