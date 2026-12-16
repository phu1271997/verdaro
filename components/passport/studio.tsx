import Link from "next/link";
import { ArrowUpRight, CircleDot, Coffee, PackageCheck } from "lucide-react";
import type { ReactNode } from "react";
import { VerdaroBrand } from "@/components/verdaro-brand";
import { escrowAddress } from "@/lib/arc";

export function StudioHeader({ current, vi = false }: { current?: string; vi?: boolean }) {
  const pages = [
    { href: "/cooperative", text: vi ? "Hợp tác xã" : "Cooperative" },
    { href: "/buyer", text: vi ? "Bên mua" : "Buyer" },
    { href: "/passport/DL-2601", text: vi ? "Hộ chiếu mẫu" : "Sample passport" },
  ];
  return (
    <header className="border-b border-field/15 bg-[#f6f4ed]">
      <div className="container-content flex min-h-[72px] flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
        <Link href="/" aria-label="Verdaro home"><VerdaroBrand /></Link>
        <nav aria-label={vi ? "Điều hướng chính" : "Main navigation"} className="flex flex-wrap items-center gap-x-4 gap-y-1 sm:gap-7">
          {pages.map(({ href, text }) => (
            <Link key={href} href={href} aria-current={current === href ? "page" : undefined}
              className="rounded-sm py-2 text-xs font-medium text-field hover:underline aria-[current=page]:underline sm:text-sm">
              {text}
            </Link>
          ))}
          {escrowAddress && (
            <Link href="/escrow" aria-current={current === "/escrow" ? "page" : undefined}
              className="rounded-sm py-2 text-xs font-semibold text-field hover:underline aria-[current=page]:underline sm:text-sm">
              {vi ? "Ký quỹ trên Arc" : "Arc Mainnet escrow"}
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

export function DemoNotice({ vi = false }: { vi?: boolean }) {
  return (
    <p className="flex items-start gap-2 rounded-lg border border-amber-900/15 bg-[#f4eddb] px-4 py-2.5 text-sm text-[#614a22]">
      <CircleDot size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
      {vi ? "Chế độ demo · Dữ liệu mẫu và thao tác lưu trong trình duyệt. Số dư USDC mô phỏng."
        : "Demo mode · Sample records and simulated USDC. Changes stay in this browser."}
    </p>
  );
}

export function StudioShell({ title, description, current, vi = false, children }: {
  title: string; description: string; current: string; vi?: boolean; children: ReactNode;
}) {
  return (
    <div lang={vi ? "vi" : "en"}>
      <StudioHeader current={current} vi={vi} />
      <main className="container-content space-y-6 pb-20 pt-9 sm:pt-12">
        <div>
          <h1 className="text-balance font-display text-display-md font-medium text-field-dark">{title}</h1>
          <p className="mt-2 max-w-prose text-sm leading-relaxed text-ink/75 sm:text-base">{description}</p>
        </div>
        <DemoNotice vi={vi} />
        {children}
      </main>
    </div>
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
  return <span className="inline-flex items-center rounded-full bg-field/10 px-2.5 py-1 text-xs font-medium text-field-dark">{children}</span>;
}

export function PassportLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link className="studio-secondary" href={href}>{children}<ArrowUpRight size={16} aria-hidden="true" /></Link>;
}

export function PassportSpecimen() {
  return (
    <div className="min-w-0 rounded-2xl border border-white/20 bg-[#f7f3e6] p-5 text-field-dark shadow-[0_22px_70px_rgba(0,0,0,0.22)] sm:p-7">
      <div className="flex items-center justify-between gap-2 border-b border-field/15 pb-4">
        <span className="inline-flex items-center gap-2 text-sm font-semibold"><Coffee size={19} aria-hidden="true" /> Coffee lot passport</span>
        <StatusPill>Sample</StatusPill>
      </div>
      <p className="mt-5 text-xs font-medium tracking-widest text-field">DL-2601</p>
      <p className="mt-1 font-display text-3xl sm:text-4xl">Đắk Lắk Robusta</p>
      <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-[#eae9dd] p-4 text-sm">
        <div><dt className="text-ink/65">Net lot weight</dt><dd className="mt-0.5 font-semibold">2,400 kg</dd></div>
        <div><dt className="text-ink/65">Source plots</dt><dd className="mt-0.5 font-semibold">7 recorded</dd></div>
      </dl>
      <div className="mt-5 flex items-center gap-2 text-sm">
        <PackageCheck size={18} aria-hidden="true" /> Farmer → Cooperative → Exporter
      </div>
    </div>
  );
}
