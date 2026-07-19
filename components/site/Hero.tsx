"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export function Hero() {
  return (
    <section className="relative pt-14 pb-24 md:pt-24 md:pb-32 overflow-hidden">
      <div className="container-content grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-start">
        {/* Left: editorial thesis */}
        <div className="lg:col-span-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-3 mb-8"
          >
            <span className="h-px w-8 bg-field/60" />
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-field/80">
              Programmable Money Hackathon · Agentic Economy Track
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="font-display text-display-xl text-ink [font-variation-settings:'SOFT'_50,'opsz'_144]"
          >
            Sixty percent of a farmer&rsquo;s carbon check{" "}
            <span className="italic text-field [font-variation-settings:'SOFT'_100,'WONK'_1,'opsz'_144]">
              disappears
            </span>{" "}
            before it reaches them.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="mt-8 max-w-prose font-sans text-[1.125rem] leading-[1.55] text-ink/75"
          >
            Verdaro is an agentic settlement layer for carbon credits.
            Crop-specialized AI verifier agents validate on-farm practice against
            satellite and weather data, then pay smallholder farmers directly in
            USDC. No brokers. No paperwork. On Arc.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <Link
              href="/launch"
              className="group inline-flex items-center gap-2 rounded-full bg-field px-6 py-3.5 text-[0.95rem] text-paper hover:bg-field-dark transition-colors"
            >
              Launch app
              <ArrowRight
                className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                strokeWidth={2}
              />
            </Link>
            <a
              href="#problem"
              className="inline-flex items-center gap-1.5 rounded-full border border-ink/20 px-6 py-3.5 text-[0.95rem] text-ink hover:bg-ink/5 transition-colors"
            >
              Read the thesis
            </a>
          </motion.div>

          {/* Marginal note */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-16 flex items-start gap-4 border-l-2 border-cherry/40 pl-4"
          >
            <span className="font-mono text-xs uppercase tracking-[0.15em] text-cherry mt-1">
              Note
            </span>
            <p className="font-sans text-sm text-ink/60 max-w-md leading-relaxed">
              This work is being built for the Programmable Money Hackathon by
              Encode Club × Arc. Testnet only. All figures reference published
              coffee sector research and Circle/Arc documentation.
            </p>
          </motion.div>
        </div>

        {/* Right: verification badge */}
        <motion.div
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="lg:col-span-4"
        >
          <VerificationBadge />
        </motion.div>
      </div>

      {/* Ambient topographic pattern */}
      <TopographicBackdrop />
    </section>
  );
}

function VerificationBadge() {
  return (
    <div className="relative rounded-2xl border border-ink/10 bg-bone/60 p-6 backdrop-blur-sm">
      {/* Corner marks */}
      <CornerMarks />

      <div className="flex items-center justify-between mb-6">
        <span className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-field">
          Verified · On chain
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-field animate-verify-pulse" />
          <span className="font-mono text-[0.7rem] text-field/80">LIVE</span>
        </span>
      </div>

      <div className="font-display italic text-[1.75rem] leading-tight text-ink [font-variation-settings:'SOFT'_100,'WONK'_1]">
        Đắk Lắk highlands
      </div>
      <div className="mt-1 font-mono text-xs text-ink/60">FARM-VN-1247</div>

      <div className="my-6 h-px bg-ink/10" />

      <dl className="space-y-3.5 font-mono text-[0.78rem]">
        <div className="flex items-baseline justify-between">
          <dt className="text-ink/55 uppercase tracking-wider">Crop</dt>
          <dd className="text-ink">Robusta · shade-grown</dd>
        </div>
        <div className="flex items-baseline justify-between">
          <dt className="text-ink/55 uppercase tracking-wider">CO₂e saved</dt>
          <dd className="text-ink tabular-nums">2.4 t</dd>
        </div>
        <div className="flex items-baseline justify-between">
          <dt className="text-ink/55 uppercase tracking-wider">Confidence</dt>
          <dd className="text-ink tabular-nums">94.2%</dd>
        </div>
        <div className="flex items-baseline justify-between">
          <dt className="text-ink/55 uppercase tracking-wider">Settled</dt>
          <dd className="text-field tabular-nums font-semibold">24.00 USDC</dd>
        </div>
      </dl>

      <div className="mt-6 pt-4 border-t border-ink/10 flex items-center justify-between">
        <span className="font-mono text-[0.68rem] text-ink/40">
          0x8f2c…4b19
        </span>
        <a
          href="#ledger"
          className="inline-flex items-center gap-1 font-mono text-[0.68rem] uppercase tracking-wider text-field hover:text-field-dark transition-colors"
        >
          View proof
          <ArrowUpRight className="w-3 h-3" strokeWidth={2.5} />
        </a>
      </div>
    </div>
  );
}

function CornerMarks() {
  return (
    <>
      <span className="absolute top-2 left-2 w-2.5 h-2.5 border-t border-l border-ink/30" />
      <span className="absolute top-2 right-2 w-2.5 h-2.5 border-t border-r border-ink/30" />
      <span className="absolute bottom-2 left-2 w-2.5 h-2.5 border-b border-l border-ink/30" />
      <span className="absolute bottom-2 right-2 w-2.5 h-2.5 border-b border-r border-ink/30" />
    </>
  );
}

function TopographicBackdrop() {
  return (
    <svg
      className="pointer-events-none absolute -right-40 -top-40 w-[720px] h-[720px] opacity-[0.06] text-field"
      viewBox="0 0 720 720"
      fill="none"
      aria-hidden
    >
      {[280, 240, 200, 160, 120, 80, 40].map((r, i) => (
        <circle
          key={i}
          cx="360"
          cy="360"
          r={r + i * 8}
          stroke="currentColor"
          strokeWidth="1"
          fill="none"
        />
      ))}
    </svg>
  );
}
