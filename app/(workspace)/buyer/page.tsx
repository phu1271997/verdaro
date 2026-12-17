import type { Metadata } from "next";
import { BuyerWorkspace } from "@/components/passport/buyer";

export const metadata: Metadata = { title: "Buyer workspace | Verdaro" };

export default function BuyerPage() {
  return <BuyerWorkspace />;
}
