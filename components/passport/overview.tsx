"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, Box, MapPin, ScanLine, ShoppingBag, Sprout, Wallet } from "lucide-react";
import { escrowAddress } from "@/lib/arc";
import { useWorkspace } from "@/lib/demo-workspace";
import { Panel, StatusPill, StudioShell } from "./studio";

const tasks = [
  { href: "/cooperative", label: "Cooperative", icon: Sprout, text: "Register plots, build lot passports and record custody transfers." },
  { href: "/buyer", label: "Buyer", icon: ShoppingBag, text: "Create demo orders, review evidence and download the EUDR data package." },
  { href: "/passport/DL-2601", label: "Sample passport", icon: ScanLine, text: "Open the public origin and custody record for a sample lot." },
];

export function WorkspaceOverview() {
  const { plots, lots, orders } = useWorkspace();
  const metrics = [
    { label: "Source plots", value: plots.length, icon: MapPin },
    { label: "Lot passports", value: lots.length, icon: Box },
    { label: "Buyer orders", value: orders.length, icon: ShoppingBag },
  ];
  return (
    <StudioShell title="Verdaro Workspace" description="Manage coffee-lot records and review the premium settlement workflow." current="/launch">
      <div className="grid gap-3 min-[440px]:grid-cols-3">
        {metrics.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-center gap-3 rounded-xl border border-field/15 bg-white p-4 sm:p-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#e8f0e5] text-field"><Icon size={19} aria-hidden="true" /></span>
            <div><p className="text-xs font-medium text-[#526357]">{label}</p><p className="mt-0.5 text-2xl font-semibold leading-none tabular-nums text-[#192e23]">{value || "—"}</p></div>
          </div>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {tasks.map(({ href, label, text, icon: Icon }) => (
          <Link key={href} href={href} className="group flex h-full flex-col rounded-xl border border-field/15 bg-white p-5 transition-colors hover:border-field/45 hover:bg-[#f9fbf5]">
            <span className="flex items-center justify-between text-field"><Icon size={23} aria-hidden="true" /><ArrowUpRight size={18} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" /></span>
            <span className="mt-4 text-lg font-semibold text-[#192e23]">{label}</span>
            <span className="mt-2 text-sm leading-relaxed text-[#526357]">{text}</span>
          </Link>
        ))}
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[1.45fr_1fr]">
        <Panel title="Lot passports">
          <ul className="divide-y divide-field/10">
            {lots.slice(0, 5).map((lot) => (
              <li key={lot.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div><Link href={"/passport/" + lot.id} className="font-mono text-sm font-semibold text-field underline-offset-4 hover:underline">{lot.id}</Link>
                  <p className="mt-1 text-xs text-[#526357]">{lot.grade} · {lot.kg.toLocaleString("en-US")} kg</p>
                </div>
                <StatusPill>{lot.custody[lot.custody.length - 1].holder}</StatusPill>
              </li>
            ))}
          </ul>
        </Panel>
        {escrowAddress && (
          <section className="rounded-xl bg-[#1e3e2e] p-5 text-[#f1f5e7] sm:p-6">
            <Wallet size={23} className="text-[#d5e4a6]" aria-hidden="true" />
            <h2 className="mt-4 font-display text-2xl">Arc Mainnet escrow</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#dce8d8]">Open the wallet workspace to fund, verify or settle a real USDC premium order.</p>
            <Link href="/escrow" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#dae8af] px-4 text-sm font-semibold text-[#1e3e2e] hover:bg-[#edf4d3]">Open Arc escrow <ArrowRight size={16} aria-hidden="true" /></Link>
          </section>
        )}
      </div>
    </StudioShell>
  );
}
