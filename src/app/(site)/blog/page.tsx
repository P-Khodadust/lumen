import type { Metadata } from "next";
import { PageTransition } from "@/components/page-transition";
import { PostCard } from "@/components/post-card";
import { blog } from "@/content/site";
import { getPosts } from "@/sanity/content";

export const metadata: Metadata = {
  title: blog.headline,
  description: blog.text,
  alternates: { canonical: "/blog" },
};

export default async function Blog() {
  const [newest, ...older] = await getPosts();
  return (
    <PageTransition>
      <div className="wrap pt-32 pb-20 md:pt-44 md:pb-32">
        <h1 className="font-wide text-[clamp(2.375rem,7.5vw,6.5rem)]/[1.02] font-semibold tracking-[-0.03em]">
          {blog.headline}
        </h1>
        <p className="mt-5 max-w-[48ch] text-lg/relaxed text-pretty text-muted">{blog.text}</p>
        {newest ? (
          <div className="mt-12 grid gap-x-6 gap-y-16 md:mt-16 md:grid-cols-2">
            <div className="md:col-span-2">
              <PostCard post={newest} large />
            </div>
            {older.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        ) : (
          <p className="mt-12 text-lg">The first post is on its way.</p>
        )}
      </div>
    </PageTransition>
  );
}
