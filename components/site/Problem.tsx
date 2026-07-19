"use client";

import { motion } from "framer-motion";

const stats = [
  {
    figure: "60–80%",
    label: "of carbon revenue captured by verifiers and brokers",
    source: "World Bank State of the Carbon Market, 2024",
  },
  {
    figure: "$12–40",
    label: "verification cost per carbon credit at smallholder scale",
    source: "Gold Standard smallholder methodology",
  },
  {
    figure: "6–18 mo",
    label: "settlement time from practice to farmer payout",
    source: "Verra registry issuance timelines",
  },
  {
    figure: "640K",
    label: "smallholder coffee farms in Vietnam, mostly under 1 ha",
    source: "Vietnam Coffee & Cocoa Association",
  },
];

export function Problem() {
  return (
    <section id="problem" className="py-24 md:py-36 relative">
      <div className="container-content">
        <SectionEyebrow number="01" label="The problem" />

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
          <div className="lg:col-span-6">
            <h2 className="font-display text-display-lg text-ink [font-variation-settings:'SOFT'_50,'opsz'_144]">
              Carbon markets were{" "}
              <span className="italic text-cherry [font-variation-settings:'SOFT'_100,'WONK'_1,'opsz'_144]">
                designed
              </span>{" "}
              for plantations, not for farms under one hectare.
            </h2>
          </div>

          <div className="lg:col-span-6 lg:pt-3">
            <p className="font-sans text-[1.05rem] leading-[1.6] text-ink/75 max-w-prose">
              A smallholder coffee farmer in Đắk Lắk can genuinely sequester
              two tonnes of CO₂ per year through shade-grown practice and
              reduced fertilizer use. On paper, that&rsquo;s $40–80 in carbon
              credits. In practice, verification and brokerage swallow most of
              it, and the settlement arrives, if at all, more than a year later.
            </p>
            <p className="mt-4 font-sans text-[1.05rem] leading-[1.6] text-ink/75 max-w-prose">
              The infrastructure was built for one 10,000-hectare plantation,
              not for ten thousand one-hectare farms. Verdaro rebuilds it for
              the second case.
            </p>
          </div>
        </div>

        {/* Stats grid */}
        <div className="mt-20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-ink/10 border-y border-ink/10">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.figure}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="py-10 sm:px-6 lg:px-8 first:sm:pl-0 last:sm:pr-0"
            >
              <div className="font-display text-[2.5rem] leading-none text-field tabular-nums [font-variation-settings:'SOFT'_30,'opsz'_144]">
                {stat.figure}
              </div>
              <div className="mt-4 font-sans text-sm text-ink/75 leading-snug">
                {stat.label}
              </div>
              <div className="mt-3 font-mono text-[0.65rem] uppercase tracking-wider text-ink/40">
                {stat.source}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SectionEyebrow({
  number,
  label,
}: {
  number: string;
  label: string;
}) {
  return (
    <div className="flex items-baseline gap-3">
      <span className="font-display italic text-2xl text-cherry [font-variation-settings:'SOFT'_100,'WONK'_1]">
        § {number}.
      </span>
      <span className="section-label">{label}</span>
    </div>
  );
}
