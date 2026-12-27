import type { Metadata } from "next";
import { PageTransition } from "@/components/page-transition";
import { Customers } from "@/components/sections/customers";
import { EarlyAccess } from "@/components/sections/early-access";
import { Faq } from "@/components/sections/faq";
import { Features } from "@/components/sections/features";
import { Hero } from "@/components/sections/hero";
import { HowItWorks } from "@/components/sections/how-it-works";
import { Pricing } from "@/components/sections/pricing";
import { Stats } from "@/components/sections/stats";
import { Testimonials } from "@/components/sections/testimonials";
import { UseCases } from "@/components/sections/use-cases";
import { StructuredData } from "@/components/structured-data";
import { siteUrl } from "@/content/site";
import { getHome } from "@/sanity/content";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const { hero, features, testimonials, pricing, faq } = await getHome();
  return (
    <PageTransition>
      <StructuredData
        type="SoftwareApplication"
        name="Lumen"
        url={siteUrl}
        description={hero.text}
        applicationCategory="MultimediaApplication"
        operatingSystem="Web"
        offers={pricing.plans.map(({ name, text, monthly }) => ({
          "@type": "Offer",
          name,
          description: text,
          price: monthly,
          priceCurrency: "USD",
        }))}
      />
      <Hero {...hero} />
      <Customers />
      <HowItWorks />
      <Features {...features} />
      <UseCases />
      <Stats />
      <Testimonials {...testimonials} />
      <Pricing {...pricing} />
      <Faq {...faq} />
      <EarlyAccess />
    </PageTransition>
  );
}
