import { notFound } from "next/navigation";
import { PublicPassportPage } from "@/components/passport/public-passport";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: /^DL-(?:[0-9]{4}|[A-F0-9]{8}-[A-F0-9]{3})$/.test(id) ? "Lot " + id + " | Verdaro" : "Lot passport | Verdaro" };
}

export default async function PassportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^DL-(?:[0-9]{4}|[A-F0-9]{8}-[A-F0-9]{3})$/.test(id)) notFound();
  return <PublicPassportPage id={id} />;
}
