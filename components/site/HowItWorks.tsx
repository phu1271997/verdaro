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
    title: "Start a record",
    lead: "The farmer selects a crop, growing area, and practice, then photographs the plot before starting.",
    detail:
      "The draft saves dates, notes, and photo fingerprints on the farmer’s device.",
    icon: Camera,
  },
  {
    n: "02",
    title: "Track the change",
    lead: "The farmer photographs the same plot after the change and again at follow-up.",
    detail:
      "The completed record can be downloaded and shared privately with the three original photos.",
    icon: BrainCircuit,
  },
  {
    n: "03",
    title: "Review the record",
    lead: "The reviewer matches the season record to Arc, then checks each original photo and compares the three milestones.",
    detail:
      "The dates come from the farmer. The reviewer decides whether the photos show the claimed practice.",
    icon: Satellite,
  },
  {
    n: "04",
    title: "Record",
    lead: "The registry stores the final review decision and the reviewer’s confidence.",
    detail:
      "Every approval is subject to the configured payout cap and available pool funds.",
    icon: BadgeCheck,
  },
  {
    n: "05",
    title: "Settle",
    lead: "Approval releases USDC from the pool directly to the farmer’s wallet in the same transaction.",
    detail:
      "The workspace shows the decision, the reviewer’s wallet, and the amount paid.",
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
            From a{" "}
            <span className="italic text-field [font-variation-settings:'SOFT'_100,'WONK'_1,'opsz'_144]">
              season record
            </span>{" "}
            to a USDC payout.
          </h2>
          <p className="mt-6 font-sans text-[1.05rem] leading-[1.6] text-ink/70 max-w-prose">
            VerdaroRegistry records submissions and review decisions on Arc Mainnet.
            Authorized reviewers sign each decision, and Arc records confirmed payouts.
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
