import type { Metadata } from "next";
import { CooperativeWorkspace } from "@/components/passport/cooperative";

export const metadata: Metadata = { title: "Hợp tác xã | Verdaro" };

export default function CooperativePage() {
  return <CooperativeWorkspace />;
}
