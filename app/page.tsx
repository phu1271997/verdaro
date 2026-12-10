import { Navbar } from "@/components/site/Navbar";
import { Hero } from "@/components/site/Hero";
import { Problem } from "@/components/site/Problem";
import { HowItWorks } from "@/components/site/HowItWorks";
import { Ledger } from "@/components/site/Ledger";
import { Stack } from "@/components/site/Stack";
import { Vietnam } from "@/components/site/Vietnam";
import { Whitepaper } from "@/components/site/Whitepaper";
import { CTA } from "@/components/site/CTA";
import { Footer } from "@/components/site/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Problem />
        <HowItWorks />
        <Ledger />
        <Stack />
        <Vietnam />
        <Whitepaper />
        <CTA />
      </main>
      <Footer />
    </>
  );
}
