"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowUpRight, CircleHelp, Cloud, LayoutGrid, MapPinned, ScanLine, ShoppingBag, Wallet } from "lucide-react";
import { VerdaroBrand } from "@/components/verdaro-brand";
import { escrowAddress } from "@/lib/arc";

const navigation = [
  { href: "/launch", label: "Overview", icon: LayoutGrid },
  { href: "/cooperative", label: "Cooperative", icon: MapPinned },
  { href: "/buyer", label: "Buyer", icon: ShoppingBag },
  { href: "/passport/DL-2601", label: "Sample passport", icon: ScanLine },
  { href: "/escrow", label: "Arc escrow", icon: Wallet },
];

export function WorkspaceFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const passport = pathname.startsWith("/passport/");
  const exactPage = navigation.find(({ href }) => href === pathname);
  const live = pathname === "/escrow" && !!escrowAddress;
  const label = exactPage?.label ?? (passport ? "Lot passport" : "Workspace");

  return (
    <div className="workspace-dark grid min-h-screen bg-[#0b110e] text-[#eef4e9] lg:grid-cols-[206px_minmax(0,1fr)] xl:grid-cols-[224px_minmax(0,1fr)]">
      <a href="#workspace-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-[#d2ea93] focus:px-4 focus:py-2 focus:font-semibold focus:text-[#162116]">Skip to content</a>
      <aside className="border-b border-[#27362d] bg-[#101914] lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex min-h-[66px] shrink-0 items-center justify-between gap-4 px-4 sm:px-5 lg:min-h-[73px] lg:px-6">
          <Link href="/launch" aria-label="Verdaro workspace home"><VerdaroBrand dark /></Link>
          <Link href="/" aria-label="Back to the website" className="workspace-icon-link lg:hidden"><ArrowLeft size={17} aria-hidden="true" /></Link>
        </div>
        <nav aria-label="Workspace navigation" className="px-3 pb-3 lg:px-4 lg:pb-4">
          <ul className="workspace-nav-list" role="list">
            {navigation.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link href={href} aria-current={href === pathname ? "page" : passport && href.startsWith("/passport/") ? "location" : undefined} className="workspace-nav-link">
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
      <div className="min-w-0">
        <header className="border-b border-[#26362c] bg-[#0e1611]">
          <div className="mx-auto flex min-h-[52px] max-w-[1520px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-7 lg:px-8">
            <p className="font-mono text-xs text-[#a1b2a5]">Workspace <span aria-hidden="true" className="px-1 text-[#718779]">/</span> <span className="text-[#e0eddd]">{label}</span></p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {passport ? (
                <span className="workspace-pill border border-[#315348] bg-[#1b312b] text-[#b7e3d7]"><ScanLine size={13} aria-hidden="true" /> Read-only</span>
              ) : (
                <span className="workspace-pill border border-[#5d4c32] bg-[#2a2318] text-[#f0d5a8]">{live ? <Wallet size={13} aria-hidden="true" /> : <Cloud size={13} aria-hidden="true" />}{live ? "Real USDC" : "Local demo"}</span>
              )}
              {live && <span className="inline-flex min-h-9 items-center gap-1.5 text-xs font-medium text-[#d3ecad]"><span className="size-1.5 rounded-full bg-[#bddb83]" aria-hidden="true" /> Arc Mainnet</span>}
              {escrowAddress && !live && <Link href="/escrow" className="inline-flex min-h-9 items-center gap-1.5 rounded-sm text-xs font-medium text-[#d3ecad] hover:underline"><span className="size-1.5 rounded-full bg-[#bddb83]" aria-hidden="true" /> Arc Mainnet <ArrowUpRight size={12} aria-hidden="true" /></Link>}
            </div>
          </div>
        </header>
        <main id="workspace-content" tabIndex={-1} aria-labelledby="workspace-title">{children}</main>
      </div>
    </div>
  );
}
