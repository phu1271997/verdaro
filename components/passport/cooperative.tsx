"use client";

import { useState, type FormEvent } from "react";
import { MapPin, Package, Sprout } from "lucide-react";
import { reviewExpired, updateOrder, updateWorkspace, useWorkspace } from "@/lib/demo-workspace";
import {
  CROPS, CUSTODIANS, GRADES, makeId, parsePolygon, passportHash, positiveInt, premium, today, usdc, validDay,
  type Crop, type Custodian, type Grade, type Lot, type Order, type Plot,
} from "@/lib/passport";
import { DemoNotice, Field, Panel, PassportLink, StatusPill, StudioHeader } from "./studio";

const holderLabels: Record<Custodian, string> = { Farmer: "Nông hộ", Cooperative: "Hợp tác xã", Exporter: "Nhà xuất khẩu" };
const coopName = "Hợp tác xã cà phê Buôn Ma Thuột";

export function CooperativeWorkspace() {
  const workspace = useWorkspace();
  const [section, setSection] = useState<"plots" | "lots" | "orders">("lots");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [selectedLot, setSelectedLot] = useState("");
  const activeLot = workspace.lots.find(({ id }) => id === selectedLot) ?? workspace.lots[0];

  function action(operation: () => string) {
    try { setMessage(operation()); setError(""); }
    catch (problem) { setError(problem instanceof Error ? problem.message : "Không lưu được thay đổi."); setMessage(""); }
  }

  const groups = [
    { id: "plots", label: "Thửa trồng", count: workspace.plots.length, icon: Sprout },
    { id: "lots", label: "Lô cà phê", count: workspace.lots.length, icon: Package },
    { id: "orders", label: "Đơn mua", count: workspace.orders.length, icon: MapPin },
  ] as const;

  return (
    <div lang="vi">
      <StudioHeader current="/cooperative" vi />
      <main className="container-content space-y-6 pb-20 pt-9 sm:pt-12">
        <div>
          <h1 className="text-balance font-display text-display-md text-field-dark">{coopName}</h1>
          <p className="mt-2 text-sm text-ink/75 sm:text-base">Đắk Lắk, Việt Nam · Quản lý nguồn gốc và bàn giao lô xuất khẩu</p>
        </div>
        <DemoNotice vi />
        <nav aria-label="Hồ sơ hợp tác xã" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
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
            <Panel title="Đăng ký thửa trồng">
              <PlotForm onSave={(plot, form) => action(() => {
                updateWorkspace((state) => ({ ...state, plots: [...state.plots, plot] }));
                form.reset();
                return "Đã lưu thửa " + plot.id + ".";
              })} onError={(value) => { setError(value); setMessage(""); }} />
            </Panel>
            <Panel title="Danh sách thửa">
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
            <Panel title="Tạo lô cà phê">
              <LotForm plots={workspace.plots} onSave={(lot, form) => action(() => {
                updateWorkspace((state) => ({ ...state, lots: [...state.lots, lot] }));
                setSelectedLot(lot.id);
                form.reset();
                return "Đã tạo hộ chiếu " + lot.id + ".";
              })} onError={(value) => { setError(value); setMessage(""); }} />
            </Panel>
            <Panel title="Hộ chiếu và bàn giao">
              <div className="space-y-4">
                <Field label="Chọn lô">
                  <select className="studio-input" value={activeLot?.id ?? ""} onChange={(event) => setSelectedLot(event.target.value)}>
                    {!activeLot && <option value="">Đang tải dữ liệu…</option>}
                    {workspace.lots.map((lot) => <option key={lot.id} value={lot.id}>{lot.id} · {lot.grade} · {lot.kg.toLocaleString("vi-VN")} kg</option>)}
                  </select>
                </Field>
                {activeLot && <LotCustody key={activeLot.id} lot={activeLot} action={action} />}
              </div>
            </Panel>
          </div>
        )}

        {section === "orders" && (
          <Panel title="Đơn đặt mua và giao hàng">
            <div className="grid gap-4 lg:grid-cols-2">
              {workspace.orders.map((order) => (
                <CooperativeOrder key={order.id} order={order} lots={workspace.lots} action={action} />
              ))}
            </div>
          </Panel>
        )}
      </main>
    </div>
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
        throw new Error("Kiểm tra tọa độ và diện tích thửa.");
      }
      const polygon = parsePolygon(String(data.get("polygon") ?? ""));
      onSave({
        id: makeId("P-DL"), crop: data.get("crop") as Crop, areaHa, lat: Number((+lat).toFixed(6)),
        lng: Number((+lng).toFixed(6)), polygon, legalityRef: String(data.get("legal") ?? "").trim(),
        landUseRef: String(data.get("land") ?? "").trim(),
      }, form);
      setLat("");
      setLng("");
    } catch (problem) { onError(problem instanceof SyntaxError ? "Tọa độ đa giác phải là JSON hợp lệ." : problem instanceof Error ? problem.message : "Không lưu được thửa."); }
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
          <span className="pointer-events-none absolute bottom-2 left-2 rounded bg-[#faf8f1]/90 px-2 py-1 text-xs text-field-dark">Lưới tọa độ Đắk Lắk</span>
          {validPin && <MapPin className="pointer-events-none absolute -translate-x-1/2 -translate-y-full fill-[#f4db9d] text-field-dark" size={25}
            style={{ left: ((+lng - bounds.left) / (bounds.right - bounds.left)) * 100 + "%", top: ((bounds.top - +lat) / (bounds.top - bounds.bottom)) * 100 + "%" }} />}
        </div>
        <p className="mt-2 text-xs text-ink/70">Chọn một điểm trên lưới minh họa hoặc nhập tọa độ đo thực tế bên dưới.</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Vĩ độ"><input className="studio-input" required step="0.000001" type="number" min={-90} max={90} value={lat} onChange={(event) => setLat(event.target.value)} /></Field>
        <Field label="Kinh độ"><input className="studio-input" required step="0.000001" type="number" min={-180} max={180} value={lng} onChange={(event) => setLng(event.target.value)} /></Field>
        <Field label="Giống cà phê"><select name="crop" className="studio-input">{CROPS.map((crop) => <option key={crop}>{crop}</option>)}</select></Field>
        <Field label="Diện tích (ha)"><input name="area" className="studio-input" required min="0.01" step="0.01" type="number" /></Field>
      </div>
      <Field label="Mã hồ sơ pháp lý"><input name="legal" className="studio-input" maxLength={64} placeholder="VD: LEG-DL-001" /></Field>
      <Field label="Mã bằng chứng sử dụng đất"><input name="land" className="studio-input" maxLength={64} placeholder="VD: LAND-DL-001" /></Field>
      <Field label="Đa giác [kinh độ, vĩ độ]"><textarea name="polygon" className="studio-input" maxLength={5000} rows={2} placeholder="Tọa độ khép kín, dùng cho thửa trên 4 ha" /></Field>
      <button className="studio-button">Lưu thửa</button>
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
        throw new Error("Chọn ngày thu hoạch hợp lệ, theo đúng thứ tự.");
      }
      if (!plotIds.length) throw new Error("Chọn ít nhất một thửa nguồn.");
      const id = makeId("DL");
      onSave({
        id, kg, grade, moisture: Number(data.get("moisture")), harvestStart, harvestEnd, plotIds,
        custody: [{ holder: "Farmer", date: harvestEnd, ref: id + "-HARVEST" }],
        salt: crypto.randomUUID(), sample: false,
      }, form);
    } catch (problem) { onError(problem instanceof Error ? problem.message : "Không tạo được lô."); }
  }

  return (
    <form className="grid gap-4" onSubmit={submit}>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Khối lượng (kg)"><input className="studio-input" name="kg" type="number" required min={1} max={1_000_000} step={1} /></Field>
        <Field label="Độ ẩm (%)"><input className="studio-input" name="moisture" type="number" required min={0} max={100} step={0.1} /></Field>
        <Field label="Bắt đầu thu hoạch"><input className="studio-input" name="start" type="date" required max={today()} /></Field>
        <Field label="Kết thúc thu hoạch"><input className="studio-input" name="end" type="date" required max={today()} /></Field>
      </div>
      <Field label="Phân hạng"><select className="studio-input" name="grade" value={grade} onChange={(event) => setGrade(event.target.value as Grade)}>{GRADES.map((item) => <option key={item}>{item}</option>)}</select></Field>
      <fieldset key={grade} className="rounded-lg border border-field/15 p-3">
        <legend className="px-1 text-sm font-medium">Thửa nguồn</legend>
        <div className="grid max-h-40 gap-2 overflow-auto sm:grid-cols-2">
          {plots.filter(({ crop }) => grade.startsWith(crop)).map(({ id, crop }) => (
            <label key={id} className="flex min-h-8 items-center gap-2 text-sm"><input type="checkbox" name="plots" value={id} className="size-4 shrink-0 accent-field" />{id} · {crop}</label>
          ))}
        </div>
      </fieldset>
      <button className="studio-button">Tạo hộ chiếu lô</button>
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
        if (!current || !next || next !== recipient) throw new Error("Lô đã được cập nhật. Kiểm tra lại hồ sơ.");
        if (!validDay(date) || date < current.custody[current.custody.length - 1].date || date > today() || !ref
          || current.custody.some((item) => item.ref === ref)) throw new Error("Kiểm tra ngày và mã bàn giao.");
        return { ...state, lots: state.lots.map((item) => item.id !== current.id ? item : {
          ...current, custody: [...current.custody, { holder: next, date, ref }],
        }) };
      });
      form.reset();
      return "Đã ghi nhận bàn giao tới " + holderLabels[recipient].toLowerCase() + ".";
    });
  }

  return (
    <>
      <div className="flex flex-wrap gap-2"><StatusPill>{lot.plotIds.length} thửa nguồn</StatusPill><StatusPill>Độ ẩm {lot.moisture}%</StatusPill></div>
      <ol className="divide-y divide-field/15 rounded-lg bg-field/5 px-4 text-sm">
        {lot.custody.map(({ holder, date, ref }) => <li key={holder} className="py-3"><strong>{holderLabels[holder]}</strong><p className="mt-0.5 break-words text-xs text-ink/70">{date} · {ref}</p></li>)}
      </ol>
      {recipient && <form className="grid gap-3 rounded-lg border border-field/15 p-4" onSubmit={transfer}>
        <Field label={"Ngày bàn giao tới " + holderLabels[recipient].toLowerCase()}><input className="studio-input" name="date" required type="date" min={lot.custody[lot.custody.length - 1].date} max={today()} /></Field>
        <Field label="Mã biên bản bàn giao"><input className="studio-input" name="ref" required maxLength={60} placeholder="VD: DL-247-KHO" /></Field>
        <button className="studio-button">Ghi nhận bàn giao</button>
      </form>}
      <PassportLink href={"/passport/" + lot.id}>Mở hộ chiếu và mã QR</PassportLink>
    </>
  );
}

const orderLabels: Record<Order["status"], string> = { Funded: "Đã ký quỹ (demo)", Accepted: "Đã nhận đơn", Delivered: "Đã khai giao", Settled: "Đã tất toán (demo)", Refunded: "Đã hoàn (demo)" };

function CooperativeOrder({ order, lots, action }: { order: Order; lots: Lot[]; action: (callback: () => string) => void }) {
  const expired = reviewExpired(order);
  function deliver(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    action(() => {
      updateOrder(order.id, (current, state) => {
        const lot = state.lots.find(({ id }) => id === data.get("lot"));
        const kg = positiveInt(data.get("kg"));
        if (current.status !== "Accepted" || today() < current.from || today() > current.to) throw new Error("Hôm nay nằm ngoài kỳ giao hàng hoặc đơn đã được cập nhật.");
        if (!lot || lot.grade !== current.grade || lot.custody.length !== 3
          || kg > lot.kg || kg > current.kg || state.orders.some(({ lotId }) => lotId === lot.id)) {
          throw new Error("Chọn lô đã bàn giao tới nhà xuất khẩu, đúng hạng và đủ khối lượng.");
        }
        return { ...current, status: "Delivered", lotId: lot.id, deliveredKg: kg, hash: passportHash(lot, state.plots) };
      });
      return "Đã khai giao hàng. Bên mua có thể kiểm tra hồ sơ.";
    });
  }

  return (
    <article className="space-y-3 rounded-lg border border-field/15 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-mono text-sm font-semibold">{order.id}</h3><StatusPill>{orderLabels[order.status]}</StatusPill></div>
      <p className="text-sm">{order.kg.toLocaleString("vi-VN")} kg · {order.grade} · {usdc(premium(order))}</p>
      <p className="text-xs text-ink/70">Kỳ giao {order.from} → {order.to}</p>
      {order.status === "Funded" && !expired && <button type="button" className="studio-button" onClick={() => action(() => {
        updateOrder(order.id, (current) => {
          if (current.status !== "Funded" || reviewExpired(current)) throw new Error("Đơn không còn chờ nhận.");
          return { ...current, status: "Accepted" };
        });
        return "Đã nhận đơn " + order.id + ".";
      })}>Nhận đơn demo</button>}
      {order.status === "Accepted" && !expired && (
        <form onSubmit={deliver} className="grid gap-3">
          <Field label="Lô giao"><select className="studio-input" name="lot" defaultValue="" required>
            <option value="" disabled>Chọn lô đã chuyển cho nhà xuất khẩu</option>
            {lots.filter((lot) => lot.grade === order.grade && lot.custody.length === 3).map(({ id }) => <option key={id}>{id}</option>)}
          </select></Field>
          <Field label="Khối lượng giao (kg)"><input className="studio-input" type="number" name="kg" min={1} max={order.kg} required /></Field>
          <button className="studio-button">Xác nhận khai giao demo</button>
        </form>
      )}
      {order.lotId && <PassportLink href={"/passport/" + order.lotId}>Hộ chiếu {order.lotId}</PassportLink>}
    </article>
  );
}
