"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { SectionEyebrow } from "./Problem";
import { Check } from "lucide-react";

type LedgerEntry = {
  id: string;
  farmName: string;
  farmId: string;
  location: string;
  crop: string;
  practice: string;
  co2e: string;
  agent: string;
  confidence: string;
  settled: string;
  txHash: string;
  status: "verified" | "verifying" | "pending";
};

const entries: LedgerEntry[] = [
  {
    id: "1",
    farmName: "Đắk Lắk highlands",
    farmId: "FARM-VN-1247",
    location: "Buôn Ma Thuột, VN",
    crop: "Robusta",
    practice: "shade-grown · reduced N",
    co2e: "2.4 t",
    agent: "CoffeeVerifier-v2",
    confidence: "94.2%",
    settled: "24.00 USDC",
    txHash: "0x8f2c…4b19",
    status: "verified",
  },
  {
    id: "2",
    farmName: "Lâm Đồng terraces",
    farmId: "FARM-VN-0891",
    location: "Bảo Lộc, VN",
    crop: "Arabica",
    practice: "cover crop · compost",
    co2e: "1.8 t",
    agent: "CoffeeVerifier-v2",
    confidence: "91.7%",
    settled: "18.00 USDC",
    txHash: "0x3a71…9c02",
    status: "verified",
  },
  {
    id: "3",
    farmName: "Kon Tum smallholding",
    farmId: "FARM-VN-2104",
    location: "Đăk Hà, VN",
    crop: "Robusta",
    practice: "agroforestry · shade",
    co2e: "3.1 t",
    agent: "CoffeeVerifier-v2",
    confidence: "—",
    settled: "—",
    txHash: "—",
    status: "verifying",
  },
  {
    id: "4",
    farmName: "Gia Lai plot",
    farmId: "FARM-VN-1873",
    location: "Chư Sê, VN",
    crop: "Pepper",
    practice: "no-till · biochar",
    co2e: "1.2 t",
    agent: "PepperVerifier-v1",
    confidence: "88.4%",
    settled: "12.00 USDC",
    txHash: "0xd41f…7e83",
    status: "verified",
  },
  {
    id: "5",
    farmName: "Sơn La cooperative",
    farmId: "FARM-VN-0442",
    location: "Mộc Châu, VN",
    crop: "Arabica",
    practice: "shade-grown · mulch",
    co2e: "2.7 t",
    agent: "CoffeeVerifier-v2",
    confidence: "96.1%",
    settled: "27.00 USDC",
    txHash: "0x62a8…1d55",
    status: "verified",
  },
];

export function Ledger() {
  return (
    <section id="ledger" className="py-24 md:py-36">
      <div className="container-content">
        <SectionEyebrow number="03" label="The verification ledger" />

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-end">
          <div className="lg:col-span-7">
            <h2 className="font-display text-display-lg text-ink [font-variation-settings:'SOFT'_50,'opsz'_144]">
              Every credit carries its{" "}
              <span className="italic text-field [font-variation-settings:'SOFT'_100,'WONK'_1,'opsz'_144]">
                evidence
              </span>
              .
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="font-sans text-[1rem] leading-[1.6] text-ink/70 max-w-prose">
              A live view of the on-chain ledger. Each row is a completed job:
              a verified practice, an agent that staked its reputation on the
              call, and a settlement to the farmer&rsquo;s wallet. Sample data
              shown for illustration.
            </p>
          </div>
        </div>

        {/* Ledger sheet */}
        <div className="mt-16 relative">
          <LedgerSheet />
        </div>
      </div>
    </section>
  );
}

function LedgerSheet() {
  return (
    <div className="relative rounded-lg border border-ink/15 bg-bone/70 overflow-hidden shadow-[0_2px_0_rgba(26,30,27,0.04),0_20px_60px_-30px_rgba(26,30,27,0.15)]">
      {/* Sheet header */}
      <div className="border-b border-ink/12 bg-paper/40 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-field animate-verify-pulse" />
          <span className="font-mono text-xs uppercase tracking-[0.15em] text-ink/70">
            Live verification ledger · Arc Testnet
          </span>
        </div>
        <span className="font-mono text-xs text-ink/50 hidden sm:block">
          Refreshed <TimeAgo />
        </span>
      </div>

      {/* Column headers */}
      <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-3 border-b border-ink/10 bg-paper/20 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ink/50">
        <div className="col-span-3">Farm · ID</div>
        <div className="col-span-2">Crop · Practice</div>
        <div className="col-span-1 text-right">CO₂e</div>
        <div className="col-span-2">Verifier · Confidence</div>
        <div className="col-span-2 text-right">Settled</div>
        <div className="col-span-2 text-right">Tx</div>
      </div>

      {/* Entries */}
      <div className="divide-y divide-ink/8">
        {entries.map((entry, i) => (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            className={
              "grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 px-6 py-5 items-center relative " +
              (entry.status === "verifying" ? "bg-field/[0.03]" : "")
            }
          >
            {/* Farm name + ID */}
            <div className="md:col-span-3">
              <div className="font-display italic text-lg text-ink leading-tight [font-variation-settings:'SOFT'_100,'WONK'_1]">
                {entry.farmName}
              </div>
              <div className="font-mono text-[0.7rem] text-ink/50 mt-0.5">
                {entry.farmId} · {entry.location}
              </div>
            </div>

            {/* Crop · practice */}
            <div className="md:col-span-2 font-mono text-[0.78rem]">
              <div className="text-ink">{entry.crop}</div>
              <div className="text-ink/50 text-[0.7rem] mt-0.5">
                {entry.practice}
              </div>
            </div>

            {/* CO2e */}
            <div className="md:col-span-1 font-mono text-sm text-ink tabular-nums md:text-right">
              {entry.co2e}
            </div>

            {/* Verifier · confidence */}
            <div className="md:col-span-2 font-mono text-[0.72rem]">
              {entry.status === "verifying" ? (
                <div className="inline-flex items-center gap-2 text-field">
                  <span className="w-1.5 h-1.5 rounded-full bg-field animate-verify-pulse" />
                  <span>Verifying…</span>
                </div>
              ) : (
                <>
                  <div className="text-ink/70">{entry.agent}</div>
                  <div className="text-field tabular-nums mt-0.5">
                    {entry.confidence}
                  </div>
                </>
              )}
            </div>

            {/* Settled */}
            <div className="md:col-span-2 md:text-right font-mono text-sm tabular-nums">
              {entry.status === "verified" ? (
                <span className="inline-flex items-center gap-1.5 text-field font-semibold">
                  <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                  {entry.settled}
                </span>
              ) : (
                <span className="text-ink/40">—</span>
              )}
            </div>

            {/* Tx */}
            <div className="md:col-span-2 md:text-right font-mono text-[0.7rem] text-ink/45">
              {entry.txHash}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Footer */}
      <div className="border-t border-ink/12 bg-paper/40 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="font-mono text-[0.7rem] text-ink/50">
          Showing 5 of 1,247 entries · Sample data · Testnet
        </div>
        <a
          href="/launch"
          className="font-mono text-[0.7rem] uppercase tracking-[0.15em] text-field hover:text-field-dark transition-colors"
        >
          Open full ledger →
        </a>
      </div>

      {/* Certificate corner marks */}
      <span className="absolute top-3 left-3 w-3 h-3 border-t border-l border-ink/25 pointer-events-none" />
      <span className="absolute top-3 right-3 w-3 h-3 border-t border-r border-ink/25 pointer-events-none" />
      <span className="absolute bottom-3 left-3 w-3 h-3 border-b border-l border-ink/25 pointer-events-none" />
      <span className="absolute bottom-3 right-3 w-3 h-3 border-b border-r border-ink/25 pointer-events-none" />
    </div>
  );
}

function TimeAgo() {
  const [seconds, setSeconds] = useState(3);
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => (s > 30 ? 1 : s + 1)), 1000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">{seconds}s ago</span>;
}
