"use client";

import { useRef, useState, type FormEvent } from "react";
import {
  createWalletClient, custom, encodeFunctionData, isAddress, isAddressEqual, parseEventLogs, zeroAddress, zeroHash,
  type Abi, type Address, type EIP1193Provider, type Hash,
} from "viem";
import { ARC_EXPLORER, ARC_USDC, arcClient, arcMainnet, escrowAbi, loadArcOrder, tokenAbi } from "@/lib/arc";
import { GRADES, PREMIUM_STATUS, positiveInt, premiumRate, today, usdc, validDay } from "@/lib/passport";
import { Field, OrderStatusPill, Panel, StatusPill, WorkspaceNotice } from "./studio";

type ArcOrder = Awaited<ReturnType<typeof loadArcOrder>>;
type EscrowCall =
  | { functionName: "createOrder"; args: readonly [Address, bigint, number, bigint, bigint, bigint] }
  | { functionName: "acceptOrder" | "refundOrder"; args: readonly [bigint] }
  | { functionName: "recordDelivery"; args: readonly [bigint, bigint, Hash] }
  | { functionName: "confirmDelivery"; args: readonly [bigint, bigint] };

function walletClient() {
  const ethereum = (window as Window & { ethereum?: EIP1193Provider }).ethereum;
  if (!ethereum) throw new Error("Open Verdaro in a browser with a compatible Ethereum wallet.");
  return createWalletClient({ chain: arcMainnet, transport: custom(ethereum) });
}

export function ArcEscrow({ address }: { address: Address }) {
  const [wallet, setWallet] = useState<Address>();
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [hash, setHash] = useState<Hash>();
  const [orderNumber, setOrderNumber] = useState("");
  const [selected, setSelected] = useState<{ id: bigint; order: ArcOrder }>();
  const [fee, setFee] = useState<number>();
  const [reviewed, setReviewed] = useState(false);

  async function run(operation: () => Promise<void>) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setNotice("");
    setError("");
    try { await operation(); }
    catch (problem) { setError(problem instanceof Error ? ("shortMessage" in problem && typeof problem.shortMessage === "string" ? problem.shortMessage : problem.message) : "The Arc request failed."); }
    finally { busyRef.current = false; setBusy(false); }
  }

  async function checkContract() {
    const connectedChain = await arcClient.getChainId();
    if (connectedChain !== arcMainnet.id) throw new Error("Arc RPC returned an unexpected chain.");
    const contract = { address, abi: escrowAbi } as const;
    const [token, feeBps] = await Promise.all([
      arcClient.readContract({ ...contract, functionName: "usdc" }),
      arcClient.readContract({ ...contract, functionName: "feeBps" }),
    ]);
    if (!isAddressEqual(token, ARC_USDC) || feeBps > 500) throw new Error("Unexpected escrow token or fee.");
    setFee(feeBps / 100);
  }

  async function connect() {
    const client = walletClient();
    const [account] = await client.requestAddresses();
    if (!account) throw new Error("Choose a wallet account.");
    if (await client.getChainId() !== arcMainnet.id) {
      try { await client.switchChain({ id: arcMainnet.id }); }
      catch (problem) {
        const cause = problem as { code?: number; cause?: { code?: number } };
        if (cause.code !== 4902 && cause.cause?.code !== 4902) throw problem;
        await client.addChain({ chain: arcMainnet });
        await client.switchChain({ id: arcMainnet.id });
      }
    }
    await checkContract();
    setWallet(account);
    setNotice("Wallet connected to Arc Mainnet.");
  }

  async function lookup(id: bigint) {
    const order = await loadArcOrder(id);
    setSelected({ id, order });
    setOrderNumber(id.toString());
    setReviewed(false);
  }

  async function wait(tx: Hash) {
    setHash(tx);
    const receipt = await arcClient.waitForTransactionReceipt({ hash: tx, timeout: 60_000 });
    if (receipt.status !== "success") throw new Error("The transaction reverted.");
    return receipt;
  }

  async function send(call: EscrowCall, approval?: bigint) {
    if (!wallet) throw new Error("Connect your wallet first.");
    setHash(undefined);
    const client = walletClient();
    const [account] = await client.getAddresses();
    if (!account || !isAddressEqual(account, wallet) || await client.getChainId() !== arcMainnet.id) {
      throw new Error("Wallet account or network changed. Reconnect it first.");
    }
    await checkContract();

    if (approval !== undefined) {
      const token = { address: ARC_USDC, abi: tokenAbi } as const;
      const allowance = await arcClient.readContract({ ...token, functionName: "allowance", args: [account, address] });
      if (allowance < approval) {
        const { request, result } = await arcClient.simulateContract({ ...token, account, functionName: "approve", args: [address, approval] });
        if (!result) throw new Error("USDC approval failed.");
        await wait(await client.writeContract(request));
        setNotice("USDC allowance approved. Confirm the separate escrow deposit in your wallet.");
      }
    }

    const data = encodeFunctionData({ abi: escrowAbi as Abi, ...call });
    const request = { account, to: address, data };
    await arcClient.call(request);
    const receipt = await wait(await client.sendTransaction(request));
    if (call.functionName === "createOrder") {
      const funded = parseEventLogs({ abi: escrowAbi, eventName: "OrderFunded", logs: receipt.logs })
        .find((log) => isAddressEqual(log.address, address));
      if (!funded) throw new Error("Order confirmed, but no order ID was found in the receipt.");
      await lookup(funded.args.orderId);
    } else {
      await lookup(call.args[0]);
    }
    setNotice("Confirmed on Arc Mainnet.");
  }

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void run(async () => {
      const cooperative = String(data.get("cooperative")).trim();
      const from = data.get("from");
      const to = data.get("to");
      if (!isAddress(cooperative) || isAddressEqual(cooperative, zeroAddress)) throw new Error("Enter an eligible cooperative address.");
      if (!validDay(from) || !validDay(to) || from > to || to < today()) throw new Error("Choose a valid delivery window.");
      const start = BigInt(Date.parse(from + "T00:00:00Z") / 1000);
      const end = BigInt(Date.parse(to + "T23:59:59Z") / 1000);
      const kg = BigInt(positiveInt(data.get("kg")));
      const rate = BigInt(premiumRate(data.get("rate")));
      const grade = GRADES.indexOf(data.get("grade") as typeof GRADES[number]) + 1;
      if (!grade) throw new Error("Choose a grade.");
      await send({ functionName: "createOrder", args: [cooperative, kg, grade, start, end, rate] }, kg * rate);
    });
  }

  const order = selected?.order;
  const buyer = !!(wallet && order && isAddressEqual(wallet, order.buyer));
  const cooperative = !!(wallet && order && isAddressEqual(wallet, order.cooperative));

  return (
    <>
      <WorkspaceNotice tone="warning">Arc Mainnet wallet mode. Signing a deposit locks real USDC in the configured escrow.</WorkspaceNotice>
      <div className="workspace-panel flex flex-wrap items-center gap-x-4 gap-y-2 p-3 text-sm sm:px-4">
        <button className="workspace-primary" disabled={busy} onClick={() => void run(connect)}>{wallet ? "Reconnect wallet" : "Connect wallet"}</button>
        {wallet && <span className="min-w-0 break-all font-mono text-xs text-[#d7e6d6]">{wallet}</span>}
        {fee !== undefined && <StatusPill>{fee}% platform fee</StatusPill>}
        <a className="workspace-text-link sm:ml-auto" href={ARC_EXPLORER + "/address/" + address}>Escrow contract</a>
      </div>
      {error && <WorkspaceNotice tone="error">{error}</WorkspaceNotice>}
      {notice && <WorkspaceNotice tone="success">{notice}</WorkspaceNotice>}
      {hash && <a className="workspace-text-link" href={ARC_EXPLORER + "/tx/" + hash}>View transaction on Arc Explorer</a>}
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Panel title="Fund an Arc order">
          <form className="grid gap-3" onSubmit={create}>
            <Field label="Cooperative wallet"><input className="workspace-input font-mono" name="cooperative" placeholder="0x…" required /></Field>
            <Field label="Coffee grade"><select className="workspace-input" name="grade">{GRADES.map((grade) => <option key={grade}>{grade}</option>)}</select></Field>
            <div className="grid gap-3 min-[400px]:grid-cols-2">
              <Field label="Quantity (kg)"><input className="workspace-input" name="kg" type="number" required min={1} max={1_000_000} /></Field>
              <Field label="Premium (USDC/kg)"><input className="workspace-input" name="rate" type="number" min="0.000001" max="99999.999999" step="0.000001" required /></Field>
              <Field label="Delivery opens (UTC)"><input className="workspace-input" name="from" type="date" required /></Field>
              <Field label="Delivery closes (UTC)"><input className="workspace-input" name="to" type="date" required /></Field>
            </div>
            <button className="workspace-primary" disabled={busy || !wallet}>Approve USDC and fund order</button>
          </form>
        </Panel>
        <Panel title="Find an Arc order">
          <form className="grid gap-3" onSubmit={(event) => {
            event.preventDefault();
            void run(async () => {
              if (!/^\d{1,22}$/.test(orderNumber) || BigInt(orderNumber) < 1n) throw new Error("Enter a numeric order ID.");
              setSelected(undefined);
              await checkContract();
              await lookup(BigInt(orderNumber));
            });
          }}>
            <Field label="Order ID"><input className="workspace-input" inputMode="numeric" required value={orderNumber} onChange={(event) => setOrderNumber(event.target.value)} /></Field>
            <button className="workspace-secondary" disabled={busy}>Load order</button>
          </form>

          {order && selected && <div className="mt-5 space-y-4 border-t border-[#314435] pt-4 text-sm">
            <div className="workspace-card space-y-3 p-3 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-mono text-sm font-semibold">Order #{selected.id.toString()}</h3><OrderStatusPill status={PREMIUM_STATUS[order.status]} /></div>
              <p className="text-[#c8d8c7]">{order.quantityKg.toString()} kg · {GRADES[order.grade - 1]} · {usdc(order.quantityKg * order.premiumPerKg)} escrowed at creation</p>
              <dl className="space-y-2 text-xs">
                <div><dt className="text-[#a7b9a9]">Buyer</dt><dd className="mt-0.5 break-all font-mono">{order.buyer}</dd></div>
                <div><dt className="text-[#a7b9a9]">Cooperative</dt><dd className="mt-0.5 break-all font-mono">{order.cooperative}</dd></div>
                {order.passportHash !== zeroHash && <div><dt className="text-[#a7b9a9]">Passport SHA-256</dt><dd className="mt-0.5 break-all font-mono text-[#d1e6a8]">{order.passportHash}</dd></div>}
              </dl>
            </div>
            {cooperative && order.status === 1 && <button type="button" className="workspace-primary" disabled={busy} onClick={() => void run(() => send({ functionName: "acceptOrder", args: [selected.id] }))}>Accept order</button>}
            {cooperative && order.status === 2 && <form className="grid gap-3" onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              void run(async () => {
                const digest = String(data.get("hash")).trim();
                if (!/^0x[\da-f]{64}$/i.test(digest) || digest === zeroHash) throw new Error("Enter a valid passport SHA-256.");
                const kg = BigInt(positiveInt(data.get("kg")));
                await send({ functionName: "recordDelivery", args: [selected.id, kg, digest as Hash] });
              });
            }}>
              <Field label="Delivered weight (kg)"><input className="workspace-input" name="kg" type="number" required min={1} max={order.quantityKg.toString()} /></Field>
              <Field label="Passport SHA-256"><input className="workspace-input font-mono" name="hash" placeholder="0x…" required /></Field>
              <button className="workspace-primary" disabled={busy}>Record delivery and anchor passport</button>
            </form>}
            {buyer && order.status === 3 && <form className="grid gap-3" onSubmit={(event) => {
              event.preventDefault();
              const data = new FormData(event.currentTarget);
              void run(async () => {
                if (!reviewed) throw new Error("Verify the passport and received coffee before settlement.");
                await send({ functionName: "confirmDelivery", args: [selected.id, BigInt(positiveInt(data.get("kg")))] });
              });
            }}>
              <label className="flex items-start gap-2"><input className="mt-0.5 size-4 shrink-0 accent-[#badb86]" type="checkbox" checked={reviewed} onChange={(event) => setReviewed(event.target.checked)} /> I checked the passport hash, source evidence, received weight and coffee grade.</label>
              <Field label="Accepted weight (kg)"><input className="workspace-input" name="kg" type="number" required min={1} max={order.deliveredKg.toString()} /></Field>
              <button className="workspace-primary" disabled={busy || !reviewed}>Confirm delivery and release USDC</button>
            </form>}
            {(buyer || cooperative) && order.status >= 1 && order.status <= 3 && (
              <button type="button" className="workspace-secondary" disabled={busy} onClick={() => void run(() => send({ functionName: "refundOrder", args: [selected.id] }))}>Request full refund if eligible</button>
            )}
          </div>}
        </Panel>
      </div>
    </>
  );
}
