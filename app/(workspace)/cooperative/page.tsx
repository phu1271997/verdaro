import type { Metadata } from "next";
import { CooperativeWorkspace } from "@/components/passport/cooperative";

export const metadata: Metadata = { title: "Cooperative workspace | Verdaro" };

export default function CooperativePage() {
  return <CooperativeWorkspace />;
}
