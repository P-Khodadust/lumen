import { expect, test, vi } from "vitest";
import { editableHome } from "@/content/home";
import { posts } from "@/content/posts";

test("the site has its texts without a Sanity project", async () => {
  vi.stubEnv("NEXT_PUBLIC_SANITY_PROJECT_ID", "");
  vi.stubGlobal("fetch", () => {
    throw new Error("Nothing may be requested");
  });
  const { getHome, getPost, getPosts } = await import("@/sanity/content");
  expect(await getHome()).toEqual(editableHome);
  expect(await getPosts()).toEqual(posts);
  expect(await getPost(posts[1].slug)).toEqual(posts[1]);
  expect(await getPost("not-a-post")).toBeUndefined();
});
