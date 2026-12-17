import type { Metadata } from "next";
import { WorkspaceOverview } from "@/components/passport/overview";

export const metadata: Metadata = {
  title: "Workspace | Verdaro",
  description: "Manage coffee lots, review buyer orders, and open Arc Mainnet escrow.",
};

export default function LaunchPage() {
  return <WorkspaceOverview />;
}
