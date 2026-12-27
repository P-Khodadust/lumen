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

export default function Home() {
  return (
    <>
      <Hero />
      <Customers />
      <HowItWorks />
      <Features />
      <UseCases />
      <Stats />
      <Testimonials />
      <Pricing />
      <Faq />
      <EarlyAccess />
    </>
  );
}
