"use client";

import { useState, type FormEvent } from "react";
import { MapPin, Package, Sprout } from "lucide-react";
import { reviewExpired, updateOrder, updateWorkspace, useWorkspace } from "@/lib/demo-workspace";
import {
  COOPERATIVE, CROPS, CUSTODIANS, GRADES, makeId, parsePolygon, passportHash, positiveInt, premium, today, usdc, validDay,
  type Crop, type Grade, type Lot, type Order, type Plot,
} from "@/lib/passport";
import { Field, Panel, PassportLink, StatusPill, StudioShell } from "./studio";

export function CooperativeWorkspace() {
  const workspace = useWorkspace();
  const [section, setSection] = useState<"plots" | "lots" | "orders">("lots");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [selectedLot, setSelectedLot] = useState("");
  const activeLot = workspace.lots.find(({ id }) => id === selectedLot) ?? workspace.lots[0];

  function action(operation: () => string) {
    try { setMessage(operation()); setError(""); }
    catch (problem) { setError(problem instanceof Error ? problem.message : "Could not save the change."); setMessage(""); }
  }

  const groups = [
    { id: "plots", label: "Source plots", count: workspace.plots.length, icon: Sprout },
    { id: "lots", label: "Coffee lots", count: workspace.lots.length, icon: Package },
    { id: "orders", label: "Buy orders", count: workspace.orders.length, icon: MapPin },
  ] as const;

  return (
    <StudioShell current="/cooperative" title="Cooperative workspace"
      description={COOPERATIVE + " · Manage source plots, passports, and export handovers."}>
        <nav aria-label="Cooperative records" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {groups.map(({ id, label, count, icon: Icon }) => (
            <button key={id} type="button" aria-pressed={section === id} onClick={() => { setSection(id); setMessage(""); setError(""); }}
              className="flex min-h-12 items-center justify-between gap-3 rounded-lg border border-field/15 bg-[#faf8f1] px-4 py-3 text-left text-sm font-medium text-field-dark aria-pressed:border-field aria-pressed:bg-field aria-pressed:text-white">
              <span className="flex items-center gap-2"><Icon size={17} aria-hidden="true" />{label}</span>
              <span className="font-mono">{count}</span>
            </button>
          ))}
        </nav>
        {error && <p className="rounded-lg border border-cherry/30 bg-[#f8e9e1] p-3 text-sm text-cherry" role="alert">{error}</p>}
        {message && <p className="rounded-lg bg-field/10 p-3 text-sm text-field-dark" role="status">{message}</p>}

        {section === "plots" && (
          <div className="grid items-start gap-5 lg:grid-cols-2">
            <Panel title="Register a source plot">
              <PlotForm onSave={(plot, form) => action(() => {
                updateWorkspace((state) => ({ ...state, plots: [...state.plots, plot] }));
                form.reset();
                return "Saved plot " + plot.id + ".";
              })} onError={(value) => { setError(value); setMessage(""); }} />
            </Panel>
            <Panel title="Registered plots">
              <ul className="max-h-[38rem] divide-y divide-field/15 overflow-auto">
                {workspace.plots.map((plot) => (
                  <li key={plot.id} className="grid grid-cols-[1fr_auto] gap-2 py-3 text-sm">
                    <div><p className="font-medium">{plot.id} · {plot.crop}</p><p className="mt-1 font-mono text-xs text-ink/70">{plot.lat.toFixed(6)}, {plot.lng.toFixed(6)}</p></div>
                    <span className="text-field">{plot.areaHa} ha</span>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        )}

        {section === "lots" && (
          <div className="grid items-start gap-5 lg:grid-cols-[0.95fr_1.05fr]">
            <Panel title="Create a coffee lot">
              <LotForm plots={workspace.plots} onSave={(lot, form) => action(() => {
                updateWorkspace((state) => ({ ...state, lots: [...state.lots, lot] }));
                setSelectedLot(lot.id);
                form.reset();
                return "Created passport " + lot.id + ".";
              })} onError={(value) => { setError(value); setMessage(""); }} />
            </Panel>
            <Panel title="Passport and custody">
              <div className="space-y-4">
                <Field label="Select a lot">
                  <select className="studio-input" value={activeLot?.id ?? ""} onChange={(event) => setSelectedLot(event.target.value)}>
                    {!activeLot && <option value="">Loading lots…</option>}
                    {workspace.lots.map((lot) => <option key={lot.id} value={lot.id}>{lot.id} · {lot.grade} · {lot.kg.toLocaleString("en-US")} kg</option>)}
                  </select>
                </Field>
                {activeLot && <LotCustody key={activeLot.id} lot={activeLot} action={action} />}
              </div>
            </Panel>
          </div>
        )}

        {section === "orders" && (
          <Panel title="Buy orders and deliveries">
            <div className="grid gap-4 lg:grid-cols-2">
              {workspace.orders.map((order) => (
                <CooperativeOrder key={order.id} order={order} lots={workspace.lots} action={action} />
              ))}
            </div>
          </Panel>
        )}
    </StudioShell>
  );
}

function PlotForm({ onSave, onError }: { onSave: (plot: Plot, form: HTMLFormElement) => void; onError: (error: string) => void }) {
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const bounds = { left: 108.02, right: 108.15, bottom: 12.57, top: 12.71 };
  const validPin = lat !== "" && lng !== "" && Number(lat) >= bounds.bottom && Number(lat) <= bounds.top && Number(lng) >= bounds.left && Number(lng) <= bounds.right;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const form = event.currentTarget;
      const data = new FormData(form);
      const areaHa = Number(data.get("area"));
      if (lat === "" || lng === "" || !Number.isFinite(+lat) || !Number.isFinite(+lng) || Math.abs(+lat) > 90 || Math.abs(+lng) > 180 || areaHa <= 0) {
        throw new Error("Enter valid coordinates and a positive plot area.");
      }
      const polygon = parsePolygon(String(data.get("polygon") ?? ""));
      onSave({
        id: makeId("P-DL"), crop: data.get("crop") as Crop, areaHa, lat: Number((+lat).toFixed(6)),
        lng: Number((+lng).toFixed(6)), polygon, legalityRef: String(data.get("legal") ?? "").trim(),
        landUseRef: String(data.get("land") ?? "").trim(),
      }, form);
      setLat("");
      setLng("");
    } catch (problem) { onError(problem instanceof SyntaxError ? "Enter polygon coordinates as valid JSON." : problem instanceof Error ? problem.message : "Could not save the plot."); }
  }

  return (
    <form className="grid gap-4" onSubmit={submit}>
      <div>
        <div className="relative h-36 cursor-crosshair overflow-hidden rounded-lg border border-field/20 bg-[#e0e5d7] [background-image:linear-gradient(to_right,#52735530_1px,transparent_1px),linear-gradient(to_bottom,#52735530_1px,transparent_1px)] [background-size:24px_24px]"
          onClick={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            setLng((bounds.left + (bounds.right - bounds.left) * (event.clientX - rect.left) / rect.width).toFixed(6));
            setLat((bounds.top - (bounds.top - bounds.bottom) * (event.clientY - rect.top) / rect.height).toFixed(6));
          }} aria-hidden="true">
          <span className="pointer-events-none absolute bottom-2 left-2 rounded bg-[#faf8f1]/90 px-2 py-1 text-xs text-field-dark">Đắk Lắk coordinate grid</span>
          {validPin && <MapPin className="pointer-events-none absolute -translate-x-1/2 -translate-y-full fill-[#f4db9d] text-field-dark" size={25}
            style={{ left: ((+lng - bounds.left) / (bounds.right - bounds.left)) * 100 + "%", top: ((bounds.top - +lat) / (bounds.top - bounds.bottom)) * 100 + "%" }} />}
        </div>
        <p className="mt-2 text-xs text-ink/70">Pick a point on the illustrative grid or enter measured coordinates below.</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Latitude"><input className="studio-input" required step="0.000001" type="number" min={-90} max={90} value={lat} onChange={(event) => setLat(event.target.value)} /></Field>
        <Field label="Longitude"><input className="studio-input" required step="0.000001" type="number" min={-180} max={180} value={lng} onChange={(event) => setLng(event.target.value)} /></Field>
        <Field label="Coffee variety"><select name="crop" className="studio-input">{CROPS.map((crop) => <option key={crop}>{crop}</option>)}</select></Field>
        <Field label="Plot area (ha)"><input name="area" className="studio-input" required min="0.01" step="0.01" type="number" /></Field>
      </div>
      <Field label="Legality document reference"><input name="legal" className="studio-input" maxLength={64} placeholder="e.g. LEG-DL-001" /></Field>
      <Field label="Land-use evidence reference"><input name="land" className="studio-input" maxLength={64} placeholder="e.g. LAND-DL-001" /></Field>
      <Field label="Polygon [longitude, latitude]"><textarea name="polygon" className="studio-input" maxLength={5000} rows={2} placeholder="Closed ring of coordinates for plots over 4 ha" /></Field>
      <button className="studio-button">Save plot</button>
    </form>
  );
}

function LotForm({ plots, onSave, onError }: {
  plots: Plot[]; onSave: (lot: Lot, form: HTMLFormElement) => void; onError: (error: string) => void;
}) {
  const [grade, setGrade] = useState<Grade>(GRADES[0]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const form = event.currentTarget;
      const data = new FormData(form);
      const kg = positiveInt(data.get("kg"));
      const harvestStart = String(data.get("start"));
      const harvestEnd = String(data.get("end"));
      const plotIds = data.getAll("plots").map(String);
      if (!validDay(harvestStart) || !validDay(harvestEnd) || harvestStart > harvestEnd || harvestEnd > today()) {
        throw new Error("Choose valid harvest dates in chronological order.");
      }
      if (!plotIds.length) throw new Error("Choose at least one source plot.");
      const id = makeId("DL");
      onSave({
        id, kg, grade, moisture: Number(data.get("moisture")), harvestStart, harvestEnd, plotIds,
        custody: [{ holder: "Farmer", date: harvestEnd, ref: id + "-HARVEST" }],
        salt: crypto.randomUUID(), sample: false,
      }, form);
    } catch (problem) { onError(problem instanceof Error ? problem.message : "Could not create the lot."); }
  }

  return (
    <form className="grid gap-4" onSubmit={submit}>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Net weight (kg)"><input className="studio-input" name="kg" type="number" required min={1} max={1_000_000} step={1} /></Field>
        <Field label="Moisture (%)"><input className="studio-input" name="moisture" type="number" required min={0} max={100} step={0.1} /></Field>
        <Field label="Harvest starts"><input className="studio-input" name="start" type="date" required max={today()} /></Field>
        <Field label="Harvest ends"><input className="studio-input" name="end" type="date" required max={today()} /></Field>
      </div>
      <Field label="Coffee grade"><select className="studio-input" name="grade" value={grade} onChange={(event) => setGrade(event.target.value as Grade)}>{GRADES.map((item) => <option key={item}>{item}</option>)}</select></Field>
      <fieldset key={grade} className="rounded-lg border border-field/15 p-3">
        <legend className="px-1 text-sm font-medium">Source plots</legend>
        <div className="grid max-h-40 gap-2 overflow-auto sm:grid-cols-2">
          {plots.filter(({ crop }) => grade.startsWith(crop)).map(({ id, crop }) => (
            <label key={id} className="flex min-h-8 items-center gap-2 text-sm"><input type="checkbox" name="plots" value={id} className="size-4 shrink-0 accent-field" />{id} · {crop}</label>
          ))}
        </div>
      </fieldset>
      <button className="studio-button">Create lot passport</button>
    </form>
  );
}

function LotCustody({ lot, action }: { lot: Lot; action: (callback: () => string) => void }) {
  const recipient = CUSTODIANS[lot.custody.length];
  function transfer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const date = String(data.get("date"));
    const ref = String(data.get("ref")).trim();
    action(() => {
      updateWorkspace((state) => {
        const current = state.lots.find((item) => item.id === lot.id);
        const next = current && CUSTODIANS[current.custody.length];
        if (!current || !next || next !== recipient) throw new Error("This lot was updated. Review the current record.");
        if (!validDay(date) || date < current.custody[current.custody.length - 1].date || date > today() || !ref
          || current.custody.some((item) => item.ref === ref)) throw new Error("Check the handover date and reference.");
        return { ...state, lots: state.lots.map((item) => item.id !== current.id ? item : {
          ...current, custody: [...current.custody, { holder: next, date, ref }],
        }) };
      });
      form.reset();
      return "Recorded handover to the " + recipient.toLowerCase() + ".";
    });
  }

  return (
    <>
      <div className="flex flex-wrap gap-2"><StatusPill>{lot.plotIds.length} source plots</StatusPill><StatusPill>{lot.moisture}% moisture</StatusPill></div>
      <ol className="divide-y divide-field/15 rounded-lg bg-field/5 px-4 text-sm">
        {lot.custody.map(({ holder, date, ref }) => <li key={holder} className="py-3"><strong>{holder}</strong><p className="mt-0.5 break-words text-xs text-ink/70">{date} · {ref}</p></li>)}
      </ol>
      {recipient && <form className="grid gap-3 rounded-lg border border-field/15 p-4" onSubmit={transfer}>
        <Field label={"Handover date to " + recipient.toLowerCase()}><input className="studio-input" name="date" required type="date" min={lot.custody[lot.custody.length - 1].date} max={today()} /></Field>
        <Field label="Handover document reference"><input className="studio-input" name="ref" required maxLength={60} placeholder="e.g. DL-247-KHO" /></Field>
        <button className="studio-button">Record handover</button>
      </form>}
      <PassportLink href={"/passport/" + lot.id}>Open passport and QR code</PassportLink>
    </>
  );
}

const orderLabels: Record<Order["status"], string> = { Funded: "Funded", Accepted: "Accepted", Delivered: "Delivered", Settled: "Settled", Refunded: "Refunded" };

function CooperativeOrder({ order, lots, action }: { order: Order; lots: Lot[]; action: (callback: () => string) => void }) {
  const expired = reviewExpired(order);
  function deliver(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    action(() => {
      updateOrder(order.id, (current, state) => {
        const lot = state.lots.find(({ id }) => id === data.get("lot"));
        const kg = positiveInt(data.get("kg"));
        if (current.status !== "Accepted" || today() < current.from || today() > current.to) throw new Error("The delivery window is closed or this order has already changed.");
        if (!lot || lot.grade !== current.grade || lot.custody.length !== 3
          || kg > lot.kg || kg > current.kg || state.orders.some(({ lotId }) => lotId === lot.id)) {
          throw new Error("Choose an unused lot handed to the exporter with the correct grade and enough weight.");
        }
        return { ...current, status: "Delivered", lotId: lot.id, deliveredKg: kg, hash: passportHash(lot, state.plots) };
      });
      return "Delivery recorded. The buyer can now review the lot.";
    });
  }

  return (
    <article className="space-y-3 rounded-lg border border-field/15 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-mono text-sm font-semibold">{order.id}</h3><StatusPill>{orderLabels[order.status]}</StatusPill></div>
      <p className="text-sm">{order.kg.toLocaleString("en-US")} kg · {order.grade} · {usdc(premium(order))}</p>
      <p className="text-xs text-ink/70">Delivery window {order.from} → {order.to}</p>
      {order.status === "Funded" && !expired && <button type="button" className="studio-button" onClick={() => action(() => {
        updateOrder(order.id, (current) => {
          if (current.status !== "Funded" || reviewExpired(current)) throw new Error("This order is no longer open for acceptance.");
          return { ...current, status: "Accepted" };
        });
        return "Accepted order " + order.id + ".";
      })}>Accept demo order</button>}
      {order.status === "Accepted" && !expired && (
        <form onSubmit={deliver} className="grid gap-3">
          <Field label="Delivery lot"><select className="studio-input" name="lot" defaultValue="" required>
            <option value="" disabled>Select a lot handed to the exporter</option>
            {lots.filter((lot) => lot.grade === order.grade && lot.custody.length === 3).map(({ id }) => <option key={id}>{id}</option>)}
          </select></Field>
          <Field label="Delivered weight (kg)"><input className="studio-input" type="number" name="kg" min={1} max={order.kg} required /></Field>
          <button className="studio-button">Record demo delivery</button>
        </form>
      )}
      {order.lotId && <PassportLink href={"/passport/" + order.lotId}>Passport {order.lotId}</PassportLink>}
    </article>
  );
}
