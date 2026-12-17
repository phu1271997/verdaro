import type { Metadata } from "next";
import Link from "next/link";
import { escrowAddress } from "@/lib/arc";
import { ArcEscrow } from "@/components/passport/arc-escrow";
import { Panel, WorkspaceHeading } from "@/components/passport/studio";

export const metadata: Metadata = { title: "Arc escrow | Verdaro" };

export default function EscrowPage() {
  return (
    <>
      <WorkspaceHeading title="Arc premium escrow" description="Fund buyer premiums, record delivery, and settle approved weight in USDC." />
      {escrowAddress ? <ArcEscrow address={escrowAddress} /> : <Panel title="Demo deployment">
        <p className="mb-4 text-sm leading-relaxed text-[#abbfac]">Arc wallet transactions are disabled in this deployment. Use the Buyer workspace to try orders and settlement with simulated USDC.</p>
        <Link className="workspace-primary" href="/buyer">Open buyer demo</Link>
      </Panel>}
    </>
  );
}
