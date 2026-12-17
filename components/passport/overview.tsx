"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Box, ChevronDown, CircleHelp, Cloud, Filter, MapPin, Scale, Search, ShoppingBag, Wallet } from "lucide-react";
import { VerdaroBrand } from "@/components/verdaro-brand";
import { ARC_EXPLORER, arcMainnet, escrowAddress } from "@/lib/arc";
import { LOT_EXAMPLE, reviewExpired, useWorkspace } from "@/lib/demo-workspace";
import { CUSTODIANS, DISPLAY_ORIGIN, premium, usdc, type Lot, type Order } from "@/lib/passport";
import { SourcePlotMap } from "./source-plot-map";
import { studioPages } from "./studio";

const number = new Intl.NumberFormat("en-US");
const custodyColors = {
  Farmer: "bg-[#322a22] text-[#ebc48f]",
  Cooperative: "bg-[#293427] text-[#cde3a4]",
  Exporter: "bg-[#203732] text-[#addcd2]",
};
const orderColors = {
  Funded: "bg-[#253347] text-[#bdd7f3]",
  Accepted: "bg-[#2b3425] text-[#daeaa8]",
  Delivered: "bg-[#342b23] text-[#f1cda1]",
  Settled: "bg-[#213930] text-[#b3e2ce]",
  Refunded: "bg-[#362925] text-[#f1c3b9]",
};

function latestHolder(lot: Lot) {
  return lot.custody.at(-1)?.holder;
}

function WorkspaceNavigation() {
  return (
    <aside className="border-b border-[#27362d] bg-[#101914] lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-b-0 lg:border-r">
      <div className="flex min-h-[73px] items-center justify-between gap-4 px-5 lg:px-6">
        <Link href="/launch" aria-label="Verdaro workspace home"><VerdaroBrand dark /></Link>
        <Link href="/" aria-label="Back to the website" className="workspace-icon-link lg:hidden"><ArrowLeft size={17} aria-hidden="true" /></Link>
      </div>
      <nav aria-label="Workspace navigation" className="px-3 pb-3 lg:px-4 lg:pb-0">
        <ul className="flex flex-wrap gap-1 lg:grid lg:gap-1.5" role="list">
          {studioPages.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link href={href} aria-current={href === "/launch" ? "page" : undefined} className="workspace-nav-link">
                <Icon size={17} className="shrink-0" aria-hidden="true" /> {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-auto hidden space-y-1 border-t border-[#27362d] px-4 py-4 lg:block">
        <Link className="workspace-nav-link" href="/whitepaper"><CircleHelp size={17} aria-hidden="true" /> Whitepaper</Link>
        <Link className="workspace-nav-link" href="/"><ArrowLeft size={17} aria-hidden="true" /> Back to the website</Link>
      </div>
    </aside>
  );
}

export function WorkspaceOverview() {
  const { plots, lots, orders } = useWorkspace();
  const orderReviewCount = orders.filter((order) => order.status === "Delivered" && !reviewExpired(order)).length;
  const metrics = [
    { label: "Source plots", value: number.format(plots.length), icon: MapPin, note: "Registered in this browser" },
    { label: "Lot passports", value: number.format(lots.length), icon: Box, note: `${number.format(lots.filter((lot) => latestHolder(lot) === "Exporter").length)} with exporter handover` },
    { label: "Buyer orders", value: number.format(orders.length), icon: ShoppingBag, note: `${number.format(orderReviewCount)} awaiting buyer review` },
    { label: "Total lot weight", value: number.format(lots.reduce((total, lot) => total + lot.kg, 0)), unit: "kg", icon: Scale, note: "Across registered lots" },
  ];

  return (
    <div className="workspace-dark grid min-h-screen bg-[#0b110e] text-[#eef4e9] lg:grid-cols-[206px_minmax(0,1fr)] xl:grid-cols-[224px_minmax(0,1fr)]">
      <WorkspaceNavigation />
      <div className="min-w-0">
        <div className="border-b border-[#26362c] bg-[#0e1611]">
          <div className="mx-auto flex min-h-[52px] max-w-[1520px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-7 lg:px-8">
            <p className="font-mono text-xs text-[#a1b2a5]">Workspace <span aria-hidden="true" className="px-1 text-[#718779]">/</span> <span className="text-[#e0eddd]">Overview</span></p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="inline-flex min-h-7 items-center gap-1.5 rounded border border-[#5d4c32] bg-[#2a2318] px-2 text-xs font-medium text-[#f0d5a8]"><Cloud size={13} aria-hidden="true" /> Local demo</span>
              {escrowAddress && <Link href="/escrow" className="inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-[#d3ecad] hover:underline"><span className="size-1.5 rounded-full bg-[#bddb83]" aria-hidden="true" /> Arc Mainnet <ArrowUpRight size={12} aria-hidden="true" /></Link>}
            </div>
          </div>
        </div>

        <main className="mx-auto max-w-[1520px] space-y-5 px-4 pb-12 pt-4 sm:px-7 sm:pt-6 lg:px-8" aria-labelledby="workspace-title">
          <section className="relative isolate overflow-hidden rounded-xl border border-[#35483a] bg-[#18271d]" aria-labelledby="workspace-title">
            <div className="absolute inset-y-0 right-0 -z-10 w-full sm:w-[70%]" aria-hidden="true">
              <Image src="/workspace-coffee.webp" alt="" fill priority sizes="(max-width: 639px) 100vw, (max-width: 1023px) 70vw, 62vw" className="object-cover object-[62%_55%] opacity-55 sm:opacity-75" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#18271d] via-[#18271d]/65 to-[#18271d]/25 sm:via-[#18271d]/35 sm:to-[#18271d]/0" />
            </div>
            <div className="flex min-h-[192px] flex-wrap items-end justify-between gap-4 p-5 sm:p-7 xl:p-8">
              <div className="max-w-xl">
                <p className="flex items-center gap-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#d4e9b8]"><MapPin size={14} aria-hidden="true" /> {DISPLAY_ORIGIN}</p>
                <h1 id="workspace-title" className="mt-2 text-balance font-display text-[clamp(2.25rem,4.5vw,4rem)] leading-none tracking-[-0.04em] text-[#f2f5e9]">Verdaro Workspace</h1>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-[#d3e0cd]">Track coffee lots, review handovers, and settle buyer premiums on Arc.</p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <Link href="/cooperative" className="workspace-primary">Manage coffee lots <ArrowRight size={16} aria-hidden="true" /></Link>
                  <Link href="/buyer" className="workspace-secondary">Review orders <ArrowUpRight size={15} aria-hidden="true" /></Link>
                </div>
              </div>
              <Link href={`/passport/${LOT_EXAMPLE}`} className="hidden min-h-10 items-center gap-2 rounded-md border border-[#aaca9f]/40 bg-[#17291f]/85 px-3 text-xs text-[#f0f6e9] hover:bg-[#244334] md:inline-flex">Sample passport <span className="font-mono text-[#d5eca1]">{LOT_EXAMPLE}</span><ArrowUpRight size={14} aria-hidden="true" /></Link>
            </div>
          </section>

          <dl className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4" aria-label="Local demo totals">
            {metrics.map(({ label, value, unit, note, icon: Icon }) => (
              <div key={label} className="workspace-panel min-w-0 p-3 sm:p-4">
                <dt className="flex items-center justify-between gap-2 text-xs font-medium text-[#c5d4c4]">{label}<Icon size={17} className="shrink-0 text-[#bcd68d]" aria-hidden="true" /></dt>
                <dd className="mt-2 break-words font-mono text-xl font-medium leading-tight tracking-tight text-[#f4f7ed] sm:text-2xl">{value}{unit && <span className="ml-1.5 text-xs text-[#b5c8b3]">{unit}</span>}</dd>
                <dd className="mt-1.5 text-xs leading-relaxed text-[#9aaf9c]">{note}</dd>
              </div>
            ))}
          </dl>

          <div className="grid min-w-0 items-stretch gap-4 2xl:grid-cols-[minmax(0,1.6fr)_minmax(315px,1fr)] min-[1120px]:grid-cols-[minmax(0,1.48fr)_minmax(290px,1fr)]">
            <LotRegistry lots={lots} />
            <SourcePlotMap plots={plots} />
          </div>

          <div className="grid min-w-0 items-stretch gap-4 min-[1120px]:grid-cols-[minmax(0,1.48fr)_minmax(290px,1fr)] 2xl:grid-cols-[minmax(0,1.6fr)_minmax(315px,1fr)]">
            <OrderQueue orders={orders} />
            <EscrowPanel />
          </div>
          <footer className="flex flex-wrap items-center justify-between gap-2 pb-1 text-xs leading-relaxed text-[#a1b2a5]">
            <p>Plots, passports, and demo orders are saved in this browser.</p>
            <Link href="/whitepaper" className="inline-flex min-h-9 items-center gap-1 hover:text-[#d4ec9c]">Whitepaper <ArrowUpRight size={12} aria-hidden="true" /></Link>
          </footer>
        </main>
      </div>
    </div>
  );
}

function LotRegistry({ lots }: { lots: Lot[] }) {
  const [query, setQuery] = useState("");
  const [custody, setCustody] = useState("");
  const search = query.trim().toLowerCase();
  const filtered = lots.filter((lot) => {
    const holder = latestHolder(lot);
    return (!custody || holder === custody) && [lot.id, lot.grade, holder].some((field) => field?.toLowerCase().includes(search));
  });

  return (
    <section className="workspace-panel flex min-w-0 flex-col" aria-labelledby="registry-title">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 pb-3 pt-4 sm:px-5">
        <h2 id="registry-title" className="text-lg font-semibold tracking-tight">Lot registry</h2>
        <Link href="/cooperative" className="workspace-text-link">Cooperative <ArrowUpRight size={14} aria-hidden="true" /></Link>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-b border-[#2a3a2e] px-4 pb-3 sm:px-5">
        <label className="relative min-w-[155px] flex-1">
          <span className="sr-only">Search lots</span><Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#a9bdab]" aria-hidden="true" />
          <input type="search" placeholder="Search lots" value={query} onChange={(event) => setQuery(event.target.value)} className="workspace-control w-full pl-9" />
        </label>
        <label className="relative w-full min-[390px]:w-auto">
          <span className="sr-only">Filter by custody</span><Filter size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#a9bdab]" aria-hidden="true" />
          <select className="workspace-control w-full appearance-none pl-8 pr-8" value={custody} onChange={(event) => setCustody(event.target.value)}>
            <option value="">Any custody</option>
            {CUSTODIANS.map((holder) => <option key={holder}>{holder}</option>)}
          </select>
          <ChevronDown size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#a9bdab]" aria-hidden="true" />
        </label>
      </div>
      <table className="workspace-table w-full text-left">
        <caption className="sr-only">Local coffee lot passports</caption>
        <thead><tr><th scope="col">Lot ID</th><th scope="col" className="hidden sm:table-cell">Grade</th><th scope="col" className="hidden sm:table-cell">Weight</th><th scope="col" className="text-right">Custody</th></tr></thead>
        <tbody>
          {filtered.map((lot) => {
            const holder = latestHolder(lot);
            return (
              <tr key={lot.id}>
                <th scope="row" className="min-w-0">
                  <Link href={`/passport/${lot.id}`} className="inline-flex min-h-8 items-center gap-1.5 break-all font-mono text-xs font-medium text-[#d6eda3] hover:underline">{lot.id}<ArrowUpRight size={13} className="shrink-0" aria-hidden="true" /></Link>
                  <span className="block text-xs font-normal leading-relaxed text-[#a1b2a5] sm:hidden">{lot.grade} · {number.format(lot.kg)} kg</span>
                </th>
                <td className="hidden text-xs text-[#d1ddd0] sm:table-cell">{lot.grade}</td>
                <td className="hidden whitespace-nowrap font-mono text-xs text-[#d1ddd0] sm:table-cell">{number.format(lot.kg)} kg</td>
                <td className="text-right">{holder ? <span className={`workspace-pill ${custodyColors[holder]}`}>{holder}</span> : <span className="text-xs text-[#a1b2a5]">Unrecorded</span>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {!filtered.length && <p className="flex-1 px-4 py-8 text-center text-sm text-[#b3c3b2]">{lots.length ? "No lots match your filters." : "No lot passports yet."}</p>}
      <p className="mt-auto border-t border-[#293a2d] px-4 py-3 font-mono text-xs text-[#a2b5a3] sm:px-5" aria-live="polite">{number.format(filtered.length)} of {number.format(lots.length)} lots</p>
    </section>
  );
}

function OrderQueue({ orders }: { orders: Order[] }) {
  return (
    <section className="workspace-panel min-w-0" aria-labelledby="orders-title">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5">
        <h2 id="orders-title" className="text-lg font-semibold tracking-tight">Demo premium orders</h2>
        <Link href="/buyer" className="workspace-text-link">Buyer workspace <ArrowUpRight size={14} aria-hidden="true" /></Link>
      </div>
      <table className="workspace-table w-full text-left">
        <caption className="sr-only">Latest demo orders</caption>
        <thead><tr><th scope="col">Order</th><th scope="col" className="hidden sm:table-cell">Deposit</th><th scope="col" className="text-right">Status</th></tr></thead>
        <tbody>
          {orders.slice(0, 5).map((order) => (
            <tr key={order.id}>
              <th scope="row" className="min-w-0">
                <span className="break-all font-mono text-xs font-medium text-[#edf4e9]">{order.id}</span>
                <span className="mt-1 block text-xs font-normal text-[#a1b2a5]">{order.grade} · {number.format(order.kg)} kg</span>
                <span className="mt-1 block font-mono text-xs font-normal text-[#b7c8b5] sm:hidden">{usdc(premium(order))}</span>
              </th>
              <td className="hidden font-mono text-xs text-[#d1ddd0] sm:table-cell">{usdc(premium(order))}</td>
              <td className="text-right"><span className={`workspace-pill ${orderColors[order.status]}`}>{order.status}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
      {!orders.length && <p className="px-4 py-6 text-center text-sm text-[#b3c3b2]">No demo orders yet.</p>}
      {orders.length > 5 && <p className="border-t border-[#293a2d] px-4 py-3 font-mono text-xs text-[#a2b5a3] sm:px-5">Showing 5 of {number.format(orders.length)} orders</p>}
    </section>
  );
}

function EscrowPanel() {
  return (
    <section className="workspace-panel flex h-full flex-col p-4 sm:p-5" aria-labelledby="arc-escrow-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="arc-escrow-title" className="flex items-center gap-2 text-lg font-semibold tracking-tight"><Wallet size={19} className="text-[#bfdc86]" aria-hidden="true" /> Arc escrow</h2>
        {escrowAddress && <span className="workspace-pill bg-[#342c1c] text-[#f4d4a2]">Real USDC</span>}
      </div>
      <p className="mt-2 text-sm leading-relaxed text-[#a7bca8]">{escrowAddress ? "Open the wallet workspace to fund an order, anchor a passport, or release a premium." : "Escrow is available in demo mode for this deployment."}</p>
      {escrowAddress && (
        <>
          <dl className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-[#2b3e30] bg-[#0e1812] p-3 text-xs">
            <div><dt className="text-[#a1b2a5]">Network</dt><dd className="mt-1 font-medium text-[#dce9d9]">{arcMainnet.name}</dd></div>
            <div><dt className="text-[#a1b2a5]">Chain ID</dt><dd className="mt-1 font-mono font-medium text-[#dce9d9]">{arcMainnet.id}</dd></div>
          </dl>
          <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 pt-4">
            <Link href="/escrow" className="workspace-primary">Open Arc escrow <ArrowUpRight size={15} aria-hidden="true" /></Link>
            <a href={`${ARC_EXPLORER}/address/${escrowAddress}`} className="workspace-text-link">View contract <ArrowUpRight size={13} aria-hidden="true" /></a>
          </div>
        </>
      )}
    </section>
  );
}
