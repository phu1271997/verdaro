"use client";

import { motion } from "framer-motion";
import { SectionEyebrow } from "./Problem";
import {
  Camera,
  BrainCircuit,
  Satellite,
  BadgeCheck,
  Send,
} from "lucide-react";

const steps = [
  {
    n: "01",
    title: "Submit",
    lead: "Farmer opens the app, captures three photos and a soil sample entry from their plot. Geolocation attaches automatically.",
    detail:
      "Onboarding is email-based via Circle Wallets. The farmer never sees a seed phrase.",
    icon: Camera,
  },
  {
    n: "02",
    title: "Verify",
    lead: "A crop-specialized AI verifier agent picks up the job. It inspects the photos for practice signals: shade cover, ground biomass, mulch layers.",
    detail:
      "Each agent stakes USDC and carries a per-crop reputation score under ERC-8004. Wrong calls burn stake.",
    icon: BrainCircuit,
  },
  {
    n: "03",
    title: "Cross-check",
    lead: "The agent queries Sentinel-2 tiles, historical weather, and prior submissions from the same plot to confirm consistency.",
    detail:
      "Discrepancies escalate to a human-staked reviewer. Everything else settles autonomously.",
    icon: Satellite,
  },
  {
    n: "04",
    title: "Issue",
    lead: "If the practice checks out, a carbon credit token is minted with a confidence score and the full evidence hash.",
    detail:
      "The credit is sold into a pre-funded USDC pool from partner brands preparing for CBAM compliance.",
    icon: BadgeCheck,
  },
  {
    n: "05",
    title: "Settle",
    lead: "USDC lands in the farmer's wallet in under a second. No brokers. No conversion. No wait.",
    detail:
      "The farmer sees a plain-language receipt: what was verified, by whom, and how much they earned.",
    icon: Send,
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="py-24 md:py-36 bg-bone/50 border-y border-ink/8">
      <div className="container-content">
        <SectionEyebrow number="02" label="How Verdaro works" />

        <div className="mt-8 max-w-3xl">
          <h2 className="font-display text-display-lg text-ink [font-variation-settings:'SOFT'_50,'opsz'_144]">
            One{" "}
            <span className="italic text-field [font-variation-settings:'SOFT'_100,'WONK'_1,'opsz'_144]">
              programmable
            </span>{" "}
            job, from evidence to settlement.
          </h2>
          <p className="mt-6 font-sans text-[1.05rem] leading-[1.6] text-ink/70 max-w-prose">
            The full lifecycle runs on ERC-8183 job contracts. Each step is
            recorded on chain, each agent&rsquo;s stake and reputation move
            with the outcome, and the farmer&rsquo;s payout is settled in the
            same transaction that closes the job.
          </p>
        </div>

        {/* Steps */}
        <div className="mt-20 space-y-4">
          {steps.map((step, i) => (
            <motion.div
              key={step.n}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              className="group grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 py-8 border-t border-ink/12 first:border-t-2 first:border-ink/25"
            >
              {/* Left: number + icon */}
              <div className="md:col-span-2 flex md:flex-col items-baseline md:items-start gap-4">
                <span className="font-display text-[3rem] leading-none text-field/80 tabular-nums [font-variation-settings:'SOFT'_30]">
                  {step.n}
                </span>
                <step.icon
                  className="w-5 h-5 text-field/70 md:mt-2"
                  strokeWidth={1.5}
                />
              </div>

              {/* Middle: title + lead */}
              <div className="md:col-span-6">
                <h3 className="font-display text-2xl md:text-3xl text-ink [font-variation-settings:'SOFT'_50]">
                  {step.title}
                </h3>
                <p className="mt-3 font-sans text-[1rem] leading-[1.55] text-ink/75">
                  {step.lead}
                </p>
              </div>

              {/* Right: technical detail */}
              <div className="md:col-span-4 md:pl-6 md:border-l md:border-ink/10">
                <div className="font-mono text-[0.68rem] uppercase tracking-[0.15em] text-cherry mb-2">
                  Under the hood
                </div>
                <p className="font-sans text-sm text-ink/65 leading-relaxed">
                  {step.detail}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
