import { defineArrayMember, defineField, defineType } from "sanity";

const line = (name: string, title: string) =>
  defineField({ name, title, type: "string", validation: (rule) => rule.required() });

const text = (name: string, title: string) =>
  defineField({ name, title, type: "text", rows: 3, validation: (rule) => rule.required() });

const price = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: "number",
    validation: (rule) => rule.required().integer().positive(),
  });

const photo = (name: string, title: string) =>
  defineField({ name, title, type: "image", validation: (rule) => rule.required().assetRequired() });

const tile = (name: string, title: string) =>
  defineField({ name, title, type: "object", fields: [line("title", "Title"), text("text", "Text")] });

const home = defineType({
  name: "home",
  title: "Home page",
  type: "document",
  groups: [
    { name: "hero", title: "Top", default: true },
    { name: "features", title: "Features" },
    { name: "testimonials", title: "Quotes" },
    { name: "pricing", title: "Pricing" },
    { name: "faq", title: "Questions" },
  ],
  fields: [
    defineField({
      name: "hero",
      title: "Top of the page",
      type: "object",
      group: "hero",
      fields: [line("headline", "Headline"), text("text", "Text")],
    }),
    defineField({
      name: "features",
      title: "Features",
      type: "object",
      group: "features",
      fields: [
        line("headline", "Headline"),
        tile("compare", "Tile with the before and after photo"),
        tile("warmth", "Tile with the lamp color"),
        tile("folder", "Tile with five photos"),
        tile("sizes", "Tile with photo sizes"),
        tile("colors", "Tile with color cards"),
      ],
    }),
    defineField({
      name: "testimonials",
      title: "Quotes",
      type: "object",
      group: "testimonials",
      fields: [
        line("headline", "Headline"),
        defineField({
          name: "items",
          title: "Quotes",
          type: "array",
          validation: (rule) => rule.required().min(1),
          of: [
            defineArrayMember({
              name: "testimonial",
              type: "object",
              fields: [
                text("quote", "Quote"),
                line("name", "Name"),
                line("role", "Job and company"),
                photo("image", "Photo of their product"),
              ],
              preview: { select: { title: "name", subtitle: "role", media: "image" } },
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "pricing",
      title: "Pricing",
      type: "object",
      group: "pricing",
      fields: [
        line("headline", "Headline"),
        line("note", "Note next to the monthly and yearly switch"),
        defineField({
          name: "plans",
          title: "Plans",
          description: "The page highlights the plan in the middle.",
          type: "array",
          validation: (rule) => rule.required().length(3),
          of: [
            defineArrayMember({
              name: "plan",
              type: "object",
              fields: [
                line("name", "Name"),
                line("text", "Who it is for"),
                price("monthly", "Dollars a month, paid monthly"),
                price("yearly", "Dollars a month, paid yearly"),
                defineField({
                  name: "details",
                  title: "Details",
                  type: "array",
                  validation: (rule) => rule.required().min(1),
                  of: [
                    defineArrayMember({
                      name: "detail",
                      type: "object",
                      fields: [line("label", "Label"), line("value", "Value")],
                      preview: { select: { title: "label", subtitle: "value" } },
                    }),
                  ],
                }),
              ],
              preview: { select: { title: "name", subtitle: "text" } },
            }),
          ],
        }),
      ],
    }),
    defineField({
      name: "faq",
      title: "Questions",
      type: "object",
      group: "faq",
      fields: [
        line("headline", "Headline"),
        defineField({
          name: "items",
          title: "Questions",
          type: "array",
          validation: (rule) => rule.required().min(1),
          of: [
            defineArrayMember({
              name: "question",
              type: "object",
              fields: [line("question", "Question"), text("answer", "Answer")],
              preview: { select: { title: "question", subtitle: "answer" } },
            }),
          ],
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Home page" }) },
});

const post = defineType({
  name: "post",
  title: "Blog post",
  type: "document",
  fields: [
    line("title", "Title"),
    defineField({
      name: "slug",
      title: "Address",
      description: "The last part of the link to this post.",
      type: "slug",
      options: { source: "title" },
      validation: (rule) => rule.required(),
    }),
    text("excerpt", "Short summary"),
    defineField({
      name: "publishedAt",
      title: "Date",
      type: "date",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "cover",
      title: "Cover photo",
      type: "image",
      validation: (rule) => rule.required().assetRequired(),
      fields: [line("alt", "What the photo shows, for people who can’t see it")],
    }),
    defineField({
      name: "body",
      title: "Text",
      type: "array",
      validation: (rule) => rule.required(),
      of: [
        defineArrayMember({
          type: "block",
          styles: [
            { title: "Text", value: "normal" },
            { title: "Heading", value: "h2" },
          ],
        }),
      ],
    }),
  ],
  orderings: [
    { name: "newest", title: "Newest first", by: [{ field: "publishedAt", direction: "desc" }] },
  ],
  preview: { select: { title: "title", subtitle: "publishedAt", media: "cover" } },
});

export const schemas = [home, post];
