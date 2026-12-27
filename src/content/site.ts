/** Vercel knows the address of the live site. */
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = domain ? `https://${domain}` : "http://localhost:3100";

export const navigation = [
  { label: "How it works", href: "/#how-it-works" },
  { label: "Features", href: "/#features" },
  { label: "Use cases", href: "/#use-cases" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Blog", href: "/blog" },
];

export const storyLink = { label: "See how it works", href: "/#how-it-works" };

export const blog = {
  headline: "Notes on light",
  text: "How to light products so people see what they are made of.",
};

export const newsletter = {
  headline: "One lighting tip a month",
  text: "Short, practical and with pictures.",
};

export const signUp = { label: "Get early access", href: "/#early-access" };
