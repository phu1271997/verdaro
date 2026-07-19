"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export function CTA() {
  return (
    <section className="py-24 md:py-36 bg-bone/60 border-t border-ink/10">
      <div className="container-content">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.6 }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end"
        >
          <div className="lg:col-span-8">
            <div className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-cherry mb-6">
              § 06. Try it
            </div>
            <h2 className="font-display text-display-lg text-ink [font-variation-settings:'SOFT'_50,'opsz'_144]">
              A working prototype on Arc testnet.{" "}
              <span className="italic text-field [font-variation-settings:'SOFT'_100,'WONK'_1,'opsz'_144]">
                See a verification settle.
              </span>
            </h2>
            <p className="mt-6 font-sans text-[1.05rem] leading-[1.6] text-ink/70 max-w-prose">
              The app lets you post a mock farm submission, watch a specialized
              agent evaluate it, and confirm the USDC payout on-chain — end to
              end, in under thirty seconds.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-3 lg:items-end">
            <Link
              href="/launch"
              className="group inline-flex items-center gap-2 rounded-full bg-field px-7 py-4 text-[0.95rem] text-paper hover:bg-field-dark transition-colors w-fit"
            >
              Launch Verdaro
              <ArrowRight
                className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                strokeWidth={2}
              />
            </Link>
            <span className="font-mono text-[0.7rem] uppercase tracking-wider text-ink/40">
              Testnet · no wallet needed
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
