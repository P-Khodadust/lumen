/** Describes a page to search engines, in the words of schema.org. */
export function StructuredData({ type, ...data }: { type: string; [property: string]: unknown }) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@type": type, ...data });
  return (
    <script
      type="application/ld+json"
      // Texts from the CMS must not be able to close the script tag.
      dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }}
    />
  );
}
