"use client";

import { motion } from "framer-motion";
import { SectionEyebrow } from "./Problem";

const layers = [
  {
    role: "Settlement",
    name: "Arc",
    detail:
      "Circle\u2019s stablecoin-native L1. Sub-second finality means the farmer sees payment before they close the app. USDC gas keeps a $24 credit from being eaten by fees.",
    href: "https://docs.arc.network",
  },
  {
    role: "Job lifecycle",
    name: "ERC-8183",
    detail:
      "Each verification is a programmable job: farmer posts evidence, agent claims it, deliverable is submitted and evaluated, USDC releases on approval.",
    href: "https://eips.ethereum.org/EIPS/eip-8183",
  },
  {
    role: "Agent identity",
    name: "ERC-8004",
    detail:
      "Every verifier agent has an on-chain reputation, keyed per crop. A coffee-verified score doesn\u2019t carry over to pepper. Bad calls reduce it.",
    href: "https://eips.ethereum.org/EIPS/eip-8004",
  },
  {
    role: "Onboarding",
    name: "Circle Wallets",
    detail:
      "Email-based wallets for farmers. No seed phrases, no browser extension, no crypto vocabulary. The user experience is a receipt, not a hex string.",
    href: "https://developers.circle.com/wallets",
  },
  {
    role: "Cross-chain",
    name: "Circle Gateway",
    detail:
      "Buyer brands may hold USDC on Ethereum, Base, or elsewhere. Gateway unifies balances so the verification pool doesn\u2019t care where the funds sit.",
    href: "https://www.circle.com/gateway",
  },
  {
    role: "Interface",
    name: "App Kit",
    detail:
      "The frontend uses Circle\u2019s App Kit adapters to send, swap, and settle without hand-rolled contract calls. A few lines per action.",
    href: "https://docs.arc.network/app-kit",
  },
];

export function Stack() {
  return (
    <section id="stack" className="py-24 md:py-36 bg-field text-paper relative overflow-hidden">
      <div className="container-content relative">
        <div className="flex items-baseline gap-3">
          <span className="font-display italic text-2xl text-cherry-soft [font-variation-settings:'SOFT'_100,'WONK'_1]">
            § 04.
          </span>
          <span className="font-mono text-xs uppercase tracking-[0.18em] text-paper/60">
            The stack
          </span>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
          <div className="lg:col-span-6">
            <h2 className="font-display text-display-lg text-paper [font-variation-settings:'SOFT'_50,'opsz'_144]">
              Built on the tools that make this{" "}
              <span className="italic text-cherry-soft [font-variation-settings:'SOFT'_100,'WONK'_1,'opsz'_144]">
                possible
              </span>
              .
            </h2>
          </div>
          <div className="lg:col-span-6 lg:pt-3">
            <p className="font-sans text-[1.05rem] leading-[1.6] text-paper/75 max-w-prose">
              Verdaro wouldn&rsquo;t work on a general-purpose chain. Volatile
              gas would swallow the margin, week-long finality would break the
              user experience, and there&rsquo;d be no agent identity primitive
              to lean on. Arc and Circle&rsquo;s stack turn each of these
              problems into a boring integration decision.
            </p>
          </div>
        </div>

        {/* Layers grid */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-paper/10">
          {layers.map((layer, i) => (
            <motion.a
              key={layer.name}
              href={layer.href}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: i * 0.05 }}
              className="group bg-field p-8 hover:bg-field-soft transition-colors block"
            >
              <div className="font-mono text-[0.65rem] uppercase tracking-[0.18em] text-paper/50 mb-4">
                {layer.role}
              </div>
              <div className="font-display text-2xl text-paper mb-3 [font-variation-settings:'SOFT'_50]">
                {layer.name}
              </div>
              <p className="font-sans text-sm text-paper/70 leading-relaxed">
                {layer.detail}
              </p>
              <div className="mt-6 font-mono text-[0.65rem] uppercase tracking-wider text-paper/40 group-hover:text-cherry-soft transition-colors">
                Read docs →
              </div>
            </motion.a>
          ))}
        </div>
      </div>

      {/* Ambient pattern */}
      <TopoLines />
    </section>
  );
}

function TopoLines() {
  return (
    <svg
      className="absolute inset-0 w-full h-full opacity-[0.04] text-paper pointer-events-none"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden
    >
      {[100, 200, 300, 400, 500, 600, 700].map((y, i) => (
        <path
          key={i}
          d={`M0,${y} Q300,${y - 30 + i * 5} 600,${y} T1200,${y + 20 - i * 3}`}
          stroke="currentColor"
          strokeWidth="1"
          fill="none"
        />
      ))}
    </svg>
  );
}
