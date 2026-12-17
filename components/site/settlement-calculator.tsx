"use client";

import { useState } from "react";
import { Calculator, RotateCcw } from "lucide-react";
import { DEMO_FEE_BPS, positiveInt, premium, premiumRate, settleAmounts, usdc } from "@/lib/passport";

const defaults = { ordered: "100", approved: "80", rate: "0.20" };

function estimate({ ordered, approved, rate }: typeof defaults) {
  const kg = positiveInt(ordered);
  const accepted = positiveInt(approved, kg);
  const terms = { kg, rate: premiumRate(rate) };
  return { deposit: premium(terms), ...settleAmounts(terms, accepted) };
}

export function SettlementCalculator() {
  const [values, setValues] = useState(defaults);
  let result: ReturnType<typeof estimate> | undefined;
  try { result = estimate(values); } catch { /* Incomplete inputs are expected while editing. */ }

  const shares = result ? [
    { label: "Cooperative payout", amount: result.cooperative, color: "bg-[#6b8955]" },
    { label: "Buyer refund", amount: result.refund, color: "bg-[#c0d49c]" },
    { label: "Platform fee", amount: result.fee, color: "bg-[#b68051]" },
  ] : [];

  return (
    <div className="min-w-0 rounded-2xl border border-[#dfe9d2] bg-[#f9faf2] p-5 text-[#172d22] shadow-[0_18px_50px_#0a191c30] sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 font-semibold"><Calculator size={18} aria-hidden="true" /> Premium calculator</h3>
        <button type="button" onClick={() => setValues(defaults)} className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-[#446232] hover:bg-field/10"><RotateCcw size={14} aria-hidden="true" /> Reset example</button>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <label className="grid min-w-0 gap-1.5 text-xs font-medium">
          Ordered weight (kg)
          <input type="number" min="1" max="1000000" step="1" value={values.ordered} onChange={(event) => setValues({ ...values, ordered: event.target.value })} className="studio-input font-mono" />
        </label>
        <label className="grid min-w-0 gap-1.5 text-xs font-medium">
          Accepted weight (kg)
          <input type="number" min="1" max={values.ordered} step="1" value={values.approved} onChange={(event) => setValues({ ...values, approved: event.target.value })} className="studio-input font-mono" />
        </label>
        <label className="grid min-w-0 gap-1.5 text-xs font-medium">
          Premium (USDC/kg)
          <input type="number" min="0.000001" max="99999.999999" step="0.000001" value={values.rate} onChange={(event) => setValues({ ...values, rate: event.target.value })} className="studio-input font-mono" />
        </label>
      </div>

      <div className="mt-5 border-t border-field/15 pt-4" aria-live="polite">
        {result ? (
          <>
            <dl className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-sm">
              <dt>Initial deposit</dt><dd className="font-mono font-semibold">{usdc(result.deposit)}</dd>
            </dl>
            <div className="my-4 flex h-3 overflow-hidden rounded-full bg-[#e8eddf]" aria-hidden="true">
              {shares.map(({ label, amount, color }) => (
                <div key={label} className={color} style={{ width: `${Number(amount * 10_000n / result.deposit) / 100}%` }} />
              ))}
            </div>
            <dl className="space-y-2 text-sm">
              {shares.map(({ label, amount, color }) => (
                <div key={label} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                  <dt className="flex items-center gap-2"><span className={`size-2.5 rounded-full ${color}`} aria-hidden="true" />{label}</dt>
                  <dd className="font-mono font-medium">{usdc(amount)}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : <p className="text-sm leading-relaxed text-[#784231]">Enter whole kilograms, an accepted weight between 1 kg and the ordered weight, and a positive premium with up to six decimal places.</p>}
      </div>
      <p className="mt-4 text-xs leading-relaxed text-[#526357]">Uses the {DEMO_FEE_BPS / 100}% fee on accepted weight. Network gas is separate. The calculator uses simulated amounts.</p>
    </div>
  );
}
