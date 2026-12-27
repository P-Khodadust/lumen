import { cn } from "cn";
import Image from "next/image";
import { ViewTransition } from "react";
import type { Post } from "@/content/posts";

type PostCoverProps = {
  post: Pick<Post, "slug" | "cover">;
  /** Empty where the title next to the photo already says enough. */
  alt: string;
  /** Loads the photo first, for the one at the top of a page. */
  preload?: boolean;
  className?: string;
};

/** The photo of a post. It moves from the list to the top of the post, and back. */
export function PostCover({ post, alt, preload, className }: PostCoverProps) {
  return (
    <ViewTransition name={`cover-${post.slug}`} share="cover" default="none">
      <div className={cn("relative aspect-3/2 overflow-hidden rounded-panel bg-raised", className)}>
        <Image
          src={post.cover.src}
          alt={alt}
          fill
          preload={preload}
          fetchPriority={preload ? "high" : undefined}
          // The same size everywhere, so the photo is already there when it starts to move.
          sizes="100vw"
          className="object-cover object-[50%_35%]"
        />
      </div>
    </ViewTransition>
  );
}
