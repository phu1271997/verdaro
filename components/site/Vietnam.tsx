"use client";

import { motion } from "framer-motion";
import { SectionEyebrow } from "./Problem";

export function Vietnam() {
  return (
    <section id="vietnam" className="py-24 md:py-36">
      <div className="container-content">
        <SectionEyebrow number="05" label="Why Vietnam · why now" />

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
          <div className="lg:col-span-7">
            <h2 className="font-display text-display-lg text-ink [font-variation-settings:'SOFT'_50,'opsz'_144]">
              A pilot cohort of{" "}
              <span className="italic text-field [font-variation-settings:'SOFT'_100,'WONK'_1,'opsz'_144]">
                640,000
              </span>{" "}
              farms, and a buyer market that has to comply by January.
            </h2>
          </div>

          <div className="lg:col-span-5 lg:pt-3">
            <p className="font-sans text-[1.05rem] leading-[1.6] text-ink/75 max-w-prose">
              Vietnam is the world&rsquo;s second-largest coffee exporter and
              the largest producer of Robusta. The buyers of that coffee —
              Nestlé, JDE Peet&rsquo;s, Starbucks, Illy — all sell into the EU,
              which means they now sit inside the CBAM (Carbon Border
              Adjustment Mechanism) reporting regime.
            </p>
          </div>
        </div>

        {/* Two-column timeline + supply chain */}
        <div className="mt-20 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Left: Timeline */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5 }}
          >
            <div className="font-mono text-[0.68rem] uppercase tracking-[0.15em] text-cherry mb-6">
              Regulatory clock
            </div>
            <div className="space-y-6">
              {[
                {
                  when: "Q4 2025",
                  what: "EU CBAM transitional reporting begins across covered sectors.",
                },
                {
                  when: "2026",
                  what: "Coffee sector traceability requirements from EUDR (Deforestation Regulation) take effect for large importers.",
                },
                {
                  when: "2027",
                  what: "Full CBAM financial adjustments phase in. Buyers pay for embedded emissions they cannot trace or offset.",
                },
                {
                  when: "Today",
                  what: "Global brands are actively piloting smallholder-scale verification. The infrastructure to serve them does not exist yet.",
                  active: true,
                },
              ].map((item, i) => (
                <div key={i} className="flex gap-5">
                  <div className="flex-none pt-1">
                    <div
                      className={
                        "w-2 h-2 rounded-full " +
                        (item.active
                          ? "bg-cherry animate-verify-pulse"
                          : "bg-ink/30")
                      }
                    />
                  </div>
                  <div>
                    <div
                      className={
                        "font-mono text-xs uppercase tracking-wider " +
                        (item.active ? "text-cherry" : "text-ink/50")
                      }
                    >
                      {item.when}
                    </div>
                    <div className="mt-1 font-sans text-[0.95rem] text-ink/80 leading-snug">
                      {item.what}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right: Supply chain */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="font-mono text-[0.68rem] uppercase tracking-[0.15em] text-cherry mb-6">
              Where the money goes today
            </div>

            <div className="rounded-lg border border-ink/12 overflow-hidden">
              {[
                { role: "Farmer", pct: 8, note: "smallholder plot, sub 1 ha" },
                { role: "Cooperative", pct: 6, note: "aggregation, drying" },
                { role: "Verifier body", pct: 42, note: "site visits, audit" },
                { role: "Broker · registry", pct: 32, note: "listing, matching" },
                { role: "Retail buyer", pct: 12, note: "brand cost" },
              ].map((row, i) => (
                <div
                  key={row.role}
                  className={
                    "px-5 py-4 " +
                    (i > 0 ? "border-t border-ink/8 " : "") +
                    (row.role === "Farmer" ? "bg-cherry/5" : "bg-bone/40")
                  }
                >
                  <div className="flex items-baseline justify-between mb-2">
                    <div>
                      <span
                        className={
                          "font-display text-lg [font-variation-settings:'SOFT'_50] " +
                          (row.role === "Farmer" ? "text-cherry" : "text-ink")
                        }
                      >
                        {row.role}
                      </span>
                      <span className="ml-2 font-mono text-[0.7rem] text-ink/50">
                        {row.note}
                      </span>
                    </div>
                    <span
                      className={
                        "font-mono text-sm tabular-nums " +
                        (row.role === "Farmer"
                          ? "text-cherry font-semibold"
                          : "text-ink/70")
                      }
                    >
                      {row.pct}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-ink/10 rounded-full overflow-hidden">
                    <div
                      className={
                        "h-full rounded-full " +
                        (row.role === "Farmer" ? "bg-cherry" : "bg-field/50")
                      }
                      style={{ width: `${row.pct * 2}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-6 font-sans text-sm text-ink/60 leading-relaxed">
              With Verdaro, the verifier body and broker layers collapse into an
              agent stake and an on-chain job contract. Farmer share moves from{" "}
              <span className="font-mono">8%</span> toward{" "}
              <span className="font-mono text-field">70%+</span>.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
