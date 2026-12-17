"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Download, FileCheck2 } from "lucide-react";
import Link from "next/link";
import { escrowAddress } from "@/lib/arc";
import { reviewExpired, updateOrder, updateWorkspace, useWorkspace } from "@/lib/demo-workspace";
import {
  COOPERATIVE, DEMO_FEE_BPS, GRADES, downloadEvidence, makeId, passportHash, positiveInt, premium,
  premiumRate, settleAmounts, shiftDay, today, usdc, validDay, verificationChecks, type Grade, type Lot, type Order, type Plot,
} from "@/lib/passport";
import { Field, OrderStatusPill, Panel, PassportLink, StudioShell, WorkspaceNotice } from "./studio";

export function BuyerWorkspace() {
  const { orders, plots, lots } = useWorkspace();
  const [selected, setSelected] = useState("");
  const [exportId, setExportId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const order = orders.find(({ id }) => id === selected) ?? orders[0];
  const attached = lots.find(({ id }) => id === order?.lotId);
  const exportLot = lots.find(({ id }) => id === exportId) ?? attached ?? lots[0];

  function action(callback: () => string) {
    try { setMessage(callback()); setError(""); }
    catch (problem) { setError(problem instanceof Error ? problem.message : "Could not save this action."); setMessage(""); }
  }

  function createOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    action(() => {
      const kg = positiveInt(fields.get("kg"));
      const rate = premiumRate(fields.get("rate"));
      const from = fields.get("from");
      const to = fields.get("to");
      const grade = fields.get("grade") as Grade;
      if (!validDay(from) || !validDay(to) || from > to || to < today()) throw new Error("Choose a valid delivery window.");
      if (!GRADES.includes(grade)) throw new Error("Choose a grade.");
      const id = makeId("ORD");
      const newOrder: Order = { id, kg, grade, from, to, rate, status: "Funded" };
      updateWorkspace((state) => ({ ...state, orders: [newOrder, ...state.orders] }));
      setSelected(id);
      form.reset();
      return "Simulated escrow funded with " + usdc(premium(newOrder)) + ". The cooperative can now accept the order.";
    });
  }

  return (
    <StudioShell title="Buyer workspace" description="Set a premium, review the lot at delivery and export source evidence for due diligence."
      actions={escrowAddress && <Link href="/escrow" className="workspace-secondary">Open Arc escrow <ArrowUpRight size={16} aria-hidden="true" /></Link>}>
      {error && <WorkspaceNotice tone="error">{error}</WorkspaceNotice>}
      {message && <WorkspaceNotice tone="success">{message}</WorkspaceNotice>}

      <div className="grid items-start gap-5 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-5">
          <Panel title="Create a buy order">
            <form className="grid gap-4" onSubmit={createOrder}>
              <p className="rounded-lg bg-[#19271e] p-3 text-sm">{COOPERATIVE}</p>
              <div className="grid gap-3 min-[400px]:grid-cols-2">
                <Field label="Quantity (kg)"><input className="workspace-input" name="kg" type="number" min={1} max={1_000_000} required /></Field>
                <Field label="Premium (USDC/kg)"><input className="workspace-input" name="rate" type="number" min="0.000001" max="99999.999999" step="0.000001" placeholder="0.30" required /></Field>
                <Field label="Delivery opens"><input className="workspace-input" name="from" type="date" defaultValue={today()} required /></Field>
                <Field label="Delivery closes"><input className="workspace-input" name="to" type="date" defaultValue={shiftDay(today(), 14)} required /></Field>
              </div>
              <Field label="Coffee grade"><select className="workspace-input" name="grade">{GRADES.map((grade) => <option key={grade}>{grade}</option>)}</select></Field>
              <p className="text-xs leading-relaxed text-[#abbfac]">Deposit equals ordered kilograms × premium per kg. The demo platform fee is {DEMO_FEE_BPS / 100}% of the approved premium.</p>
              <button className="workspace-primary">Create and fund demo escrow</button>
            </form>
          </Panel>

          <Panel title="EUDR data export">
            <div className="grid gap-3">
              <Field label="Lot"><select className="workspace-input" value={exportLot?.id ?? ""} onChange={(event) => setExportId(event.target.value)}>
                {!exportLot && <option value="">Loading lots…</option>}
                {lots.map((lot) => <option key={lot.id} value={lot.id}>{lot.id} · {lot.grade}</option>)}
              </select></Field>
              <p className="text-sm leading-relaxed text-[#abbfac]">Includes exact source coordinates, harvest dates, custody references and evidence IDs. Share exports with authorized parties for due diligence.</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className="workspace-secondary" disabled={!exportLot} onClick={() => exportLot && action(() => { downloadEvidence(exportLot, plots, "csv"); return "CSV evidence package downloaded."; })}><Download size={16} aria-hidden="true" /> CSV</button>
                <button type="button" className="workspace-secondary" disabled={!exportLot} onClick={() => exportLot && action(() => { downloadEvidence(exportLot, plots, "json"); return "JSON evidence package downloaded."; })}><Download size={16} aria-hidden="true" /> JSON</button>
              </div>
            </div>
          </Panel>
        </div>

        <Panel title="Buy orders and premium escrow">
          <Field label="Order"><select className="workspace-input" value={order?.id ?? ""} onChange={(event) => { setSelected(event.target.value); setError(""); setMessage(""); }}>
            {!order && <option value="">Loading orders…</option>}
            {orders.map((item) => <option key={item.id} value={item.id}>{item.id} · {item.status} · {item.grade}</option>)}
          </select></Field>
          {order && <OrderReview key={order.id + order.status + (order.hash ?? "")} order={order} lot={attached} plots={plots} action={action} />}
        </Panel>
      </div>
    </StudioShell>
  );
}

function OrderReview({ order, lot, plots, action }: {
  order: Order; lot?: Lot; plots: Plot[]; action: (callback: () => string) => void;
}) {
  const [verified, setVerified] = useState<string[]>([]);
  const [kg, setKg] = useState(String(order.deliveredKg ?? ""));
  const checks = lot ? verificationChecks(lot, plots, order) : [];
  const matchingHash = lot && passportHash(lot, plots) === order.hash;
  const expired = reviewExpired(order);
  const validKg = !!order.deliveredKg && Number.isSafeInteger(Number(kg)) && Number(kg) > 0 && Number(kg) <= order.deliveredKg;
  const amounts = order.status === "Settled" ? settleAmounts(order, order.approvedKg ?? 0) : validKg ? settleAmounts(order, Number(kg)) : undefined;

  function settle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    action(() => {
      updateOrder(order.id, (current, state) => {
        const latestLot = state.lots.find(({ id }) => id === current.lotId);
        if (current.status !== "Delivered" || reviewExpired(current) || !validKg || !latestLot
          || Number(kg) > (current.deliveredKg ?? 0) || passportHash(latestLot, state.plots) !== current.hash
          || !verificationChecks(latestLot, state.plots, current).every(({ ready, text }) => ready && verified.includes(text))) {
          throw new Error("Complete verification and confirm an eligible weight before settlement.");
        }
        return { ...current, status: "Settled", approvedKg: Number(kg) };
      });
      return "Demo settlement complete. Any unearned premium was refunded.";
    });
  }

  const canRefund = order.status === "Funded" || order.status === "Delivered" || (order.status === "Accepted" && expired);
  return (
    <div className="mt-5 space-y-4">
      <div className="rounded-lg border border-[#314435] bg-[#19271e] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2"><strong className="font-mono text-sm">{order.id}</strong><OrderStatusPill status={order.status} demo /></div>
        <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="text-[#a6b9a7]">Order</dt><dd>{order.kg.toLocaleString()} kg · {order.grade}</dd></div>
          <div><dt className="text-[#a6b9a7]">Escrow deposit</dt><dd className="font-semibold">{usdc(premium(order))}</dd></div>
          <div><dt className="text-[#a6b9a7]">Delivery window</dt><dd>{order.from} → {order.to}</dd></div>
          <div><dt className="text-[#a6b9a7]">Delivered</dt><dd>{order.deliveredKg ? order.deliveredKg.toLocaleString() + " kg" : "Awaiting delivery"}</dd></div>
        </dl>
      </div>
      {lot && <PassportLink href={"/passport/" + lot.id}>Open passport {lot.id}</PassportLink>}
      {order.status === "Delivered" && lot && !expired && (
        <form onSubmit={settle} className="space-y-4">
          <fieldset className="space-y-2 rounded-lg border border-[#314435] p-4">
            <legend className="px-1 font-medium">Verification checklist</legend>
            <p className="flex items-center gap-2 text-sm"><FileCheck2 size={16} aria-hidden="true" /> {matchingHash ? "Passport matches the recorded delivery hash." : "Passport hash mismatch."}</p>
            {checks.map(({ text, ready }) => (
              <label key={text} className="flex items-start gap-2 text-sm text-[#e0ebde]">
                <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-[#badb86]" disabled={!ready || !matchingHash}
                  checked={verified.includes(text)} onChange={(event) => setVerified((previous) => event.target.checked ? [...previous, text] : previous.filter((item) => item !== text))} />
                <span>{text}{!ready && <small className="ml-1 text-[#f5b6af]">(missing)</small>}</span>
              </label>
            ))}
          </fieldset>
          <Field label="Accepted weight (kg)"><input className="workspace-input" type="number" min={1} max={order.deliveredKg} required value={kg} onChange={(event) => setKg(event.target.value)} /></Field>
          {amounts && <Breakdown amounts={amounts} />}
          <button className="workspace-primary" disabled={!validKg || !matchingHash || !checks.every(({ text, ready }) => ready && verified.includes(text))}>Verify and release demo premium</button>
        </form>
      )}
      {order.status === "Settled" && amounts && <Breakdown amounts={amounts} />}
      {order.status === "Refunded" && <p className="text-sm">Demo refund to buyer: <strong>{usdc(premium(order))}</strong></p>}
      {canRefund && <button type="button" className="workspace-secondary" onClick={() => action(() => {
        updateOrder(order.id, (current) => {
          const refundable = current.status === "Funded" || current.status === "Delivered" || (current.status === "Accepted" && reviewExpired(current));
          if (!refundable) throw new Error("This order cannot be refunded.");
          return { ...current, status: "Refunded" };
        });
        return "Full demo escrow refunded to the buyer.";
      })}>{expired ? "Refund expired order" : order.status === "Delivered" ? "Fail verification and refund" : "Cancel and refund demo escrow"}</button>}
    </div>
  );
}

function Breakdown({ amounts }: { amounts: ReturnType<typeof settleAmounts> }) {
  return (
    <dl className="grid gap-2 rounded-lg bg-[#19271e] p-3 text-sm sm:grid-cols-3">
      <div><dt className="text-[#abbfac]">Cooperative receives</dt><dd className="font-semibold">{usdc(amounts.cooperative)}</dd></div>
      <div><dt className="text-[#abbfac]">Platform fee</dt><dd className="font-semibold">{usdc(amounts.fee)}</dd></div>
      <div><dt className="text-[#abbfac]">Buyer refund</dt><dd className="font-semibold">{usdc(amounts.refund)}</dd></div>
    </dl>
  );
}
