"use client";

import Link from "next/link";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { scoreSubmission, parseEvidenceRef } from "@/lib/verify";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Loader2,
  Globe,
  ExternalLink,
  FileText,
  CheckCircle2,
  Wallet,
  AlertTriangle,
  Play,
  RotateCcw,
  Sprout,
  ShieldCheck,
  Upload,
  MapPin,
  Copy,
  XCircle,
} from "lucide-react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { REGISTRY_ABI, REGISTRY_BYTECODE, USDC_ABI } from "@/lib/contract";

declare global {
  interface Window {
    ethereum?: any;
  }
}

const ARC_TESTNET_CHAIN_ID_DEC = 5042002;
const ARC_TESTNET_CHAIN_ID_HEX = "0x" + ARC_TESTNET_CHAIN_ID_DEC.toString(16);
const ARC_TESTNET_RPC = "https://rpc.testnet.arc.network";
const ARC_TESTNET_EXPLORER = "https://testnet.arcscan.app";
const USDC_ARC_TESTNET = "0x3600000000000000000000000000000000000000";
const FARM_SUBMITTED_TOPIC = "0xc306e53d3796ddeb4464afac59db695e2f1dd6a9f15f108da65ba7d7043857ba";
const FARM_VERIFIED_TOPIC = "0x03c6d6b760688eebdfce05f58794a08d07d7d91e87b826e6160eae91535bdb3a";
const GAS_MAX_FEE = "0x9502f9000"; // 40 gwei
const GAS_PRIORITY_FEE = "0x77359400"; // 2 gwei

type StatusLog = {
  type: "info" | "success" | "warning" | "error" | "agent";
  text: string;
  time: string;
};

type Submission = {
  id: bigint;
  farmer: string;
  crop: string;
  location: string;
  evidenceHash: string;
  timestamp: bigint;
  verified: boolean;
  verifier: string;
  confidence: bigint;
  payoutAmount: bigint;
};

type LedgerEntry = {
  id: string;
  submissionId: string;
  farmer: string;
  verifier: string;
  verified: boolean;
  confidence: string;
  payout: string;
  txHash: string;
  explorerUrl: string;
};

type Role = "farmer" | "verifier";

const CROP_OPTIONS = ["Robusta", "Arabica", "Pepper", "Cocoa", "Rice", "Other"];

function short(addr: string) {
  if (!addr) return "";
  return addr.substring(0, 6) + "…" + addr.substring(addr.length - 4);
}

function getCropCo2e(crop: string): string {
  switch (crop) {
    case "Robusta": return "2.4 t";
    case "Arabica": return "1.8 t";
    case "Pepper": return "1.2 t";
    case "Cocoa": return "2.0 t";
    case "Rice": return "1.5 t";
    default: return "1.0 t";
  }
}

async function sha256Hex(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const hashBuf = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hashBuf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export default function LaunchPage() {
  // wallet
  const [address, setAddress] = useState("");
  const [chainId, setChainId] = useState<number | null>(null);
  const [balance, setBalance] = useState("0.00");
  const [isConnecting, setIsConnecting] = useState(false);
  const [walletError, setWalletError] = useState("");

  // contract
  const [contractAddress, setContractAddress] = useState("");
  const [contractDeployBlock, setContractDeployBlock] = useState<bigint | null>(null);
  const [contractInput, setContractInput] = useState("");
  const [isDeployingContract, setIsDeployingContract] = useState(false);
  const [poolBalance, setPoolBalance] = useState("0.00");
  const [fundAmount, setFundAmount] = useState("");
  const [isFundingPool, setIsFundingPool] = useState(false);

  // role
  const [role, setRole] = useState<Role>("farmer");

  // farmer form
  const [farmCrop, setFarmCrop] = useState("Robusta");
  const [farmCustomCrop, setFarmCustomCrop] = useState("");
  const [farmLocation, setFarmLocation] = useState("");
  const [farmCoords, setFarmCoords] = useState("");
  const [farmImagePreview, setFarmImagePreview] = useState("");
  const [farmImageHash, setFarmImageHash] = useState("");
  const [farmIsHashing, setFarmIsHashing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // verifier
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoadingSubs, setIsLoadingSubs] = useState(false);
  const [expandedVerifyId, setExpandedVerifyId] = useState<string | null>(null);
  const [verifyDecision, setVerifyDecision] = useState<"approve" | "reject">("approve");
  const [verifyConfidence, setVerifyConfidence] = useState("90");
  const [verifyPayout, setVerifyPayout] = useState("24");
  const [isVerifyingTx, setIsVerifyingTx] = useState(false);

  // ledger
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [isLoadingLedger, setIsLoadingLedger] = useState(false);
  const lastScannedBlockRef = useRef<bigint | null>(null);
  const ledgerCacheRef = useRef<any[]>([]);

  // logs
  const [logs, setLogs] = useState<StatusLog[]>([]);
  const [currentTxHash, setCurrentTxHash] = useState("");
  const consoleEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const addLog = useCallback((type: StatusLog["type"], text: string) => {
    const time = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, { type, text, time }]);
  }, []);

  // Verify a contract at `addr` is actually a VerdaroRegistry by calling `usdc()`.
  // Returns true if the returned address matches Arc USDC, false otherwise.
  const validateContract = useCallback(async (addr: string): Promise<boolean> => {
    try {
      // Selector for `usdc()` = keccak256("usdc()")[:4] = 0x3e413bee
      const res = await fetch(ARC_TESTNET_RPC, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "eth_call",
          params: [{ to: addr, data: "0x3e413bee" }, "latest"],
        }),
      });
      const j = await res.json();
      const out: string | undefined = j?.result;
      if (!out || out === "0x" || out.length < 66) return false;
      // last 40 hex chars = address
      const returned = "0x" + out.slice(-40).toLowerCase();
      return returned === USDC_ARC_TESTNET.toLowerCase();
    } catch {
      return false;
    }
  }, []);

  // load saved contract address + validate
  useEffect(() => {
    const saved = localStorage.getItem("verdaro_contract_address");
    if (!saved) return;
    (async () => {
      const ok = await validateContract(saved);
      if (ok) {
        setContractAddress(saved);
        const savedBlock = localStorage.getItem("verdaro_contract_deploy_block");
        if (savedBlock) {
          try { setContractDeployBlock(BigInt(savedBlock)); } catch {}
        }
      } else {
        localStorage.removeItem("verdaro_contract_address");
        localStorage.removeItem("verdaro_contract_deploy_block");
        addLog(
          "warning",
          `Saved contract ${saved} is not a valid VerdaroRegistry (likely deployed from an outdated build). Cleared — please redeploy.`
        );
      }
    })();
  }, [validateContract, addLog]);

  const fetchBalance = useCallback(async (addr: string) => {
    if (!window.ethereum) return;
    try {
      const padded = addr.toLowerCase().replace(/^0x/, "").padStart(64, "0");
      const balanceOfData = "0x70a08231" + padded;
      let erc20Hex: string | null = null;
      try {
        erc20Hex = await window.ethereum.request({
          method: "eth_call",
          params: [{ to: USDC_ARC_TESTNET, data: balanceOfData }, "latest"],
        });
      } catch (e) {
        console.warn("ERC-20 balanceOf failed", e);
      }
      if (erc20Hex && erc20Hex !== "0x" && BigInt(erc20Hex) > 0n) {
        setBalance((Number(BigInt(erc20Hex)) / 1e6).toFixed(2));
        return;
      }
      const nativeHex = await window.ethereum.request({
        method: "eth_getBalance",
        params: [addr, "latest"],
      });
      setBalance((Number(BigInt(nativeHex)) / 1e18).toFixed(2));
    } catch (e) {
      console.error(e);
    }
  }, []);

  const fetchPoolBalance = useCallback(async (targetAddr?: string) => {
    const addrToUse = targetAddr || contractAddress;
    if (!addrToUse || !window.ethereum) return;
    try {
      const padded = addrToUse.toLowerCase().replace(/^0x/, "").padStart(64, "0");
      const balanceOfData = "0x70a08231" + padded;
      const res = await window.ethereum.request({
        method: "eth_call",
        params: [{ to: USDC_ARC_TESTNET, data: balanceOfData }, "latest"],
      });
      if (res && res !== "0x") {
        setPoolBalance((Number(BigInt(res)) / 1e6).toFixed(2));
      } else {
        setPoolBalance("0.00");
      }
    } catch (e) {
      console.error(e);
      setPoolBalance("0.00");
    }
  }, [contractAddress]);

  const switchToArc = useCallback(async () => {
    if (!window.ethereum) return false;
    try {
      addLog("info", "Requesting network switch to Arc Testnet...");
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: ARC_TESTNET_CHAIN_ID_HEX }],
      });
      setChainId(ARC_TESTNET_CHAIN_ID_DEC);
      addLog("success", "Switched to Arc Testnet");
      return true;
    } catch (err: any) {
      if (err?.code === 4902) {
        try {
          addLog("info", "Adding Arc Testnet to wallet...");
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: ARC_TESTNET_CHAIN_ID_HEX,
                chainName: "Arc Testnet",
                nativeCurrency: { name: "USD Coin", symbol: "USDC", decimals: 18 },
                rpcUrls: [ARC_TESTNET_RPC],
                blockExplorerUrls: [ARC_TESTNET_EXPLORER],
              },
            ],
          });
          setChainId(ARC_TESTNET_CHAIN_ID_DEC);
          addLog("success", "Arc Testnet added and selected");
          return true;
        } catch (addErr: any) {
          const msg = String(addErr?.message || "").toLowerCase();
          if (msg.includes("already") || msg.includes("exists") || msg.includes("nickname")) {
            setWalletError(
              "MetaMask has a stale 'Arc Testnet' entry with a wrong chain ID. Open MetaMask → Settings → Networks → delete existing 'Arc Testnet', then reconnect."
            );
          } else {
            setWalletError("Failed to add Arc Testnet: " + (addErr?.message || "Unknown"));
          }
          return false;
        }
      }
      setWalletError("Please switch to Arc Testnet manually in your wallet.");
      return false;
    }
  }, [addLog]);

  const ensureArc = useCallback(async (): Promise<boolean> => {
    if (!window.ethereum) return false;
    const hex = await window.ethereum.request({ method: "eth_chainId" });
    if (parseInt(hex, 16) === ARC_TESTNET_CHAIN_ID_DEC) return true;
    const ok = await switchToArc();
    if (!ok) return false;
    const recheck = await window.ethereum.request({ method: "eth_chainId" });
    return parseInt(recheck, 16) === ARC_TESTNET_CHAIN_ID_DEC;
  }, [switchToArc]);

  const connectWallet = useCallback(async () => {
    if (typeof window === "undefined" || !window.ethereum) {
      setWalletError("No browser wallet detected (MetaMask or Rabby). Install one first.");
      return;
    }
    setIsConnecting(true);
    setWalletError("");
    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      const addr = accounts[0];
      setAddress(addr);

      const hex = await window.ethereum.request({ method: "eth_chainId" });
      setChainId(parseInt(hex, 16));

      if (parseInt(hex, 16) !== ARC_TESTNET_CHAIN_ID_DEC) {
        await switchToArc();
      }
      await fetchBalance(addr);
      addLog("success", `Wallet connected: ${short(addr)}`);
    } catch (err: any) {
      console.error(err);
      setWalletError(err?.message || "Failed to connect wallet.");
    } finally {
      setIsConnecting(false);
    }
  }, [addLog, fetchBalance, switchToArc]);

  // wallet event listeners
  useEffect(() => {
    if (typeof window === "undefined" || !window.ethereum) return;
    const onChain = (hex: string) => {
      const id = parseInt(hex, 16);
      setChainId(id);
      if (id === ARC_TESTNET_CHAIN_ID_DEC && address) {
        fetchBalance(address);
      } else {
        setBalance("0.00");
      }
    };
    const onAccounts = (accs: string[]) => {
      if (!accs.length) {
        setAddress("");
        setBalance("0.00");
      } else {
        setAddress(accs[0]);
        fetchBalance(accs[0]);
      }
    };
    window.ethereum.on?.("chainChanged", onChain);
    window.ethereum.on?.("accountsChanged", onAccounts);
    return () => {
      window.ethereum?.removeListener?.("chainChanged", onChain);
      window.ethereum?.removeListener?.("accountsChanged", onAccounts);
    };
  }, [address, fetchBalance]);

  // reconnect if wallet already authorized (silent)
  useEffect(() => {
    (async () => {
      if (typeof window === "undefined" || !window.ethereum) return;
      try {
        const accs: string[] = await window.ethereum.request({ method: "eth_accounts" });
        if (accs && accs.length > 0) {
          setAddress(accs[0]);
          const hex = await window.ethereum.request({ method: "eth_chainId" });
          setChainId(parseInt(hex, 16));
          fetchBalance(accs[0]);
        }
      } catch {}
    })();
  }, [fetchBalance]);

  const waitReceipt = useCallback(async (txHash: string, maxTries = 30) => {
    for (let i = 0; i < maxTries; i++) {
      await new Promise((r) => setTimeout(r, 1000));
      try {
        const rec = await window.ethereum.request({
          method: "eth_getTransactionReceipt",
          params: [txHash],
        });
        if (rec) return rec;
      } catch {}
    }
    return null;
  }, []);

  const explainError = (err: any): string => {
    const raw = String(err?.message || err || "Unknown error");
    const low = raw.toLowerCase();
    if (low.includes("invalid chain id"))
      return "Invalid chain ID — MetaMask has a stale Arc Testnet entry. Delete it in MetaMask → Settings → Networks and reconnect.";
    if (low.includes("user denied") || low.includes("user rejected"))
      return "Transaction rejected in wallet.";
    if (low.includes("insufficient funds"))
      return "Insufficient USDC on Arc Testnet. Claim from the faucet first.";
    if (low.includes("already verified"))
      return "This submission has already been verified.";
    if (low.includes("submission does not exist"))
      return "Submission ID not found on-chain.";
    if (low.includes("erc20") || low.includes("transferfrom"))
      return "USDC transfer failed — verifier may need to approve the contract first.";
    return raw;
  };

  // ---------- Contract deploy ----------
  const deployContract = useCallback(async () => {
    if (!address) {
      alert("Connect your wallet first.");
      return;
    }
    if (!(await ensureArc())) {
      addLog("error", "Cannot deploy — wallet not on Arc Testnet.");
      return;
    }
    setIsDeployingContract(true);
    addLog("info", "Deploying VerdaroRegistry on Arc Testnet...");
    try {
      const txHash = await window.ethereum.request({
        method: "eth_sendTransaction",
        params: [
          {
            from: address,
            data: REGISTRY_BYTECODE,
            maxFeePerGas: GAS_MAX_FEE,
            maxPriorityFeePerGas: GAS_PRIORITY_FEE,
          },
        ],
      });
      setCurrentTxHash(txHash);
      addLog("info", `Deploy tx: ${txHash.substring(0, 20)}... awaiting receipt.`);
      const receipt = await waitReceipt(txHash);
      if (receipt?.contractAddress) {
        const newAddr = receipt.contractAddress;
        addLog("info", `Validating deployed contract at ${newAddr}...`);
        const ok = await validateContract(newAddr);
        if (!ok) {
          throw new Error(
            "Deployed contract failed VerdaroRegistry validation (usdc() call did not return Arc USDC). Bytecode may be corrupt."
          );
        }
        setContractAddress(newAddr);
        localStorage.setItem("verdaro_contract_address", newAddr);
        if (receipt.blockNumber) {
          const deployBlock = BigInt(receipt.blockNumber);
          setContractDeployBlock(deployBlock);
          localStorage.setItem("verdaro_contract_deploy_block", deployBlock.toString());
        }
        addLog("success", `Contract deployed and validated at ${newAddr}`);
        await fetchBalance(address);
      } else if (receipt?.status === "0x0") {
        throw new Error("Deploy transaction reverted.");
      } else {
        throw new Error("Timed out. Check ArcScan for status.");
      }
    } catch (err: any) {
      console.error(err);
      addLog("error", `Deploy failed: ${explainError(err)}`);
    } finally {
      setIsDeployingContract(false);
    }
  }, [address, addLog, ensureArc, fetchBalance, waitReceipt, validateContract]);

  const useExistingContract = async () => {
    const trimmed = contractInput.trim();
    if (!/^0x[a-fA-F0-9]{40}$/.test(trimmed)) {
      alert("Enter a valid 0x address (40 hex chars).");
      return;
    }
    addLog("info", `Validating contract at ${trimmed}...`);
    const ok = await validateContract(trimmed);
    if (!ok) {
      addLog(
        "error",
        `Address ${trimmed} is not a valid VerdaroRegistry. Deploy a fresh one instead.`
      );
      return;
    }
    setContractAddress(trimmed);
    localStorage.setItem("verdaro_contract_address", trimmed);
    setContractDeployBlock(null);
    localStorage.removeItem("verdaro_contract_deploy_block");
    addLog("success", `Using existing contract: ${trimmed}`);
    setContractInput("");
  };

  const clearContract = () => {
    localStorage.removeItem("verdaro_contract_address");
    localStorage.removeItem("verdaro_contract_deploy_block");
    setContractAddress("");
    setContractDeployBlock(null);
    setSubmissions([]);
    setLedger([]);
    setPoolBalance("0.00");
    lastScannedBlockRef.current = null;
    ledgerCacheRef.current = [];
  };

  useEffect(() => {
    if (contractAddress) {
      fetchPoolBalance(contractAddress);
    }
  }, [contractAddress, fetchPoolBalance]);

  const fundPool = async () => {
    if (!address) return alert("Connect wallet first.");
    if (!contractAddress) return alert("Deploy or set a registry contract first.");
    const num = Number(fundAmount);
    if (isNaN(num) || num <= 0) return alert("Enter a valid USDC amount to fund (e.g. 10).");
    if (!(await ensureArc())) return;

    setIsFundingPool(true);
    setCurrentTxHash("");
    try {
      const micro = BigInt(Math.round(num * 1_000_000));
      const { encodeFunctionData } = await import("viem");
      const data = encodeFunctionData({
        abi: USDC_ABI,
        functionName: "transfer",
        args: [contractAddress as `0x${string}`, micro],
      });

      addLog("info", `Funding contract pool with ${num.toFixed(2)} USDC...`);
      const txHash = await window.ethereum.request({
        method: "eth_sendTransaction",
        params: [
          {
            from: address,
            to: USDC_ARC_TESTNET,
            data,
            maxFeePerGas: GAS_MAX_FEE,
            maxPriorityFeePerGas: GAS_PRIORITY_FEE,
          },
        ],
      });
      setCurrentTxHash(txHash);
      addLog("info", `Fund tx: ${txHash.substring(0, 20)}... awaiting receipt.`);
      const rec = await waitReceipt(txHash);
      if (rec?.status !== "0x1") throw new Error("Fund tx reverted.");
      addLog("success", `Contract pool funded with +${num.toFixed(2)} USDC on-chain!`);
      setFundAmount("");
      await fetchPoolBalance();
      await fetchBalance(address);
    } catch (err: any) {
      console.error(err);
      addLog("error", `Fund pool failed: ${explainError(err)}`);
    } finally {
      setIsFundingPool(false);
    }
  };

  // ---------- On-chain reads ----------
  const loadSubmissions = useCallback(async () => {
    if (!contractAddress) return;
    setIsLoadingSubs(true);
    try {
      const { createPublicClient, http } = await import("viem");
      const client = createPublicClient({ transport: http(ARC_TESTNET_RPC) });
      const nextId = (await client.readContract({
        address: contractAddress as `0x${string}`,
        abi: REGISTRY_ABI,
        functionName: "nextSubmissionId",
      })) as bigint;

      const items: Submission[] = [];
      for (let i = 0n; i < nextId; i++) {
        const raw = (await client.readContract({
          address: contractAddress as `0x${string}`,
          abi: REGISTRY_ABI,
          functionName: "submissions",
          args: [i],
        })) as any;
        // viem returns tuple as array
        const [id, farmer, crop, location, evidenceHash, timestamp, verified, verifier, confidence, payoutAmount] = raw;
        if (farmer && farmer !== "0x0000000000000000000000000000000000000000") {
          items.push({
            id,
            farmer,
            crop,
            location,
            evidenceHash,
            timestamp,
            verified,
            verifier,
            confidence,
            payoutAmount,
          });
        }
      }
      setSubmissions(items.reverse()); // newest first
      addLog("info", `Loaded ${items.length} submissions from chain.`);
    } catch (err: any) {
      console.error(err);
      addLog("error", `Failed to load submissions: ${explainError(err)}`);
    } finally {
      setIsLoadingSubs(false);
    }
  }, [contractAddress, addLog]);

  const loadLedger = useCallback(async () => {
    if (!contractAddress) return;
    setIsLoadingLedger(true);
    try {
      // Direct RPC call — bypass MetaMask proxy throttling.
      const rpcCall = async (method: string, params: any[]): Promise<any> => {
        const resp = await fetch(ARC_TESTNET_RPC, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
        });
        const json = await resp.json();
        if (json.error) throw new Error(json.error.message || "RPC error");
        return json.result;
      };
      const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
      const getLogsWithRetry = async (from: bigint, to: bigint): Promise<any[]> => {
        let attempt = 0;
        while (true) {
          try {
            const r = await rpcCall("eth_getLogs", [
              {
                address: contractAddress,
                topics: [FARM_VERIFIED_TOPIC],
                fromBlock: "0x" + from.toString(16),
                toBlock: "0x" + to.toString(16),
              },
            ]);
            return Array.isArray(r) ? r : [];
          } catch (e: any) {
            const msg = (e?.message || "").toLowerCase();
            if (attempt < 4 && (msg.includes("rate") || msg.includes("limit") || msg.includes("timeout"))) {
              await sleep(500 * Math.pow(2, attempt));
              attempt++;
              continue;
            }
            throw e;
          }
        }
      };

      const latestHex: string = await rpcCall("eth_blockNumber", []);
      const latest = BigInt(latestHex);
      const CHUNK = 9500n;
      const FALLBACK_WINDOW = 200_000n;

      // Delta scan: start from last scanned block + 1 if we already have one.
      const cachedFrom = lastScannedBlockRef.current;
      const start = cachedFrom !== null
        ? cachedFrom + 1n
        : (contractDeployBlock ?? (latest > FALLBACK_WINDOW ? latest - FALLBACK_WINDOW : 0n));

      if (start > latest) {
        // Nothing new — reuse cache.
        setIsLoadingLedger(false);
        return;
      }

      const fresh: any[] = [];
      for (let from = start; from <= latest; from += CHUNK + 1n) {
        const to = from + CHUNK > latest ? latest : from + CHUNK;
        const resp = await getLogsWithRetry(from, to);
        if (resp.length) fresh.push(...resp);
        await sleep(120); // gentle pacing between chunks
      }
      lastScannedBlockRef.current = latest;
      ledgerCacheRef.current = [...ledgerCacheRef.current, ...fresh];

      const entries: LedgerEntry[] = ledgerCacheRef.current.map((l: any) => {
        const submissionId = BigInt(l.topics[1]).toString();
        const verifier = "0x" + l.topics[2].slice(-40);
        const data = l.data.replace(/^0x/, "");
        const verified = BigInt("0x" + data.slice(0, 64)) === 1n;
        const confidence = BigInt("0x" + data.slice(64, 128));
        const payoutRaw = BigInt("0x" + data.slice(128, 192));
        return {
          id: `${l.transactionHash}-${submissionId}`,
          submissionId,
          farmer: "",
          verifier,
          verified,
          confidence: (Number(confidence) / 100).toFixed(2) + "%",
          payout: (Number(payoutRaw) / 1e6).toFixed(2) + " USDC",
          txHash: l.transactionHash,
          explorerUrl: `${ARC_TESTNET_EXPLORER}/tx/${l.transactionHash}`,
        };
      });
      entries.reverse();
      setLedger(entries);
    } catch (err: any) {
      console.error(err);
      addLog("warning", `Ledger load failed: ${explainError(err)}`);
    } finally {
      setIsLoadingLedger(false);
    }
  }, [contractAddress, contractDeployBlock, addLog]);

  useEffect(() => {
    if (contractAddress && role === "verifier") loadSubmissions();
  }, [contractAddress, role, loadSubmissions]);

  useEffect(() => {
    if (contractAddress) loadLedger();
  }, [contractAddress, loadLedger]);

  // ---------- Image upload ----------
  const handleImageFile = async (file: File) => {
    setFarmImagePreview(URL.createObjectURL(file));
    setFarmIsHashing(true);
    try {
      const hash = await sha256Hex(file);
      setFarmImageHash(hash);
      addLog("success", `Image hashed locally: sha256:${hash.substring(0, 12)}...`);
    } catch (e) {
      addLog("error", "Failed to hash image.");
    } finally {
      setFarmIsHashing(false);
    }
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported by this browser.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFarmCoords(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`);
        addLog("info", "GPS coordinates captured from device.");
      },
      (err) => {
        alert("Geolocation permission denied or unavailable.");
        console.error(err);
      }
    );
  };

  // ---------- Farmer submit ----------
  const submitEvidence = async () => {
    if (!address) return alert("Connect wallet first.");
    if (!contractAddress) return alert("Deploy or set a registry contract first.");
    const cropVal = farmCrop === "Other" ? farmCustomCrop.trim() : farmCrop;
    if (!cropVal) return alert("Select or enter a crop.");
    if (!farmLocation.trim()) return alert("Enter a farm location.");
    if (!farmImageHash) return alert("Upload evidence image first.");
    if (!(await ensureArc())) return;

    setIsSubmitting(true);
    setCurrentTxHash("");
    try {
      const { encodeFunctionData } = await import("viem");
      const co2Val = getCropCo2e(cropVal);
      const evidenceRef = `sha256:${farmImageHash}` + (farmCoords ? ` | gps:${farmCoords}` : "") + ` | co2e:${co2Val}`;
      const data = encodeFunctionData({
        abi: REGISTRY_ABI,
        functionName: "submitEvidence",
        args: [cropVal, farmLocation.trim(), evidenceRef],
      });

      addLog("info", `Submitting evidence for ${cropVal} at ${farmLocation}...`);
      const txHash = await window.ethereum.request({
        method: "eth_sendTransaction",
        params: [
          {
            from: address,
            to: contractAddress,
            data,
            maxFeePerGas: GAS_MAX_FEE,
            maxPriorityFeePerGas: GAS_PRIORITY_FEE,
          },
        ],
      });
      setCurrentTxHash(txHash);
      addLog("info", `Submit tx: ${txHash.substring(0, 20)}... awaiting receipt.`);
      const rec = await waitReceipt(txHash);
      if (rec?.status !== "0x1") throw new Error("Submit tx reverted.");
      const submittedLog = (rec.logs || []).find(
        (l: any) => l.topics?.[0]?.toLowerCase() === FARM_SUBMITTED_TOPIC
      );
      const newId = submittedLog ? BigInt(submittedLog.topics[1]).toString() : "?";
      addLog("success", `Submission #${newId} confirmed on-chain in block ${parseInt(rec.blockNumber, 16)}.`);
      // reset image only
      setFarmImagePreview("");
      setFarmImageHash("");
      await fetchBalance(address);
      await loadSubmissions();
      await loadLedger();
    } catch (err: any) {
      console.error(err);
      addLog("error", `Submit failed: ${explainError(err)}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // ---------- Farmer preview score (rule-based verifier agent) ----------
  const farmerPreviewScore = useMemo(() => {
    const cropVal = farmCrop === "Other" ? farmCustomCrop.trim() : farmCrop;
    if (!cropVal || !farmLocation.trim() || !farmImageHash) return null;
    return scoreSubmission({
      crop: cropVal,
      location: farmLocation,
      gps: farmCoords,
      imageHash: farmImageHash,
    });
  }, [farmCrop, farmCustomCrop, farmLocation, farmCoords, farmImageHash]);

  // ---------- Verifier ----------
  const [verifyScore, setVerifyScore] = useState<ReturnType<typeof scoreSubmission> | null>(null);

  const openVerifyPanel = (sub: Submission) => {
    setExpandedVerifyId(sub.id.toString());
    const parsed = parseEvidenceRef(sub.evidenceHash);
    const score = scoreSubmission({
      crop: sub.crop,
      location: sub.location,
      gps: parsed.gps,
      imageHash: parsed.imageHash,
    });
    setVerifyScore(score);
    setVerifyDecision(score.verdict);
    setVerifyConfidence(score.confidence.toFixed(2));
    setVerifyPayout(score.suggestedPayout.toFixed(2));
  };

  const closeVerifyPanel = () => {
    setExpandedVerifyId(null);
    setVerifyScore(null);
  };

  const ensureAllowance = async (payoutMicroUSDC: bigint): Promise<boolean> => {
    // Check pool balance first
    const poolCall = "0x70a08231" + contractAddress.toLowerCase().replace(/^0x/, "").padStart(64, "0");
    let poolBal = 0n;
    try {
      const r = await window.ethereum.request({
        method: "eth_call",
        params: [{ to: USDC_ARC_TESTNET, data: poolCall }, "latest"],
      });
      if (r && r !== "0x") poolBal = BigInt(r);
    } catch {}
    if (poolBal >= payoutMicroUSDC) {
      addLog("info", `Contract pool holds ${(Number(poolBal) / 1e6).toFixed(2)} USDC — will settle from pool.`);
      return true;
    }

    // Fallback: verifier must approve
    const paddedOwner = address.toLowerCase().replace(/^0x/, "").padStart(64, "0");
    const paddedSpender = contractAddress.toLowerCase().replace(/^0x/, "").padStart(64, "0");
    const allowanceCall = "0xdd62ed3e" + paddedOwner + paddedSpender;
    let allowance = 0n;
    try {
      const r = await window.ethereum.request({
        method: "eth_call",
        params: [{ to: USDC_ARC_TESTNET, data: allowanceCall }, "latest"],
      });
      if (r && r !== "0x") allowance = BigInt(r);
    } catch {}

    if (allowance >= payoutMicroUSDC) {
      addLog("info", `USDC allowance sufficient (${(Number(allowance) / 1e6).toFixed(2)} USDC).`);
      return true;
    }

    addLog("info", "Requesting USDC approve for the registry contract...");
    const { encodeFunctionData } = await import("viem");
    const approveData = encodeFunctionData({
      abi: USDC_ABI,
      functionName: "approve",
      args: [contractAddress as `0x${string}`, payoutMicroUSDC * 10n],
    });
    const approveTx = await window.ethereum.request({
      method: "eth_sendTransaction",
      params: [
        {
          from: address,
          to: USDC_ARC_TESTNET,
          data: approveData,
          maxFeePerGas: GAS_MAX_FEE,
          maxPriorityFeePerGas: GAS_PRIORITY_FEE,
        },
      ],
    });
    addLog("info", `Approve tx: ${approveTx.substring(0, 20)}...`);
    const rec = await waitReceipt(approveTx);
    if (rec?.status !== "0x1") {
      addLog("error", "USDC approve failed.");
      return false;
    }
    addLog("success", "USDC allowance granted.");
    return true;
  };

  const submitVerify = async (sub: Submission) => {
    if (!address) return;
    if (!(await ensureArc())) return;
    setIsVerifyingTx(true);
    setCurrentTxHash("");
    try {
      const confidenceNum = Number(verifyConfidence);
      const payoutNum = Number(verifyPayout);
      if (isNaN(confidenceNum) || confidenceNum < 0 || confidenceNum > 100)
        throw new Error("Confidence must be 0-100.");
      if (isNaN(payoutNum) || payoutNum < 0) throw new Error("Payout must be ≥ 0.");

      const verifiedFlag = verifyDecision === "approve";
      const confidenceBps = BigInt(Math.round(confidenceNum * 100));
      const payoutMicro = BigInt(Math.round(payoutNum * 1_000_000));

      if (verifiedFlag && payoutMicro > 0n) {
        const ok = await ensureAllowance(payoutMicro);
        if (!ok) throw new Error("USDC allowance not granted.");
      }

      const { encodeFunctionData } = await import("viem");
      const data = encodeFunctionData({
        abi: REGISTRY_ABI,
        functionName: "verifySubmission",
        args: [sub.id, verifiedFlag, confidenceBps, verifiedFlag ? payoutMicro : 0n],
      });

      addLog(
        "agent",
        `Verifier ${short(address)} signing verify for submission #${sub.id.toString()} (decision: ${verifyDecision})`
      );
      const txHash = await window.ethereum.request({
        method: "eth_sendTransaction",
        params: [
          {
            from: address,
            to: contractAddress,
            data,
            maxFeePerGas: GAS_MAX_FEE,
            maxPriorityFeePerGas: GAS_PRIORITY_FEE,
          },
        ],
      });
      setCurrentTxHash(txHash);
      addLog("info", `Verify tx: ${txHash.substring(0, 20)}...`);
      const rec = await waitReceipt(txHash);
      if (rec?.status !== "0x1") throw new Error("Verify tx reverted.");
      addLog(
        "success",
        `Submission #${sub.id.toString()} ${verifiedFlag ? "APPROVED" : "REJECTED"} on-chain. Payout: ${verifiedFlag ? payoutNum.toFixed(2) + " USDC" : "0"}.`
      );
      closeVerifyPanel();
      await fetchBalance(address);
      await loadSubmissions();
      await loadLedger();
    } catch (err: any) {
      console.error(err);
      addLog("error", `Verify failed: ${explainError(err)}`);
    } finally {
      setIsVerifyingTx(false);
    }
  };

  const copyAddr = (addr: string) => {
    navigator.clipboard.writeText(addr);
    addLog("info", `Copied ${short(addr)} to clipboard.`);
  };

  const pendingSubs = submissions.filter((s) => !s.verified);
  const wrongChain = address && chainId !== null && chainId !== ARC_TESTNET_CHAIN_ID_DEC;

  return (
    <>
      <Navbar />
      <main className="min-h-[calc(100vh-4rem-1px)] pt-12 pb-24 paper-grain">
        <div className="container-content">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.15em] text-ink/60 hover:text-ink transition-colors mb-10"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} />
            Back to overview
          </Link>

          <div className="mb-10">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-cherry bg-cherry/10 px-3 py-1 rounded-full">
              Arc Testnet Live Portal
            </span>
            <h1 className="font-display text-display-md text-ink mt-3">Verdaro Settlement Portal</h1>
            <p className="font-sans text-sm text-ink/70 mt-2 max-w-2xl">
              Submit farm evidence and verify submissions on-chain. All transactions run on Arc Testnet (chain{" "}
              {ARC_TESTNET_CHAIN_ID_DEC}). Settlement is in USDC at{" "}
              <code className="font-mono text-[11px]">{USDC_ARC_TESTNET}</code>.
            </p>
          </div>

          {wrongChain && (
            <div className="mb-6 p-4 bg-cherry/10 border border-cherry/30 rounded-lg flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-cherry flex-shrink-0 mt-0.5" />
              <div className="text-xs text-cherry">
                Wallet is on chain {chainId}. Arc Testnet requires chain {ARC_TESTNET_CHAIN_ID_DEC}.{" "}
                <button onClick={switchToArc} className="underline font-semibold">
                  Switch now
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* LEFT COLUMN */}
            <div className="lg:col-span-5 space-y-6">
              {/* Wallet card */}
              <div className="rounded-xl border border-ink/10 bg-bone/50 p-6">
                <h2 className="font-display text-xl text-ink mb-4 flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-field" />
                  Wallet
                </h2>
                {!address ? (
                  <div className="space-y-3">
                    <p className="font-sans text-xs text-ink/60">
                      Connect MetaMask or Rabby. You&apos;ll need testnet USDC on Arc — get it from the Arc Testnet faucet.
                    </p>
                    <button
                      onClick={connectWallet}
                      disabled={isConnecting}
                      className="w-full bg-field hover:bg-field-dark text-paper text-xs uppercase tracking-widest font-mono py-2.5 rounded-md transition-colors flex items-center justify-center gap-2"
                    >
                      {isConnecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wallet className="w-4 h-4" />}
                      Connect Wallet
                    </button>
                    {walletError && (
                      <div className="p-3 bg-cherry/10 text-cherry rounded-md flex items-start gap-2 text-xs">
                        <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <span>{walletError}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3 font-mono text-xs">
                    <div className="flex justify-between border-b border-ink/5 pb-2 items-center">
                      <span className="text-ink/50">Address</span>
                      <div className="flex items-center gap-2">
                        <span className="text-ink text-[11px] font-semibold">{short(address)}</span>
                        <button onClick={() => copyAddr(address)} className="text-ink/40 hover:text-field">
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <div className="flex justify-between border-b border-ink/5 pb-2 items-center">
                      <span className="text-ink/50">USDC Balance</span>
                      <div className="flex items-center gap-2">
                        <span className="text-field font-bold">{balance} USDC</span>
                        <button onClick={() => fetchBalance(address)} className="text-ink/40 hover:text-field">
                          <RotateCcw className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <div className="flex justify-between border-b border-ink/5 pb-2 items-center">
                      <span className="text-ink/50">Network</span>
                      <span className={`font-semibold ${chainId === ARC_TESTNET_CHAIN_ID_DEC ? "text-field" : "text-cherry"}`}>
                        {chainId === ARC_TESTNET_CHAIN_ID_DEC ? `Arc Testnet (${chainId})` : `Chain ${chainId ?? "?"}`}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        setAddress("");
                        setBalance("0.00");
                      }}
                      className="w-full border border-cherry/20 text-cherry hover:bg-cherry/5 text-[10px] uppercase py-1.5 rounded transition-colors text-center"
                    >
                      Disconnect
                    </button>
                    {walletError && (
                      <div className="p-3 bg-cherry/10 text-cherry rounded-md flex items-start gap-2 text-xs">
                        <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <span>{walletError}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Registry contract card */}
              {address && (
                <div className="rounded-xl border border-ink/10 bg-bone/50 p-6">
                  <h2 className="font-display text-xl text-ink mb-2 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-field" />
                    Registry Contract
                  </h2>
                  {!contractAddress ? (
                    <div className="space-y-4">
                      <p className="font-sans text-xs text-ink/60">
                        Deploy a fresh VerdaroRegistry, or paste an existing deployment.
                      </p>
                      <button
                        onClick={deployContract}
                        disabled={isDeployingContract}
                        className="w-full bg-field hover:bg-field-dark text-paper text-xs uppercase tracking-widest font-mono py-2.5 rounded-md transition-colors flex items-center justify-center gap-2"
                      >
                        {isDeployingContract ? <Loader2 className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
                        Deploy Registry Contract
                      </button>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 border-t border-ink/10" />
                        <span className="font-mono text-[10px] text-ink/40 uppercase">or</span>
                        <div className="flex-1 border-t border-ink/10" />
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={contractInput}
                          onChange={(e) => setContractInput(e.target.value)}
                          placeholder="0x… paste existing contract"
                          className="flex-1 bg-paper border border-ink/20 rounded-md px-3 py-2 text-[11px] font-mono focus:outline-none focus:border-field"
                        />
                        <button
                          onClick={useExistingContract}
                          className="px-3 bg-bone hover:bg-ink/5 border border-ink/20 rounded-md text-[10px] uppercase font-mono"
                        >
                          Use
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3 font-mono text-xs">
                      <div className="flex justify-between items-center border-b border-ink/5 pb-2">
                        <span className="text-ink/50">Address</span>
                        <a
                          href={`${ARC_TESTNET_EXPLORER}/address/${contractAddress}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-field font-semibold flex items-center gap-1 hover:underline"
                        >
                          {short(contractAddress)}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      <div className="flex justify-between items-center border-b border-ink/5 pb-2">
                        <span className="text-ink/50">Contract Pool Balance</span>
                        <div className="flex items-center gap-2">
                          <span className="text-field font-bold">{poolBalance} USDC</span>
                          <button
                            onClick={() => fetchPoolBalance(contractAddress)}
                            title="Refresh pool balance"
                            className="text-ink/40 hover:text-field transition-colors"
                          >
                            <RotateCcw className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="pt-1">
                        <label className="block font-mono text-[9px] uppercase tracking-wider text-ink/50 mb-1">
                          Fund Escrow Pool (USDC)
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={fundAmount}
                            onChange={(e) => setFundAmount(e.target.value)}
                            placeholder="e.g. 50"
                            className="flex-1 bg-paper border border-ink/20 rounded px-2.5 py-1.5 text-xs font-mono focus:outline-none focus:border-field"
                          />
                          <button
                            onClick={fundPool}
                            disabled={isFundingPool || !fundAmount}
                            className="px-3 bg-field hover:bg-field-dark disabled:bg-ink/10 text-paper text-[10px] uppercase font-mono rounded transition-colors flex items-center gap-1"
                          >
                            {isFundingPool ? <Loader2 className="w-3 h-3 animate-spin" /> : "Fund Pool"}
                          </button>
                        </div>
                      </div>

                      <button
                        onClick={clearContract}
                        className="w-full border border-cherry/20 text-cherry hover:bg-cherry/5 text-[10px] uppercase py-1.5 rounded transition-colors text-center mt-2"
                      >
                        Clear Contract
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Role tabs */}
              {address && contractAddress && (
                <div className="rounded-xl border border-ink/10 bg-bone/50 overflow-hidden">
                  <div className="grid grid-cols-2 border-b border-ink/10">
                    <button
                      onClick={() => setRole("farmer")}
                      className={`flex items-center justify-center gap-2 py-3 text-xs uppercase tracking-widest font-mono transition-colors ${
                        role === "farmer" ? "bg-field text-paper" : "text-ink/60 hover:bg-bone"
                      }`}
                    >
                      <Sprout className="w-3.5 h-3.5" /> Farmer
                    </button>
                    <button
                      onClick={() => setRole("verifier")}
                      className={`flex items-center justify-center gap-2 py-3 text-xs uppercase tracking-widest font-mono transition-colors ${
                        role === "verifier" ? "bg-field text-paper" : "text-ink/60 hover:bg-bone"
                      }`}
                    >
                      <ShieldCheck className="w-3.5 h-3.5" /> Verifier
                    </button>
                  </div>

                  {role === "farmer" ? (
                    <div className="p-6 space-y-4">
                      <div>
                        <label className="block font-mono text-[0.65rem] uppercase tracking-wider text-ink/50 mb-1">
                          Crop
                        </label>
                        <select
                          value={farmCrop}
                          onChange={(e) => setFarmCrop(e.target.value)}
                          className="w-full bg-paper border border-ink/20 rounded-md px-3 py-2 text-xs focus:outline-none focus:border-field"
                        >
                          {CROP_OPTIONS.map((c) => (
                            <option key={c}>{c}</option>
                          ))}
                        </select>
                        {farmCrop === "Other" && (
                          <input
                            type="text"
                            value={farmCustomCrop}
                            onChange={(e) => setFarmCustomCrop(e.target.value)}
                            placeholder="Enter crop name"
                            className="mt-2 w-full bg-paper border border-ink/20 rounded-md px-3 py-2 text-xs focus:outline-none focus:border-field"
                          />
                        )}
                      </div>

                      <div>
                        <label className="block font-mono text-[0.65rem] uppercase tracking-wider text-ink/50 mb-1">
                          Farm Location
                        </label>
                        <input
                          type="text"
                          value={farmLocation}
                          onChange={(e) => setFarmLocation(e.target.value)}
                          placeholder="e.g. Buôn Ma Thuột, Đắk Lắk, VN"
                          className="w-full bg-paper border border-ink/20 rounded-md px-3 py-2 text-xs focus:outline-none focus:border-field"
                        />
                      </div>

                      <div>
                        <label className="block font-mono text-[0.65rem] uppercase tracking-wider text-ink/50 mb-1">
                          GPS Coordinates (optional)
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={farmCoords}
                            onChange={(e) => setFarmCoords(e.target.value)}
                            placeholder="12.6800, 108.0500"
                            className="flex-1 bg-paper border border-ink/20 rounded-md px-3 py-2 text-xs focus:outline-none focus:border-field"
                          />
                          <button
                            onClick={useMyLocation}
                            className="px-3 bg-bone hover:bg-ink/5 border border-ink/20 rounded-md text-[10px] uppercase font-mono flex items-center gap-1"
                          >
                            <MapPin className="w-3 h-3" /> GPS
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block font-mono text-[0.65rem] uppercase tracking-wider text-ink/50 mb-1">
                          Evidence Image (hashed locally, hash goes on-chain)
                        </label>
                        <label className="relative block border-2 border-dashed border-ink/15 hover:border-field/40 rounded-lg overflow-hidden h-32 flex items-center justify-center bg-paper/30 cursor-pointer">
                          {farmImagePreview ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img src={farmImagePreview} alt="Evidence" className="w-full h-full object-cover" />
                          ) : (
                            <div className="text-center text-ink/40 text-xs flex flex-col items-center gap-1">
                              <Upload className="w-5 h-5" />
                              <span>Click to upload photo</span>
                            </div>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) handleImageFile(f);
                            }}
                            className="absolute inset-0 opacity-0 cursor-pointer"
                          />
                        </label>
                        {farmIsHashing && (
                          <div className="text-[10px] text-ink/50 font-mono mt-1 flex items-center gap-1">
                            <Loader2 className="w-3 h-3 animate-spin" /> Hashing...
                          </div>
                        )}
                        {farmImageHash && (
                          <div className="text-[10px] text-field font-mono mt-1 break-all">
                            sha256:{farmImageHash.substring(0, 24)}…
                          </div>
                        )}
                      </div>

                      {farmerPreviewScore && (
                        <div className="border border-ink/10 rounded-md bg-bone/50 p-3 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[9px] uppercase tracking-widest text-ink/60">
                              Verifier Agent Preview
                            </span>
                            <span
                              className={`font-mono text-[10px] px-2 py-0.5 rounded ${
                                farmerPreviewScore.verdict === "approve"
                                  ? "bg-field/15 text-field"
                                  : "bg-cherry/15 text-cherry"
                              }`}
                            >
                              {farmerPreviewScore.verdict === "approve" ? "LIKELY APPROVE" : "LIKELY REJECT"}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                            <div>
                              Confidence: <span className="text-field">{farmerPreviewScore.confidence}%</span>
                            </div>
                            <div>
                              Est. payout: <span className="text-field">{farmerPreviewScore.suggestedPayout} USDC</span>
                            </div>
                          </div>
                          <ul className="text-[10px] text-ink/70 font-sans space-y-0.5">
                            {farmerPreviewScore.reasons.map((r, i) => (
                              <li key={i} className="flex gap-1">
                                <span className={r.ok ? "text-field" : "text-cherry"}>{r.ok ? "✓" : "✗"}</span>
                                <span>{r.label}<span className="text-ink/40"> (+{r.points})</span></span>
                              </li>
                            ))}
                          </ul>
                          <p className="text-[9px] text-ink/40 italic">
                            Deterministic rule engine. Verifier still signs the final tx on-chain.
                          </p>
                        </div>
                      )}

                      <button
                        onClick={submitEvidence}
                        disabled={isSubmitting || !farmImageHash || !farmLocation.trim()}
                        className="w-full bg-field hover:bg-field-dark disabled:bg-ink/10 disabled:text-ink/35 text-paper text-xs uppercase tracking-widest font-mono py-3 rounded-md transition-all flex items-center justify-center gap-2"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" /> Submitting…
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" /> Submit Evidence On-Chain
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <p className="font-sans text-xs text-ink/60">
                          {pendingSubs.length} pending submission{pendingSubs.length === 1 ? "" : "s"}
                        </p>
                        <button
                          onClick={loadSubmissions}
                          disabled={isLoadingSubs}
                          className="font-mono text-[10px] uppercase tracking-wider text-ink/60 hover:text-field flex items-center gap-1"
                        >
                          {isLoadingSubs ? <Loader2 className="w-3 h-3 animate-spin" /> : <RotateCcw className="w-3 h-3" />}
                          Refresh
                        </button>
                      </div>

                      {pendingSubs.length === 0 ? (
                        <div className="text-center py-10 text-ink/40 text-xs italic border border-dashed border-ink/10 rounded">
                          No pending submissions. Ask a farmer to submit evidence, or switch to Farmer tab.
                        </div>
                      ) : (
                        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                          {pendingSubs.map((sub) => {
                            const idStr = sub.id.toString();
                            const isExpanded = expandedVerifyId === idStr;
                            return (
                              <div key={idStr} className="border border-ink/10 rounded-lg bg-paper/60">
                                <div className="p-3">
                                  <div className="flex justify-between items-start mb-2">
                                    <div>
                                      <div className="font-mono text-[10px] text-ink/50">#{idStr}</div>
                                      <div className="font-display italic text-sm text-ink">{sub.location}</div>
                                    </div>
                                    <span className="font-mono text-[9px] uppercase bg-bone px-2 py-0.5 rounded text-field">
                                      {sub.crop}
                                    </span>
                                  </div>
                                  <div className="text-[10px] font-mono text-ink/60 space-y-0.5">
                                    <div>
                                      Farmer:{" "}
                                      <a
                                        href={`${ARC_TESTNET_EXPLORER}/address/${sub.farmer}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-field hover:underline"
                                      >
                                        {short(sub.farmer)}
                                      </a>
                                    </div>
                                    <div>Time: {new Date(Number(sub.timestamp) * 1000).toLocaleString()}</div>
                                    <div className="break-all">Evidence: {sub.evidenceHash}</div>
                                  </div>
                                  {!isExpanded ? (
                                    <button
                                      onClick={() => openVerifyPanel(sub)}
                                      className="mt-3 w-full bg-field hover:bg-field-dark text-paper text-[10px] uppercase tracking-widest font-mono py-2 rounded transition-colors"
                                    >
                                      Verify
                                    </button>
                                  ) : (
                                    <div className="mt-3 pt-3 border-t border-ink/10 space-y-3">
                                      {verifyScore && (
                                        <div className="border border-ink/10 rounded bg-bone/40 p-2 space-y-1">
                                          <div className="flex items-center justify-between">
                                            <span className="font-mono text-[9px] uppercase tracking-widest text-ink/60">
                                              Agent Recommendation
                                            </span>
                                            <span
                                              className={`font-mono text-[9px] px-1.5 py-0.5 rounded ${
                                                verifyScore.verdict === "approve"
                                                  ? "bg-field/15 text-field"
                                                  : "bg-cherry/15 text-cherry"
                                              }`}
                                            >
                                              {verifyScore.verdict.toUpperCase()} · {verifyScore.confidence}%
                                            </span>
                                          </div>
                                          <ul className="text-[10px] text-ink/70 font-sans space-y-0.5">
                                            {verifyScore.reasons.map((r, i) => (
                                              <li key={i} className="flex gap-1">
                                                <span className={r.ok ? "text-field" : "text-cherry"}>{r.ok ? "✓" : "✗"}</span>
                                                <span>{r.label}<span className="text-ink/40"> (+{r.points})</span></span>
                                              </li>
                                            ))}
                                          </ul>
                                          <p className="text-[9px] text-ink/40 italic">
                                            Fields below pre-filled from agent — you can override before signing.
                                          </p>
                                        </div>
                                      )}
                                      <div className="flex gap-2">
                                        <button
                                          onClick={() => setVerifyDecision("approve")}
                                          className={`flex-1 py-1.5 text-[10px] uppercase font-mono rounded border ${
                                            verifyDecision === "approve"
                                              ? "bg-field text-paper border-field"
                                              : "border-ink/20 text-ink/60"
                                          }`}
                                        >
                                          Approve
                                        </button>
                                        <button
                                          onClick={() => setVerifyDecision("reject")}
                                          className={`flex-1 py-1.5 text-[10px] uppercase font-mono rounded border ${
                                            verifyDecision === "reject"
                                              ? "bg-cherry text-paper border-cherry"
                                              : "border-ink/20 text-ink/60"
                                          }`}
                                        >
                                          Reject
                                        </button>
                                      </div>
                                      <div className="grid grid-cols-2 gap-2">
                                        <div>
                                          <label className="block font-mono text-[9px] uppercase text-ink/50 mb-1">
                                            Confidence %
                                          </label>
                                          <input
                                            type="number"
                                            min="0"
                                            max="100"
                                            step="0.01"
                                            value={verifyConfidence}
                                            onChange={(e) => setVerifyConfidence(e.target.value)}
                                            className="w-full bg-paper border border-ink/20 rounded px-2 py-1 text-xs font-mono focus:outline-none focus:border-field"
                                          />
                                        </div>
                                        <div>
                                          <label className="block font-mono text-[9px] uppercase text-ink/50 mb-1">
                                            Payout USDC
                                          </label>
                                          <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={verifyPayout}
                                            onChange={(e) => setVerifyPayout(e.target.value)}
                                            disabled={verifyDecision === "reject"}
                                            className="w-full bg-paper border border-ink/20 rounded px-2 py-1 text-xs font-mono focus:outline-none focus:border-field disabled:bg-ink/5"
                                          />
                                        </div>
                                      </div>
                                      {verifyDecision === "approve" && Number(verifyPayout) > 0 && (
                                        <p className="text-[10px] text-ink/50 font-sans">
                                          If the contract pool holds enough USDC it pays the farmer directly. Otherwise
                                          your wallet is charged via <code className="font-mono">transferFrom</code> and
                                          you&apos;ll be asked to approve first.
                                        </p>
                                      )}
                                      <div className="flex gap-2">
                                        <button
                                          onClick={closeVerifyPanel}
                                          disabled={isVerifyingTx}
                                          className="px-3 py-1.5 border border-ink/20 text-ink/60 text-[10px] uppercase font-mono rounded"
                                        >
                                          Cancel
                                        </button>
                                        <button
                                          onClick={() => submitVerify(sub)}
                                          disabled={isVerifyingTx}
                                          className="flex-1 bg-field hover:bg-field-dark disabled:bg-ink/10 disabled:text-ink/35 text-paper text-[10px] uppercase tracking-widest font-mono py-1.5 rounded flex items-center justify-center gap-2"
                                        >
                                          {isVerifyingTx ? (
                                            <>
                                              <Loader2 className="w-3 h-3 animate-spin" /> Signing…
                                            </>
                                          ) : (
                                            <>
                                              {verifyDecision === "approve" ? (
                                                <CheckCircle2 className="w-3 h-3" />
                                              ) : (
                                                <XCircle className="w-3 h-3" />
                                              )}
                                              Sign Verify Tx
                                            </>
                                          )}
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* RIGHT COLUMN */}
            <div className="lg:col-span-7 space-y-6">
              {/* Terminal */}
              <div className="rounded-xl border border-ink/20 bg-ink text-paper/90 p-5 font-mono text-xs relative shadow-2xl">
                <div className="flex items-center justify-between border-b border-paper/10 pb-3 mb-4 text-[10px] text-paper/40">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-field" />
                    <span>ARC TESTNET INTEGRATED TERMINAL</span>
                  </div>
                  <span>SESSION LIVE</span>
                </div>

                <div className="h-64 overflow-y-auto space-y-2.5 pr-2 scrollbar-thin scrollbar-thumb-paper/10">
                  {logs.length === 0 ? (
                    <p className="text-paper/30 italic">
                      Console idle. Connect wallet, deploy or import a contract, then submit / verify.
                    </p>
                  ) : (
                    logs.map((log, index) => (
                      <div key={index} className="flex gap-3 leading-relaxed">
                        <span className="text-paper/30 select-none">[{log.time}]</span>
                        <span
                          className={
                            log.type === "success"
                              ? "text-green-400"
                              : log.type === "error"
                              ? "text-red-400"
                              : log.type === "warning"
                              ? "text-yellow-400"
                              : log.type === "agent"
                              ? "text-teal-300 font-semibold"
                              : "text-paper/90"
                          }
                        >
                          {log.text}
                        </span>
                      </div>
                    ))
                  )}
                  <div ref={consoleEndRef} />
                </div>

                {currentTxHash && (
                  <div className="mt-4 pt-3 border-t border-paper/10 flex items-center justify-between text-[11px] text-paper/50">
                    <span>Latest Tx:</span>
                    <a
                      href={`${ARC_TESTNET_EXPLORER}/tx/${currentTxHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-teal-400 hover:underline flex items-center gap-1 font-mono"
                    >
                      {short(currentTxHash)}
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>

              {/* On-chain ledger */}
              <div className="rounded-xl border border-ink/10 bg-bone/30 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="font-display text-xl text-ink">On-Chain Ledger</h2>
                    <p className="font-sans text-[11px] text-ink/50">
                      Verified submissions read from <code className="font-mono">FarmVerified</code> events on the registry contract.
                    </p>
                  </div>
                  <button
                    onClick={loadLedger}
                    disabled={!contractAddress || isLoadingLedger}
                    className="font-mono text-[10px] uppercase tracking-wider text-ink/60 hover:text-field disabled:opacity-40 flex items-center gap-1"
                  >
                    {isLoadingLedger ? <Loader2 className="w-3 h-3 animate-spin" /> : <RotateCcw className="w-3 h-3" />}
                    Refresh
                  </button>
                </div>

                <div className="space-y-3">
                  {!contractAddress ? (
                    <p className="font-sans text-xs text-ink/50 italic text-center py-6">
                      Set a registry contract to load the on-chain ledger.
                    </p>
                  ) : ledger.length === 0 ? (
                    <p className="font-sans text-xs text-ink/50 italic text-center py-6">
                      No verified submissions yet.
                    </p>
                  ) : (
                    <AnimatePresence>
                      {ledger.map((entry) => (
                        <motion.div
                          key={entry.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`bg-bone/85 border rounded-lg p-4 font-mono text-xs flex justify-between items-center transition-colors ${
                            entry.verified ? "border-field/25" : "border-cherry/25"
                          }`}
                        >
                          <div>
                            <div className="font-display italic text-sm text-ink leading-tight">
                              Submission #{entry.submissionId}
                            </div>
                            <div className="text-[10px] text-ink/50 mt-1 flex flex-wrap gap-x-2">
                              <span>Verifier: {short(entry.verifier)}</span>
                              <span>·</span>
                              <span className={entry.verified ? "text-field" : "text-cherry"}>
                                {entry.verified ? "APPROVED" : "REJECTED"}
                              </span>
                              <span>·</span>
                              <span>Conf: {entry.confidence}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <span className={`font-bold block ${entry.verified ? "text-field" : "text-ink/40"}`}>
                              {entry.payout}
                            </span>
                            <a
                              href={entry.explorerUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[10px] text-ink/40 hover:underline flex items-center gap-0.5 mt-1 justify-end"
                            >
                              {short(entry.txHash)}
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
