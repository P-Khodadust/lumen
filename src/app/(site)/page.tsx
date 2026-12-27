import { Customers } from "@/components/sections/customers";
import { Features } from "@/components/sections/features";
import { Hero } from "@/components/sections/hero";
import { HowItWorks } from "@/components/sections/how-it-works";
import { UseCases } from "@/components/sections/use-cases";

export default function Home() {
  return (
    <>
      <Hero />
      <Customers />
      <HowItWorks />
      <Features />
      <UseCases />
    </>
  );
}
