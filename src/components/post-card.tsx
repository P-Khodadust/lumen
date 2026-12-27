import { cn } from "cn";
import Link from "next/link";
import type { Post } from "@/content/posts";
import { PostCover } from "./post-cover";
import { PostDate } from "./post-date";

/** A post in the list. */
export function PostCard({ post, large }: { post: Post; large?: boolean }) {
  const { slug, title, excerpt, publishedAt } = post;
  return (
    <article
      className={cn("relative", large && "grid items-center gap-x-16 lg:grid-cols-[7fr_5fr]")}
    >
      <PostCover post={post} alt="" preload={large} />
      <div>
        <p className="mt-5 text-sm text-muted">
          <PostDate date={publishedAt} />
        </p>
        <h2
          className={cn(
            "mt-2 font-semibold text-balance",
            large ? "headline" : "text-2xl tracking-[-0.01em]",
          )}
        >
          {/* The link covers the whole card, but reads as the title. */}
          <Link href={`/blog/${slug}`} className="after:absolute after:inset-0">
            {title}
          </Link>
        </h2>
        <p className="mt-3 max-w-[48ch] text-pretty text-muted">{excerpt}</p>
      </div>
    </article>
  );
}
