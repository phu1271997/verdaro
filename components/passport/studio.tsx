import Link from "next/link";
import { ArrowUpRight, CircleDot, LayoutGrid, MapPinned, ScanLine, ShoppingBag, Wallet } from "lucide-react";
import type { ReactNode } from "react";
import { VerdaroBrand } from "@/components/verdaro-brand";
import { escrowAddress } from "@/lib/arc";

export const studioPages = [
  { href: "/launch", label: "Overview", icon: LayoutGrid },
  { href: "/cooperative", label: "Cooperative", icon: MapPinned },
  { href: "/buyer", label: "Buyer", icon: ShoppingBag },
  { href: "/passport/DL-2601", label: "Sample passport", icon: ScanLine },
  ...(escrowAddress ? [{ href: "/escrow", label: "Arc escrow", icon: Wallet }] : []),
];

export function StudioHeader({ current }: { current?: string }) {
  return (
    <header className="workspace-dark border-b border-[#2c3c30] bg-[#101713] text-[#eef4e8]">
      <div className="container-content flex min-h-[67px] flex-wrap items-center justify-between gap-2 py-3">
        <div className="flex items-center gap-3">
          <Link href="/" aria-label="Verdaro home"><VerdaroBrand dark /></Link>
          <span className="border-l border-[#34463a] pl-3 text-xs font-medium text-[#a7b8a6]">Workspace</span>
        </div>
        <Link href="/whitepaper" className="inline-flex min-h-10 items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-[#c6d6c1] hover:bg-[#233329]">
          Whitepaper <ArrowUpRight size={13} aria-hidden="true" />
        </Link>
      </div>
      <div className="border-t border-[#2c3c30] bg-[#17221b]">
        <nav aria-label="Workspace navigation" className="container-content flex flex-wrap items-center gap-x-1 gap-y-2 py-2 sm:gap-x-2">
          {studioPages.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} aria-current={current === href ? "page" : undefined}
              className="inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs font-medium text-[#aebcac] transition-colors hover:bg-[#26382d] hover:text-[#f4f7ef] aria-[current=page]:bg-[#2a3824] aria-[current=page]:text-[#e1f6b3] sm:px-4 sm:text-sm">
              <Icon size={15} aria-hidden="true" /> {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function DemoNotice() {
  return (
    <p className="flex items-start gap-2 rounded-lg border border-[#bd9d55]/35 bg-[#f8f2df] px-4 py-2.5 text-sm text-[#614a22]">
      <CircleDot size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
      Demo mode · Sample records and simulated USDC. Changes stay in this browser.
    </p>
  );
}

export function StudioShell({ title, description, current, children }: {
  title: string; description: string; current: string; children: ReactNode;
}) {
  return (
    <>
      <StudioHeader current={current} />
      <main className="container-content space-y-6 pb-20 pt-8 sm:pt-11">
        <div>
          <h1 className="text-balance font-display text-display-md font-medium text-[#192e23]">{title}</h1>
          <p className="mt-2 max-w-prose text-sm leading-relaxed text-[#526357] sm:text-base">{description}</p>
        </div>
        <DemoNotice />
        {children}
      </main>
    </>
  );
}

export function Panel({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={"studio-panel " + className}>
      <h2 className="mb-4 font-display text-2xl font-medium text-field-dark">{title}</h2>
      {children}
    </section>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid min-w-0 gap-1.5 text-sm font-medium text-ink">{label}{children}</label>;
}

export function StatusPill({ children }: { children: ReactNode }) {
  return <span className="inline-flex items-center rounded-full bg-[#e7efe1] px-2.5 py-1 text-xs font-medium text-field-dark">{children}</span>;
}

export function PassportLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link className="studio-secondary" href={href}>{children}<ArrowUpRight size={16} aria-hidden="true" /></Link>;
}
