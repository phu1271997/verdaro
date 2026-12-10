"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { ExternalLink, RefreshCw, Wallet } from "lucide-react";
import {
  createWalletClient, custom, formatUnits, getAddress, isAddressEqual, parseUnits,
  type Address, type EIP1193Provider, type Hash,
} from "viem";
import { SeasonDraftForm } from "@/components/season-draft";
import { SeasonEvidenceCheck } from "@/components/season-review";
import { arcClient, arcMainnet, ARC_EXPLORER, ARC_USDC, registry, USDC_DECIMALS } from "@/lib/arc";
import { REGISTRY_ABI, USDC_ABI } from "@/lib/contract";
import { seasonFingerprint, type SeasonDossier } from "@/lib/season";
import { CROPS, REGIONS, scoreSubmission } from "@/lib/verify";

const PAGE_SIZE = 12n;
const PANEL = "min-w-0 rounded-xl border border-ink/15 bg-bone/35 p-5 sm:p-6";
const BUTTON = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-field px-4 py-2 text-sm text-paper hover:bg-field-dark disabled:opacity-50";
const SECONDARY = "inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-ink/20 px-4 py-2 text-sm hover:bg-ink/5 disabled:opacity-50";
const INPUT = "mt-1 block min-h-11 w-full rounded-md border border-ink/25 bg-paper px-3 py-2 text-ink";

function walletProvider() {
  return (window as Window & { ethereum?: EIP1193Provider }).ethereum;
}

function browserWallet(provider: EIP1193Provider) {
  return createWalletClient({ chain: arcMainnet, transport: custom(provider) });
}

function amountOf(input: string) {
  if (!/^\d+(\.\d{1,6})?$/.test(input.trim())) throw new Error("Enter a USDC amount with up to six decimal places.");
  const value = parseUnits(input.trim(), USDC_DECIMALS);
  if (value <= 0n) throw new Error("Enter an amount greater than zero.");
  return value;
}

function formatUSDC(amount: bigint) {
  return formatUnits(amount, USDC_DECIMALS) + " USDC";
}

function message(error: unknown) {
  return error instanceof Error
    ? ("shortMessage" in error && typeof error.shortMessage === "string" ? error.shortMessage : error.message)
    : "Something went wrong.";
}

async function readRegistry(address: Address, wallet?: Address, before?: bigint) {
  if (await arcClient.getChainId() !== arcMainnet.id) throw new Error("The RPC returned the wrong chain.");
  const blockNumber = await arcClient.getBlockNumber();
  const contract = { address, abi: REGISTRY_ABI, blockNumber } as const;
  const token = { address: ARC_USDC, abi: USDC_ABI, blockNumber } as const;
  const [version, usdc, decimals, owner, paused, cap, nextId, pool, isVerifier, balance] = await Promise.all([
    arcClient.readContract({ ...contract, functionName: "VERSION" }),
    arcClient.readContract({ ...contract, functionName: "usdc" }),
    arcClient.readContract({ ...token, functionName: "decimals" }),
    arcClient.readContract({ ...contract, functionName: "owner" }),
    arcClient.readContract({ ...contract, functionName: "paused" }),
    arcClient.readContract({ ...contract, functionName: "maxPayout" }),
    arcClient.readContract({ ...contract, functionName: "nextSubmissionId" }),
    arcClient.readContract({ ...token, functionName: "balanceOf", args: [address] }),
    wallet ? arcClient.readContract({ ...contract, functionName: "verifiers", args: [wallet] }) : false,
    wallet ? arcClient.readContract({ ...token, functionName: "balanceOf", args: [wallet] }) : undefined,
  ]);
  if (version !== 2n || !isAddressEqual(usdc, ARC_USDC) || decimals !== USDC_DECIMALS) {
    throw new Error("Registry or USDC configuration could not be verified.");
  }
  const cursor = before ?? nextId;
  const page = await arcClient.readContract({ ...contract, functionName: "recentSubmissions", args: [cursor, PAGE_SIZE] });
  return { owner, paused, cap, nextId, pool, isVerifier, balance, wallet, cursor, page };
}

type Snapshot = Awaited<ReturnType<typeof readRegistry>>;
type Submission = Snapshot["page"][number];

export default function LaunchPage() {
  const [account, setAccount] = useState<Address>();
  const [chainId, setChainId] = useState<number>();
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [cursor, setCursor] = useState<bigint>();
  const [readError, setReadError] = useState("");
  const [loading, setLoading] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [working, setWorking] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [failure, setFailure] = useState("");
  const [txHash, setTxHash] = useState<Hash>();
  const [fundAmount, setFundAmount] = useState("");
  const [review, setReview] = useState<bigint>();
  const [payout, setPayout] = useState("");
  const [confidence, setConfidence] = useState("");
  const readRequest = useRef(0);
  const signing = useRef(false);

  useEffect(() => {
    const provider = walletProvider();
    if (!provider) return;
    const onAccounts = (accounts: readonly Address[]) => {
      setAccount(accounts[0] ? getAddress(accounts[0]) : undefined);
      setReview(undefined);
    };
    const onChain = (id: string) => setChainId(Number(id));
    provider.on?.("accountsChanged", onAccounts);
    provider.on?.("chainChanged", onChain);
    const client = browserWallet(provider);
    void client.getAddresses().then(onAccounts).catch(() => {});
    void client.getChainId().then(setChainId).catch(() => {});
    return () => {
      provider.removeListener?.("accountsChanged", onAccounts);
      provider.removeListener?.("chainChanged", onChain);
    };
  }, []);

  const refresh = useCallback(async (before?: bigint) => {
    if (!registry) return;
    const requestId = ++readRequest.current;
    setLoading(true);
    setReadError("");
    try {
      const result = await readRegistry(registry, account, before);
      if (requestId === readRequest.current) setSnapshot(result);
    } catch (error) {
      if (requestId !== readRequest.current) return;
      setSnapshot(undefined);
      setReadError(message(error));
    } finally {
      if (requestId === readRequest.current) setLoading(false);
    }
  }, [account]);

  useEffect(() => {
    const timeout = window.setTimeout(() => { void refresh(cursor); }, 0);
    const requests = readRequest;
    return () => {
      window.clearTimeout(timeout);
      requests.current++;
    };
  }, [cursor, refresh]);

  async function connect() {
    setConnecting(true);
    setFailure("");
    try {
      const provider = walletProvider();
      if (!provider) throw new Error("Open Verdaro in a browser with an Ethereum wallet.");
      const client = browserWallet(provider);
      const [address] = await client.requestAddresses();
      if (!address) throw new Error("Select an account in your wallet.");
      setAccount(address);
      if (await client.getChainId() !== arcMainnet.id) {
        try {
          await client.switchChain({ id: arcMainnet.id });
        } catch (error) {
          const cause = error as { code?: number; cause?: { code?: number } };
          if (cause.code !== 4902 && cause.cause?.code !== 4902) throw error;
          await client.addChain({ chain: arcMainnet });
          await client.switchChain({ id: arcMainnet.id });
        }
      }
      setChainId(await client.getChainId());
    } catch (error) {
      setFailure(message(error));
    } finally {
      setConnecting(false);
    }
  }

  async function transact(send: (address: Address, signer: Address, client: ReturnType<typeof browserWallet>) => Promise<Hash>) {
    if (signing.current) return false;
    signing.current = true;
    setWorking(true);
    setFailure("");
    setFeedback("");
    setTxHash(undefined);
    try {
      const provider = walletProvider();
      if (!registry || !snapshot || !account || !provider) throw new Error("Connect a wallet and load the Arc registry first.");
      if (await arcClient.getChainId() !== arcMainnet.id) throw new Error("The RPC returned the wrong chain.");
      const client = browserWallet(provider);
      if (await client.getChainId() !== arcMainnet.id) throw new Error("Switch your wallet to Arc Mainnet.");
      const [selected] = await client.getAddresses();
      if (!selected || !isAddressEqual(selected, account)) throw new Error("The wallet account changed. Try again.");

      const hash = await send(registry, account, client);
      setTxHash(hash);
      setFeedback("Transaction submitted. Waiting for an Arc receipt.");
      const receipt = await arcClient.waitForTransactionReceipt({ hash, timeout: 60_000 });
      setTxHash(receipt.transactionHash);
      if (receipt.status !== "success") throw new Error("The transaction reverted on Arc.");
      setFeedback("Transaction confirmed on Arc Mainnet.");
      if (cursor !== undefined) setCursor(undefined);
      else await refresh();
      return true;
    } catch (error) {
      setFailure(message(error));
      setFeedback("");
      return false;
    } finally {
      signing.current = false;
      setWorking(false);
    }
  }

  function submitSeason(dossier: SeasonDossier) {
    return transact(async (address, signer, client) => {
      const { request } = await arcClient.simulateContract({
        address, abi: REGISTRY_ABI, functionName: "submitEvidence",
        args: [dossier.crop, dossier.region, seasonFingerprint(dossier, signer)], account: signer,
      });
      return client.writeContract(request);
    });
  }

  async function decide(id: bigint, approve: boolean, evidenceMatched: boolean) {
    const succeeded = await transact(async (address, signer, client) => {
      if (!/^\d{1,3}(\.\d{1,2})?$/.test(confidence) || Number(confidence) > 100) {
        throw new Error("Enter a confidence from 0 to 100 with up to two decimal places.");
      }
      const payment = approve ? amountOf(payout) : 0n;
      if (approve && !evidenceMatched) throw new Error("Compare the original evidence before approving.");
      if (approve && snapshot && (payment > snapshot.cap || payment > snapshot.pool)) {
        throw new Error("Payout exceeds the contract cap or the available pool balance.");
      }
      const { request } = await arcClient.simulateContract({
        address, abi: REGISTRY_ABI, functionName: "verifySubmission",
        args: [id, approve, Number(parseUnits(confidence, 2)), payment], account: signer,
      });
      return client.writeContract(request);
    });
    if (succeeded) setReview(undefined);
  }

  async function fund(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const succeeded = await transact(async (address, signer, client) => {
      const { request, result } = await arcClient.simulateContract({
        address: ARC_USDC, abi: USDC_ABI, functionName: "transfer",
        args: [address, amountOf(fundAmount)], account: signer,
      });
      if (!result) throw new Error("USDC could not be transferred.");
      return client.writeContract(request);
    });
    if (succeeded) setFundAmount("");
  }

  function openReview(id: bigint, row: Submission, cap: bigint) {
    const suggested = parseUnits(String(scoreSubmission(row.crop, row.region).suggestedPayout), USDC_DECIMALS);
    setPayout(suggested > 0n ? formatUnits(suggested > cap ? cap : suggested, USDC_DECIMALS) : "");
    setConfidence("");
    setReview(id);
  }

  const correctChain = chainId === arcMainnet.id;
  const connected = !!account && correctChain;
  const snapshotForWallet = snapshot?.wallet === account ? snapshot : undefined;
  const canWrite = connected && !!snapshotForWallet && !snapshotForWallet.paused && !working && !loading;
  const isOwner = !!snapshotForWallet && !!account && isAddressEqual(snapshotForWallet.owner, account);

  return (
    <>
      <main className="container-content py-12 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-field">Arc Mainnet · 5042</p>
            <h1 className="mt-2 font-display text-4xl leading-tight text-ink sm:text-5xl">Settlement workspace</h1>
            <p className="mt-3 max-w-prose text-ink/70">Track a farm practice before the change, after the change, and at follow-up. Register the completed record and track the review on Arc.</p>
          </div>
          {registry && (
            <button className={BUTTON} onClick={connect} disabled={connecting || working || connected}>
              <Wallet className="size-4" aria-hidden="true" />
              {connecting ? "Connecting…" : connected ? account.slice(0, 6) + "…" + account.slice(-4) : account ? "Switch to Arc" : "Connect wallet"}
            </button>
          )}
        </div>

        <div className="mt-6 space-y-2" aria-live="polite">
          {!registry && <p className="rounded-md border border-field/25 bg-bone px-4 py-3 text-sm">Mainnet transactions are unavailable until the settlement registry is configured.</p>}
          {snapshot?.paused && <p className="rounded-md border border-cherry/25 bg-bone px-4 py-3 text-sm">Registry paused. You can prepare and check season records. On-chain submissions and decisions require admin activation.</p>}
          {loading && <p className="text-sm text-ink/70">Reading Arc Mainnet…</p>}
          {readError && (
            <div className="rounded-md border border-cherry/25 bg-bone px-4 py-3 text-sm">
              <p role="alert">Couldn’t read the Arc Mainnet registry. You can continue preparing and checking season records.</p>
              <details className="mt-2 text-ink/75">
                <summary className="w-fit cursor-pointer">Technical details</summary>
                <p className="mt-1 break-words">{readError}</p>
              </details>
            </div>
          )}
          {failure && <p className="break-words text-sm text-cherry" role="alert">{failure}</p>}
          {feedback && <p className="text-sm text-field">{feedback}</p>}
          {(txHash || registry) && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {txHash && <ExplorerLink path={"/tx/" + txHash}>View transaction on Arc Explorer</ExplorerLink>}
              {registry && <ExplorerLink path={"/address/" + registry}>View settlement registry</ExplorerLink>}
              {registry && !snapshot && !loading && <button className={SECONDARY} onClick={() => refresh(cursor)}>Retry chain read</button>}
            </div>
          )}
        </div>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <SeasonDraftForm canSubmit={canWrite} working={working} onSubmit={submitSeason} />
          <div className="min-w-0 space-y-6">
            <details className={PANEL}>
              <summary className="cursor-pointer font-display text-2xl">Check a shared season record</summary>
              <p className="my-3 text-sm text-ink/70">Open the downloaded record and compare its three original photos. To match it against Arc, open the corresponding submission.</p>
              <SeasonEvidenceCheck />
            </details>
            {registry && snapshot && (
              <>
              <section className={PANEL} aria-labelledby="pool-heading">
                <h2 id="pool-heading" className="font-display text-2xl">USDC pool</h2>
                <p className="mt-2 font-mono text-2xl text-field">{formatUSDC(snapshot.pool)}</p>
                <p className="mt-2 text-sm text-ink/70">Per-submission cap {formatUSDC(snapshot.cap)}</p>
                {snapshotForWallet?.balance !== undefined && <p className="text-sm text-ink/70">Your Arc balance {formatUSDC(snapshotForWallet.balance)}</p>}
                {isOwner && (
                  <form className="mt-4 space-y-3" onSubmit={fund}>
                    <label className="block text-sm">Deposit real USDC
                      <input className={INPUT} inputMode="decimal" required value={fundAmount} onChange={(event) => setFundAmount(event.target.value)} />
                    </label>
                    <button className={SECONDARY} disabled={!connected || working || loading}>Fund pool</button>
                  </form>
                )}
              </section>
            <section className={PANEL} aria-labelledby="submissions-heading">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 id="submissions-heading" className="font-display text-2xl">On-chain submissions</h2>
                <button className={SECONDARY} onClick={() => refresh(cursor)} disabled={loading || working}>
                  <RefreshCw className="size-4" aria-hidden="true" /> Refresh
                </button>
              </div>
              {snapshot.page.length === 0 && <p className="mt-4 text-sm text-ink/70">No submissions yet.</p>}
              <ul className="mt-4 divide-y divide-ink/15">
                {snapshot.page.map((row, index) => {
                  const id = snapshot.cursor - BigInt(index) - 1n;
                  const pending = row.status === 0;
                  const canReview = canWrite && snapshotForWallet?.isVerifier && account && !isAddressEqual(account, row.farmer);
                  return (
                    <li key={id.toString()} className="py-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="font-display text-lg">#{id.toString()} · {CROPS[row.crop]} · {REGIONS[row.region]}</h3>
                        <span className="text-sm text-field">{pending ? "Pending" : row.status === 1 ? "Approved" : "Rejected"}</span>
                      </div>
                      <div className="my-1 flex flex-wrap gap-x-3 text-xs text-ink/75">
                        <ExplorerLink path={"/address/" + row.farmer}>Farmer wallet</ExplorerLink>
                        {!pending && <ExplorerLink path={"/address/" + row.verifier}>Verifier wallet</ExplorerLink>}
                        <time dateTime={new Date(Number(row.submittedAt) * 1000).toISOString()}>
                          {new Date(Number(row.submittedAt) * 1000).toISOString().slice(0, 10)}
                        </time>
                        {!pending && <span>{formatUnits(BigInt(row.confidenceBps), 2)}% · {formatUSDC(row.payout)}</span>}
                      </div>
                      {review !== id && (
                        <button className={SECONDARY} onClick={() => openReview(id, row, snapshot.cap)}>
                          {pending && canReview ? "Review submission" : "Check evidence"}
                        </button>
                      )}
                      {review === id && (
                        <div className="mt-3 space-y-3 rounded-md border border-ink/15 bg-paper/70 p-4">
                          <p className="break-all font-mono text-xs text-ink/75">SHA-256 {row.evidenceHash}</p>
                          <SeasonEvidenceCheck reference={row}>
                            {(matched) => pending && snapshotForWallet?.isVerifier && (
                              <>
                                <p className="text-sm">{scoreSubmission(row.crop, row.region).summary}</p>
                                <div className="grid gap-3 sm:grid-cols-2">
                                  <label className="text-sm">Confidence %
                                    <input className={INPUT} inputMode="decimal" value={confidence} onChange={(event) => setConfidence(event.target.value)} />
                                  </label>
                                  <label className="text-sm">Payout USDC
                                    <input className={INPUT} inputMode="decimal" value={payout} onChange={(event) => setPayout(event.target.value)} />
                                  </label>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  <button className={BUTTON} disabled={!canReview || !matched} onClick={() => decide(id, true, matched)}>Approve and pay</button>
                                  <button className={SECONDARY} disabled={!canReview} onClick={() => decide(id, false, matched)}>Reject</button>
                                </div>
                              </>
                            )}
                          </SeasonEvidenceCheck>
                          <button className={SECONDARY} disabled={working} onClick={() => setReview(undefined)}>Close evidence</button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
              <div className="flex flex-wrap gap-2">
                {cursor !== undefined && <button className={SECONDARY} disabled={loading || working} onClick={() => setCursor(undefined)}>Latest</button>}
                {snapshot.cursor > BigInt(snapshot.page.length) && (
                  <button className={SECONDARY} disabled={loading || working} onClick={() => setCursor(snapshot.cursor - BigInt(snapshot.page.length))}>Older submissions</button>
                )}
              </div>
            </section>
              </>
            )}
          </div>
        </div>
      </main>
    </>
  );
}

function ExplorerLink({ path, children }: { path: string; children: string }) {
  return (
    <a className="inline-flex items-center gap-1 text-sm text-field underline underline-offset-2" href={ARC_EXPLORER + path} target="_blank" rel="noreferrer">
      {children} <ExternalLink className="size-3" aria-hidden="true" />
    </a>
  );
}
