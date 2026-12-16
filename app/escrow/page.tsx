import type { Metadata } from "next";
import Link from "next/link";
import { escrowAddress } from "@/lib/arc";
import { ArcEscrow } from "@/components/passport/arc-escrow";
import { Panel, StudioHeader } from "@/components/passport/studio";

export const metadata: Metadata = { title: "Arc escrow | Verdaro" };

export default function EscrowPage() {
  return (
    <>
      <StudioHeader current="/escrow" />
      <main className="container-content space-y-5 pb-20 pt-9 sm:pt-12">
        <h1 className="font-display text-display-md text-field-dark">Arc premium escrow</h1>
        {escrowAddress ? <ArcEscrow address={escrowAddress} /> : <Panel title="Demo deployment">
          <p className="mb-4 text-sm text-ink/75">Arc contract wiring is disabled in this build. Try the simulated order and delivery flow in the buyer workspace.</p>
          <Link className="studio-button" href="/buyer">Open buyer demo</Link>
        </Panel>}
      </main>
    </>
  );
}
