import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import { PortableText, type PortableTextComponents } from "next-sanity";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTransition } from "@/components/page-transition";
import { PostCover } from "@/components/post-cover";
import { PostDate } from "@/components/post-date";
import { StructuredData } from "@/components/structured-data";
import { blog, siteUrl } from "@/content/site";
import { getPost, getPosts } from "@/sanity/content";

type Props = PageProps<"/blog/[slug]">;

/** Sanity crops the cover to the format of link previews. */
const shareImage = (cover: string) => `${cover}?w=1200&h=630&fit=crop&fm=jpg`;

const text: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className="mt-5">{children}</p>,
    h2: ({ children }) => (
      <h2 className="mt-12 text-2xl font-semibold tracking-[-0.01em]">{children}</h2>
    ),
  },
  list: {
    bullet: ({ children }) => <ul className="mt-5 list-disc pl-6">{children}</ul>,
    number: ({ children }) => <ol className="mt-5 list-decimal pl-6">{children}</ol>,
  },
  marks: {
    link: ({ children, value }) => (
      <a href={value?.href} className="underline underline-offset-4 hover:no-underline">
        {children}
      </a>
    ),
  },
};

export async function generateStaticParams() {
  return (await getPosts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  const { title, excerpt, publishedAt, cover, slug } = post;
  return {
    title,
    description: excerpt,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      type: "article",
      siteName: "Lumen",
      url: `/blog/${slug}`,
      title,
      description: excerpt,
      publishedTime: publishedAt,
      images: [{ url: shareImage(cover.src), alt: cover.alt }],
    },
  };
}

export default async function BlogPost({ params }: Props) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const { slug, title, excerpt, publishedAt, cover, body } = post;
  return (
    <PageTransition>
      <StructuredData
        type="BlogPosting"
        headline={title}
        description={excerpt}
        datePublished={publishedAt}
        image={new URL(shareImage(cover.src), siteUrl)}
        url={`${siteUrl}/blog/${slug}`}
        publisher={{ "@type": "Organization", name: "Lumen", url: siteUrl }}
      />
      <article className="wrap pt-28 pb-20 md:pt-36 md:pb-32">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 rounded-control py-2 text-muted hover:text-ink"
        >
          <ArrowLeft aria-hidden className="size-5" />
          {blog.headline}
        </Link>
        <h1 className="mt-6 max-w-[18ch] font-wide text-[clamp(2rem,6vw,5.5rem)]/[1.04] font-semibold tracking-[-0.03em] text-balance">
          {title}
        </h1>
        <PostCover
          post={post}
          alt={cover.alt}
          preload
          className="mt-10 md:mt-14 lg:aspect-video"
        />
        <div className="mt-10 grid gap-x-16 gap-y-4 md:mt-14 lg:grid-cols-[1fr_2fr]">
          <p className="text-muted">
            <PostDate date={publishedAt} />
          </p>
          <div className="max-w-[62ch] text-lg/relaxed text-pretty">
            <p className="text-2xl/snug font-medium tracking-[-0.01em]">{excerpt}</p>
            <PortableText value={body} components={text} />
          </div>
        </div>
      </article>
    </PageTransition>
  );
}
