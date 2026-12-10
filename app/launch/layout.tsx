import type { Metadata } from "next";
import type { ReactNode } from "react";
import { VerdaroBrand } from "@/components/verdaro-brand";

export const metadata: Metadata = {
  title: "Verdaro App — Settlement Workspace",
  description: "Prepare and verify farm season records and track USDC settlement on Arc Mainnet.",
};

export default function LaunchLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="border-b border-ink/10 bg-paper/80">
        <div className="container-content flex h-16 items-center">
          <VerdaroBrand />
        </div>
      </header>
      {children}
    </>
  );
}
