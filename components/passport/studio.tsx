import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CircleAlert, CircleCheck, CircleDot, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import type { OrderStatus } from "@/lib/passport";

export function WorkspaceHeading({ title, description, eyebrow, actions, image = false }: {
  title: string; description?: ReactNode; eyebrow?: ReactNode; actions?: ReactNode; image?: boolean;
}) {
  return (
    <section className="workspace-heading relative isolate overflow-hidden rounded-xl border border-[#35483a] bg-[#18271d]" aria-labelledby="workspace-title">
      {image && (
        <div className="absolute inset-y-0 right-0 -z-10 w-full sm:w-[70%]" aria-hidden="true">
          <Image src="/workspace-coffee.webp" alt="" fill priority sizes="(max-width: 639px) 100vw, (max-width: 1023px) 70vw, 62vw" className="object-cover object-[62%_55%] opacity-55 sm:opacity-75" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#18271d] via-[#18271d]/65 to-[#18271d]/25 sm:via-[#18271d]/35 sm:to-[#18271d]/0" />
        </div>
      )}
      <div className="flex min-h-[154px] flex-wrap items-end justify-between gap-4 p-5 sm:p-7 xl:p-8">
        <div className="min-w-0 max-w-2xl">
          {eyebrow && <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] font-medium uppercase tracking-[0.13em] text-[#d4e9b8]">{eyebrow}</div>}
          <h1 id="workspace-title" className="break-words font-display text-[clamp(2rem,4.1vw,3.6rem)] leading-[1.04] tracking-[-0.04em] text-[#f2f5e9]">{title}</h1>
          {description && <div className="mt-3 max-w-xl text-sm leading-relaxed text-[#d2dece]">{description}</div>}
        </div>
        {actions && <div className="flex min-w-0 flex-wrap items-center gap-2.5">{actions}</div>}
      </div>
    </section>
  );
}

const noticeTones = {
  info: { color: "border-[#385043] bg-[#172820] text-[#cce0d3]", icon: CircleDot },
  success: { color: "border-[#385540] bg-[#1b2d20] text-[#d5ebd0]", icon: CircleCheck },
  warning: { color: "border-[#665435] bg-[#2a2419] text-[#f2d6aa]", icon: TriangleAlert },
  error: { color: "border-[#6a4743] bg-[#302020] text-[#ffceca]", icon: CircleAlert },
};

export function WorkspaceNotice({ tone = "info", children }: { tone?: keyof typeof noticeTones; children: ReactNode }) {
  const { color, icon: Icon } = noticeTones[tone];
  return (
    <p role={tone === "error" ? "alert" : tone === "success" ? "status" : undefined} className={`flex min-w-0 items-start gap-2.5 rounded-lg border px-4 py-3 text-sm leading-relaxed ${color}`}>
      <Icon size={17} className="mt-0.5 shrink-0" aria-hidden="true" /> <span className="min-w-0 break-words">{children}</span>
    </p>
  );
}

export function StudioShell({ title, description, actions, children }: { title: string; description: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <>
      <WorkspaceHeading title={title} description={description} actions={actions} />
      <WorkspaceNotice>Demo mode · Sample records and simulated USDC. Changes stay in this browser.</WorkspaceNotice>
      {children}
    </>
  );
}

export function Panel({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`workspace-panel min-w-0 p-4 sm:p-5 ${className}`}>
      <h2 className="mb-4 text-lg font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid min-w-0 gap-1.5 text-sm font-medium text-[#c8d8c7]">{label}{children}</label>;
}

export function StatusPill({ children }: { children: ReactNode }) {
  return <span className="workspace-pill bg-[#263426] text-[#d3e7b7]">{children}</span>;
}

const orderTones = {
  Unlisted: "bg-[#263426] text-[#d3e7b7]",
  Funded: "bg-[#253347] text-[#bdd7f3]",
  Accepted: "bg-[#2b3425] text-[#daeaa8]",
  Delivered: "bg-[#342b23] text-[#f1cda1]",
  Settled: "bg-[#213930] text-[#b3e2ce]",
  Refunded: "bg-[#362925] text-[#f1c3b9]",
};

export function OrderStatusPill({ status, demo }: { status: OrderStatus | "Unlisted"; demo?: boolean }) {
  return <span className={`workspace-pill ${orderTones[status]}`}>{status}{demo ? " · demo" : ""}</span>;
}

export function PassportLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link className="workspace-secondary" href={href}>{children}<ArrowUpRight size={16} aria-hidden="true" /></Link>;
}
