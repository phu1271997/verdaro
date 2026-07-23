"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Camera,
  MapPin,
  Sprout,
  Check,
  Loader2,
  Globe,
  ExternalLink,
  FileText,
  CheckCircle2,
  Wallet,
  AlertTriangle,
  Play,
  RotateCcw,
  Sparkles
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

type StatusLog = {
  type: "info" | "success" | "warning" | "error" | "agent";
  text: string;
  time: string;
};

type SampleEvidence = {
  id: string;
  name: string;
  location: string;
  coordinates: string;
  crop: "Robusta" | "Arabica" | "Pepper";
  practices: string[];
  imageUrl: string;
  shadeMatch: string;
  estimatedCo2: string;
};

const SAMPLE_EVIDENCES: SampleEvidence[] = [
  {
    id: "dak-lak",
    name: "Đắk Lắk Highlands Plot",
    location: "Buôn Ma Thuột, VN",
    coordinates: "12.68, 108.05",
    crop: "Robusta",
    practices: ["shade-grown", "reduced N fertilizer", "soil composting"],
    imageUrl: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=600&auto=format&fit=crop",
    shadeMatch: "94.2%",
    estimatedCo2: "2.4 t"
  },
  {
    id: "lam-dong",
    name: "Lâm Đồng Terraces Plot",
    location: "Bảo Lộc, VN",
    coordinates: "11.54, 107.80",
    crop: "Arabica",
    practices: ["cover cropping", "agroforestry shade", "organic mulch"],
    imageUrl: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=600&auto=format&fit=crop",
    shadeMatch: "91.7%",
    estimatedCo2: "1.8 t"
  },
  {
    id: "gia-lai",
    name: "Gia Lai Organic Cooperative",
    location: "Chư Sê, VN",
    coordinates: "13.65, 108.02",
    crop: "Pepper",
    practices: ["no-till farming", "biochar soil amendment", "compost"],
    imageUrl: "https://images.unsplash.com/photo-1599940824399-b87987ceb72a?q=80&w=600&auto=format&fit=crop",
    shadeMatch: "88.4%",
    estimatedCo2: "1.2 t"
  }
];

export default function LaunchPage() {
  const [walletMode, setWalletMode] = useState<"mock" | "web3">("mock");
  const [mockEmail, setMockEmail] = useState("");
  const [mockWalletAddress, setMockWalletAddress] = useState("");
  const [mockBalance, setMockBalance] = useState("0.00");
  const [isMockWalletSetup, setIsMockWalletSetup] = useState(false);

  const [web3Address, setWeb3Address] = useState("");
  const [web3ChainId, setWeb3ChainId] = useState<number | null>(null);
  const [web3Balance, setWeb3Balance] = useState("0.00");
  const [isWeb3Connecting, setIsWeb3Connecting] = useState(false);
  const [web3Error, setWeb3Error] = useState("");

  const [contractAddress, setContractAddress] = useState<string>("");
  const [isDeployingContract, setIsDeployingContract] = useState(false);

  const [selectedEvidence, setSelectedEvidence] = useState<SampleEvidence>(SAMPLE_EVIDENCES[0]);
  const [flowState, setFlowState] = useState<"idle" | "submitting" | "verifying" | "settling" | "completed" | "failed">("idle");
  const [logs, setLogs] = useState<StatusLog[]>([]);
  const [currentTxHash, setCurrentTxHash] = useState("");
  const [activeLedgerEntry, setActiveLedgerEntry] = useState<any>(null);
  const [localLedger, setLocalLedger] = useState<any[]>([]);

  const consoleEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedEmail = localStorage.getItem("verdaro_mock_email");
    const savedAddr = localStorage.getItem("verdaro_mock_address");
    const savedBal = localStorage.getItem("verdaro_mock_balance");
    const savedContract = localStorage.getItem("verdaro_contract_address");

    if (savedEmail && savedAddr) {
      setMockEmail(savedEmail);
      setMockWalletAddress(savedAddr);
      setMockBalance(savedBal || "100.00");
      setIsMockWalletSetup(true);
    }
    if (savedContract) setContractAddress(savedContract);

    const savedLedger = localStorage.getItem("verdaro_local_ledger");
    if (savedLedger) {
      try {
        setLocalLedger(JSON.parse(savedLedger));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.ethereum) return;
    const handleChainChanged = (chainIdHex: string) => {
      const newChainId = parseInt(chainIdHex, 16);
      setWeb3ChainId(newChainId);
      if (newChainId === ARC_TESTNET_CHAIN_ID_DEC && web3Address) {
        fetchWeb3Balance(web3Address);
      } else if (newChainId !== ARC_TESTNET_CHAIN_ID_DEC) {
        setWeb3Balance("0.00");
      }
    };
    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts.length === 0) {
        setWeb3Address("");
        setWeb3Balance("0.00");
      } else {
        setWeb3Address(accounts[0]);
        fetchWeb3Balance(accounts[0]);
      }
    };
    window.ethereum.on?.("chainChanged", handleChainChanged);
    window.ethereum.on?.("accountsChanged", handleAccountsChanged);
    return () => {
      window.ethereum?.removeListener?.("chainChanged", handleChainChanged);
      window.ethereum?.removeListener?.("accountsChanged", handleAccountsChanged);
    };
  }, [web3Address]);

  const formatAddress = (addr: string) => {
    if (!addr) return "";
    return addr.substring(0, 6) + "…" + addr.substring(addr.length - 4);
  };

  const addLog = (type: StatusLog["type"], text: string) => {
    const time = new Date().toLocaleTimeString();
    setLogs((prev) => [...prev, { type, text, time }]);
  };

  const handleSetupMockWallet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mockEmail || !mockEmail.includes("@")) {
      alert("Please enter a valid email address.");
      return;
    }
    let hash = 0;
    for (let i = 0; i < mockEmail.length; i++) {
      hash = mockEmail.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hex = Math.abs(hash).toString(16).padEnd(40, "f").substring(0, 40);
    const mockAddress = "0x" + hex;

    setMockWalletAddress(mockAddress);
    setMockBalance("100.00");
    setIsMockWalletSetup(true);

    localStorage.setItem("verdaro_mock_email", mockEmail);
    localStorage.setItem("verdaro_mock_address", mockAddress);
    localStorage.setItem("verdaro_mock_balance", "100.00");

    addLog("success", `Mock Circle Wallet initialized: ${formatAddress(mockAddress)}`);
    addLog("info", "100.00 testnet USDC pre-funded from developer faucet");
  };

  const handleClaimFaucetMock = () => {
    if (!isMockWalletSetup) return;
    addLog("info", "Requesting testnet USDC from simulated faucet...");
    setTimeout(() => {
      const newBal = (parseFloat(mockBalance) + 50.0).toFixed(2);
      setMockBalance(newBal);
      localStorage.setItem("verdaro_mock_balance", newBal);
      addLog("success", "+50.00 USDC received! New balance: " + newBal + " USDC");
    }, 1000);
  };

  const resetMockWallet = () => {
    localStorage.removeItem("verdaro_mock_email");
    localStorage.removeItem("verdaro_mock_address");
    localStorage.removeItem("verdaro_mock_balance");
    setMockEmail("");
    setMockWalletAddress("");
    setMockBalance("0.00");
    setIsMockWalletSetup(false);
    setLogs([]);
  };

  const handleConnectWeb3 = async () => {
    if (typeof window === "undefined" || !window.ethereum) {
      setWeb3Error("No browser wallet detected (like Rabby or MetaMask). Please install one first.");
      return;
    }
    setIsWeb3Connecting(true);
    setWeb3Error("");
    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      const address = accounts[0];
      setWeb3Address(address);

      const chainIdHex = await window.ethereum.request({ method: "eth_chainId" });
      const chainId = parseInt(chainIdHex, 16);
      setWeb3ChainId(chainId);

      if (chainId !== ARC_TESTNET_CHAIN_ID_DEC) {
        await switchNetworkToArc();
      } else {
        await fetchWeb3Balance(address);
      }
      addLog("success", `Web3 Wallet connected: ${formatAddress(address)}`);
    } catch (err: any) {
      console.error(err);
      setWeb3Error(err.message || "Failed to connect wallet.");
    } finally {
      setIsWeb3Connecting(false);
    }
  };

  const switchNetworkToArc = async () => {
    if (!window.ethereum) return;
    try {
      addLog("info", "Prompting network switch to Arc Testnet...");
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: ARC_TESTNET_CHAIN_ID_HEX }],
      });
      setWeb3ChainId(ARC_TESTNET_CHAIN_ID_DEC);
      if (web3Address) await fetchWeb3Balance(web3Address);
      addLog("success", "Switched network to Arc Testnet");
    } catch (switchError: any) {
      if (switchError.code === 4902) {
        try {
          addLog("info", "Adding Arc Testnet config to browser wallet...");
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
          setWeb3ChainId(ARC_TESTNET_CHAIN_ID_DEC);
          if (web3Address) await fetchWeb3Balance(web3Address);
          addLog("success", "Arc Testnet added and selected");
        } catch (addError: any) {
          const msg = String(addError?.message || "").toLowerCase();
          if (msg.includes("already") || msg.includes("exists") || msg.includes("nickname")) {
            setWeb3Error(
              "MetaMask has a stale 'Arc Testnet' entry with wrong chain ID. Open MetaMask → Settings → Networks → delete any existing 'Arc Testnet', then click Connect again."
            );
            addLog("error", "Stale Arc Testnet entry in wallet — user must delete it manually");
          } else {
            setWeb3Error("Failed to add Arc Testnet: " + (addError?.message || "Unknown"));
            addLog("error", "Failed to add Arc Testnet config");
          }
        }
      } else {
        setWeb3Error("Please switch to Arc Testnet manually in your wallet.");
        addLog("warning", "Network switch request denied");
      }
    }
  };

  const fetchWeb3Balance = async (address: string) => {
    if (!window.ethereum) return;
    try {
      const paddedAddr = address.toLowerCase().replace(/^0x/, "").padStart(64, "0");
      const balanceOfData = "0x70a08231" + paddedAddr;
      let erc20Hex: string | null = null;
      try {
        erc20Hex = await window.ethereum.request({
          method: "eth_call",
          params: [{ to: USDC_ARC_TESTNET, data: balanceOfData }, "latest"],
        });
      } catch (e) {
        console.warn("ERC-20 USDC balanceOf failed, falling back to native", e);
      }
      if (erc20Hex && erc20Hex !== "0x" && BigInt(erc20Hex) > 0n) {
        const balUSDC = Number(BigInt(erc20Hex)) / 1e6;
        setWeb3Balance(balUSDC.toFixed(2));
        return;
      }
      const balanceHex = await window.ethereum.request({
        method: "eth_getBalance",
        params: [address, "latest"],
      });
      const balanceWei = BigInt(balanceHex);
      const balanceUSDC = Number(balanceWei) / 1e18;
      setWeb3Balance(balanceUSDC.toFixed(2));
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeployContract = async () => {
    if (!window.ethereum || !web3Address) {
      alert("Please connect your wallet first.");
      return;
    }
    const currentChainHex = await window.ethereum.request({ method: "eth_chainId" });
    const currentChain = parseInt(currentChainHex, 16);
    setWeb3ChainId(currentChain);
    if (currentChain !== ARC_TESTNET_CHAIN_ID_DEC) {
      addLog("warning", `Wallet on chain ${currentChain}, expected ${ARC_TESTNET_CHAIN_ID_DEC}. Attempting switch...`);
      await switchNetworkToArc();
      const recheckHex = await window.ethereum.request({ method: "eth_chainId" });
      if (parseInt(recheckHex, 16) !== ARC_TESTNET_CHAIN_ID_DEC) {
        addLog("error", "Wallet still not on Arc Testnet. Aborting deploy.");
        return;
      }
    }
    setIsDeployingContract(true);
    addLog("info", "Initiating contract deployment transaction on Arc Testnet...");
    try {
      const txHash = await window.ethereum.request({
        method: "eth_sendTransaction",
        params: [{
          from: web3Address,
          data: REGISTRY_BYTECODE,
          maxFeePerGas: "0x9502f9000", // 40 gwei — above Arc's 20 gwei floor
          maxPriorityFeePerGas: "0x77359400", // 2 gwei
        }],
      });
      addLog("info", `Deploy tx sent: ${txHash.substring(0, 16)}... awaiting confirmation...`);

      let receipt = null;
      let retries = 0;
      while (!receipt && retries < 30) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        try {
          receipt = await window.ethereum.request({
            method: "eth_getTransactionReceipt",
            params: [txHash],
          });
        } catch (e) {}
        retries++;
      }

      if (receipt && receipt.contractAddress) {
        const newAddr = receipt.contractAddress;
        setContractAddress(newAddr);
        localStorage.setItem("verdaro_contract_address", newAddr);
        addLog("success", `Contract deployed! Address: ${newAddr}`);
        await fetchWeb3Balance(web3Address);
      } else if (receipt && receipt.status === "0x0") {
        throw new Error("Deploy transaction reverted on-chain.");
      } else {
        throw new Error("Timed out waiting for receipt. Check ArcScan with tx hash.");
      }
    } catch (err: any) {
      console.error(err);
      const raw = String(err?.message || err || "Unknown error");
      let friendly = raw;
      if (raw.toLowerCase().includes("invalid chain id")) {
        friendly = "Invalid chain ID — MetaMask has a stale Arc Testnet entry. Open MetaMask → Settings → Networks → delete 'Arc Testnet', then reconnect.";
      } else if (raw.toLowerCase().includes("user denied") || raw.toLowerCase().includes("user rejected")) {
        friendly = "You rejected the transaction in MetaMask.";
      } else if (raw.toLowerCase().includes("insufficient funds")) {
        friendly = "Insufficient USDC on Arc Testnet. Claim from the faucet first.";
      }
      addLog("error", `Deployment failed: ${friendly}`);
    } finally {
      setIsDeployingContract(false);
    }
  };

  const handleStartFlow = async () => {
    const { crop, location, coordinates, practices, estimatedCo2, shadeMatch } = selectedEvidence;
    const confidenceVal = Math.round(parseFloat(shadeMatch) * 100);

    setFlowState("submitting");
    setLogs([]);
    setCurrentTxHash("");

    addLog("info", `Starting submission flow for: ${location} (${crop})`);
    
    if (walletMode === "web3" && contractAddress) {
      try {
        const chainHex = await window.ethereum.request({ method: "eth_chainId" });
        if (parseInt(chainHex, 16) !== ARC_TESTNET_CHAIN_ID_DEC) {
          addLog("warning", "Wallet not on Arc Testnet. Switching...");
          await switchNetworkToArc();
          const recheck = await window.ethereum.request({ method: "eth_chainId" });
          if (parseInt(recheck, 16) !== ARC_TESTNET_CHAIN_ID_DEC) {
            throw new Error("Wallet must be on Arc Testnet.");
          }
        }

        addLog("info", "Preparing on-chain submission transaction...");
        const { encodeFunctionData } = await import("viem");
        const txData = encodeFunctionData({
          abi: REGISTRY_ABI,
          functionName: "submitEvidence",
          args: [crop, location, "ipfs://QmVerdaroEvidenceHashMock1247"],
        });

        const txHash = await window.ethereum.request({
          method: "eth_sendTransaction",
          params: [{
            from: web3Address,
            to: contractAddress,
            data: txData,
            maxFeePerGas: "0x9502f9000",
            maxPriorityFeePerGas: "0x77359400",
          }],
        });

        setCurrentTxHash(txHash);
        addLog("info", `Submission tx broadcasted to Arc: ${txHash.substring(0, 16)}...`);
        addLog("info", "Awaiting block confirmation...");

        let receipt = null;
        let retries = 0;
        while (!receipt && retries < 15) {
          await new Promise((resolve) => setTimeout(resolve, 800));
          try {
            receipt = await window.ethereum.request({
              method: "eth_getTransactionReceipt",
              params: [txHash],
            });
          } catch (e) {}
          retries++;
        }

        if (receipt && receipt.status === "0x1") {
          addLog("success", `Submission confirmed on chain in block ${parseInt(receipt.blockNumber, 16)}!`);

          // Extract submission id from FarmSubmitted event (topic[1] = indexed id)
          const FARM_SUBMITTED_TOPIC = "0xc306e53d3796ddeb4464afac59db695e2f1dd6a9f15f108da65ba7d7043857ba";
          const submittedLog = (receipt.logs || []).find(
            (l: any) => l.topics && l.topics[0]?.toLowerCase() === FARM_SUBMITTED_TOPIC
          );
          if (!submittedLog) {
            throw new Error("FarmSubmitted event not found in receipt.");
          }
          const submissionId = BigInt(submittedLog.topics[1]);
          addLog("info", `Submission ID: ${submissionId.toString()}`);

          setFlowState("verifying");
          await runVerifierSimulation(crop, coordinates, practices, confidenceVal, estimatedCo2);

          setFlowState("settling");
          addLog("info", "Verifier Agent signing verification call...");

          const payoutAmountWei = 24000000n; // 24 USDC (6 decimals)

          // Check contract USDC pool balance & verifier allowance
          const paddedAddr = web3Address.toLowerCase().replace(/^0x/, "").padStart(64, "0");
          const paddedSpender = contractAddress.toLowerCase().replace(/^0x/, "").padStart(64, "0");
          const poolBalData = "0x70a08231" + contractAddress.toLowerCase().replace(/^0x/, "").padStart(64, "0");
          let poolBal = 0n;
          try {
            const res = await window.ethereum.request({
              method: "eth_call",
              params: [{ to: USDC_ARC_TESTNET, data: poolBalData }, "latest"],
            });
            if (res && res !== "0x") poolBal = BigInt(res);
          } catch (e) {}

          if (poolBal < payoutAmountWei) {
            const allowanceData = "0xdd62ed3e" + paddedAddr + paddedSpender;
            let allowance = 0n;
            try {
              const res = await window.ethereum.request({
                method: "eth_call",
                params: [{ to: USDC_ARC_TESTNET, data: allowanceData }, "latest"],
              });
              if (res && res !== "0x") allowance = BigInt(res);
            } catch (e) {}

            if (allowance < payoutAmountWei) {
              addLog("info", "USDC Allowance insufficient for settlement. Requesting USDC approval...");
              const approveData = encodeFunctionData({
                abi: USDC_ABI,
                functionName: "approve",
                args: [contractAddress as `0x${string}`, 240000000n], // 240 USDC
              });

              const approveTxHash = await window.ethereum.request({
                method: "eth_sendTransaction",
                params: [{
                  from: web3Address,
                  to: USDC_ARC_TESTNET,
                  data: approveData,
                  maxFeePerGas: "0x9502f9000",
                  maxPriorityFeePerGas: "0x77359400",
                }],
              });

              addLog("info", `Approve tx sent: ${approveTxHash.substring(0, 16)}... awaiting confirmation...`);
              let appReceipt = null;
              let aRetries = 0;
              while (!appReceipt && aRetries < 20) {
                await new Promise((resolve) => setTimeout(resolve, 800));
                try {
                  appReceipt = await window.ethereum.request({
                    method: "eth_getTransactionReceipt",
                    params: [approveTxHash],
                  });
                } catch (e) {}
                aRetries++;
              }
              if (appReceipt && appReceipt.status === "0x1") {
                addLog("success", "USDC spending approved on-chain!");
              } else {
                throw new Error("USDC approval transaction failed.");
              }
            }
          } else {
            addLog("info", "Contract pool holds sufficient USDC balance for automatic settlement.");
          }

          const verifyData = encodeFunctionData({
            abi: REGISTRY_ABI,
            functionName: "verifySubmission",
            args: [submissionId, true, BigInt(confidenceVal), payoutAmountWei],
          });

          const verifyTxHash = await window.ethereum.request({
            method: "eth_sendTransaction",
            params: [{
              from: web3Address,
              to: contractAddress,
              data: verifyData,
              maxFeePerGas: "0x9502f9000",
              maxPriorityFeePerGas: "0x77359400",
            }],
          });

          addLog("info", `Verification tx sent: ${verifyTxHash.substring(0, 16)}...`);
          
          let verifyReceipt = null;
          let vRetries = 0;
          while (!verifyReceipt && vRetries < 20) {
            await new Promise((resolve) => setTimeout(resolve, 800));
            try {
              verifyReceipt = await window.ethereum.request({
                method: "eth_getTransactionReceipt",
                params: [verifyTxHash],
              });
            } catch (e) {}
            vRetries++;
          }

          if (verifyReceipt && verifyReceipt.status === "0x1") {
            addLog("success", "Verification & USDC Payout settled on-chain!");
            setFlowState("completed");
            await fetchWeb3Balance(web3Address);

            const finalEntry = {
              id: Math.random().toString(36).substring(7),
              farmName: location,
              farmId: "FARM-VN-" + Math.floor(1000 + Math.random() * 9000),
              location: coordinates,
              crop,
              practice: practices.join(" · "),
              co2e: estimatedCo2,
              agent: "CoffeeVerifier-v2",
              confidence: shadeMatch,
              settled: "24.00 USDC",
              txHash: verifyTxHash.substring(0, 8) + "…" + verifyTxHash.substring(verifyTxHash.length - 4),
              explorerUrl: `${ARC_TESTNET_EXPLORER}/tx/${verifyTxHash}`,
            };
            setActiveLedgerEntry(finalEntry);
            saveLedgerEntry(finalEntry);
          } else {
            throw new Error("Verification transaction failed.");
          }
        } else {
          throw new Error("Submission transaction reverted.");
        }
      } catch (err: any) {
        console.error(err);
        addLog("error", `Transaction failed: ${err.message || "Rejected"}`);
        setFlowState("failed");
      }
    } else {
      // Mock Simulation Mode
      try {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        const mockTx = "0x8f2c" + Math.random().toString(16).substring(2, 10) + "4b19";
        setCurrentTxHash(mockTx);
        addLog("success", `Evidence recorded to mock ledger. Tx: ${formatAddress(mockTx)}`);
        addLog("info", "USDC Escrow funded: 24.00 USDC locked in job contract (ERC-8183)");

        setFlowState("verifying");
        await runVerifierSimulation(crop, coordinates, practices, confidenceVal, estimatedCo2);

        setFlowState("settling");
        addLog("info", "Releasing escrow funds via BFT contract resolution...");
        await new Promise((resolve) => setTimeout(resolve, 1500));

        setFlowState("completed");
        const newBal = (parseFloat(mockBalance) + 24.0).toFixed(2);
        setMockBalance(newBal);
        localStorage.setItem("verdaro_mock_balance", newBal);

        addLog("success", `Escrow released! +24.00 USDC credited to ${formatAddress(mockWalletAddress)}`);
        addLog("success", `USDC Gas fee: 0.0021 USDC (paid on Arc testnet)`);

        const finalEntry = {
          id: Math.random().toString(36).substring(7),
          farmName: location,
          farmId: "FARM-VN-" + Math.floor(1000 + Math.random() * 9000),
          location: coordinates,
          crop,
          practice: practices.join(" · "),
          co2e: estimatedCo2,
          agent: "CoffeeVerifier-v2",
          confidence: shadeMatch,
          settled: "24.00 USDC",
          txHash: mockTx.substring(0, 6) + "…" + mockTx.substring(mockTx.length - 4),
          explorerUrl: `${ARC_TESTNET_EXPLORER}/tx/${mockTx}`,
        };
        setActiveLedgerEntry(finalEntry);
        saveLedgerEntry(finalEntry);
      } catch (err) {
        addLog("error", "Simulation interrupted.");
        setFlowState("failed");
      }
    }
  };

  const runVerifierSimulation = async (
    crop: string,
    coordinates: string,
    practices: string[],
    confidence: number,
    co2: string
  ) => {
    addLog("agent", `Agent CoffeeVerifier-v2 registered under ERC-8004 claimed job.`);
    addLog("agent", `Agent Reputation: 98.4. Stake: 250 USDC.`);
    await new Promise((resolve) => setTimeout(resolve, 1200));

    addLog("agent", `Analyzing uploaded imagery for crop practices: [${practices.join(", ")}]`);
    await new Promise((resolve) => setTimeout(resolve, 1500));

    addLog("info", `Querying Sentinel-2 Satellite coordinates: ${coordinates} for NDWI/NDVI indexes...`);
    await new Promise((resolve) => setTimeout(resolve, 1500));

    addLog("info", "Verifying historic meteorological compliance...");
    await new Promise((resolve) => setTimeout(resolve, 1200));

    addLog("agent", `Analysis complete. Practice confidence score: ${(confidence / 100).toFixed(1)}%`);
    addLog("agent", `Practice verification result: APPROVED (CO2e estimated: ${co2})`);
    await new Promise((resolve) => setTimeout(resolve, 800));
  };

  const saveLedgerEntry = (entry: any) => {
    const updated = [entry, ...localLedger].slice(0, 10);
    setLocalLedger(updated);
    localStorage.setItem("verdaro_local_ledger", JSON.stringify(updated));
  };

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

          <div className="mb-12">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="font-mono text-xs uppercase tracking-[0.2em] text-cherry bg-cherry/10 px-3 py-1 rounded-full">
                  Arc Testnet Live Portal
                </span>
                <h1 className="font-display text-display-md text-ink mt-3">
                  Verdaro Settlement Portal
                </h1>
              </div>

              <div className="flex rounded-full bg-bone/80 p-1 border border-ink/8">
                <button
                  onClick={() => setWalletMode("mock")}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full font-mono text-xs uppercase tracking-wider transition-colors ${
                    walletMode === "mock" ? "bg-field text-paper" : "text-ink/60 hover:text-ink"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Simulation Mode
                </button>
                <button
                  onClick={() => {
                    setWalletMode("web3");
                    handleConnectWeb3();
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full font-mono text-xs uppercase tracking-wider transition-colors ${
                    walletMode === "web3" ? "bg-field text-paper" : "text-ink/60 hover:text-ink"
                  }`}
                >
                  <Wallet className="w-3.5 h-3.5" />
                  Web3 Wallet Mode
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-xl border border-ink/10 bg-bone/50 p-6">
                <h2 className="font-display text-xl text-ink mb-4 flex items-center gap-2">
                  <Wallet className="w-5 h-5 text-field" />
                  Your Onboarding Wallet
                </h2>

                {walletMode === "mock" ? (
                  !isMockWalletSetup ? (
                    <form onSubmit={handleSetupMockWallet} className="space-y-4">
                      <p className="font-sans text-xs text-ink/60">
                        Input your email to simulate Circle&apos;s email-onboarded Wallet flow.
                      </p>
                      <div>
                        <label className="block font-mono text-[0.65rem] uppercase tracking-wider text-ink/50 mb-1">
                          Email Address
                        </label>
                        <input
                          type="email"
                          required
                          value={mockEmail}
                          onChange={(e) => setMockEmail(e.target.value)}
                          placeholder="farmer@daklak-coop.vn"
                          className="w-full bg-paper border border-ink/20 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-field"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full bg-field hover:bg-field-dark text-paper text-xs uppercase tracking-widest font-mono py-2.5 rounded-md transition-colors"
                      >
                        Create Email Wallet
                      </button>
                    </form>
                  ) : (
                    <div className="space-y-4 font-mono text-xs">
                      <div className="flex justify-between border-b border-ink/5 pb-2">
                        <span className="text-ink/50">Email</span>
                        <span className="text-ink font-semibold">{mockEmail}</span>
                      </div>
                      <div className="flex justify-between border-b border-ink/5 pb-2">
                        <span className="text-ink/50">Simulated Address</span>
                        <span className="text-ink text-[11px] font-semibold">{formatAddress(mockWalletAddress)}</span>
                      </div>
                      <div className="flex justify-between border-b border-ink/5 pb-2">
                        <span className="text-ink/50">Mock Balance</span>
                        <span className="text-field font-bold">{mockBalance} USDC</span>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={handleClaimFaucetMock}
                          className="flex-1 bg-bone border border-ink/20 hover:bg-ink/5 text-ink text-[10px] uppercase py-1.5 rounded transition-colors text-center"
                        >
                          Claim +50 USDC
                        </button>
                        <button
                          onClick={resetMockWallet}
                          className="px-2 border border-cherry/20 text-cherry hover:bg-cherry/5 rounded"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )
                ) : (
                  <div className="space-y-4">
                    {!web3Address ? (
                      <button
                        onClick={handleConnectWeb3}
                        disabled={isWeb3Connecting}
                        className="w-full bg-field hover:bg-field-dark text-paper text-xs uppercase tracking-widest font-mono py-2.5 rounded-md transition-colors flex items-center justify-center gap-2"
                      >
                        {isWeb3Connecting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Wallet className="w-4 h-4" />
                        )}
                        Connect MetaMask / Rabby
                      </button>
                    ) : (
                      <div className="space-y-4 font-mono text-xs">
                        <div className="flex justify-between border-b border-ink/5 pb-2">
                          <span className="text-ink/50">Connected Address</span>
                          <span className="text-ink text-[11px] font-semibold">{formatAddress(web3Address)}</span>
                        </div>
                        <div className="flex justify-between border-b border-ink/5 pb-2 items-center">
                          <span className="text-ink/50">Arc Network Balance</span>
                          <div className="flex items-center gap-2">
                            <span className="text-field font-bold">{web3Balance} USDC</span>
                            <button
                              onClick={() => web3Address && fetchWeb3Balance(web3Address)}
                              title="Refresh balance"
                              className="text-ink/40 hover:text-field transition-colors"
                            >
                              <RotateCcw className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <div className="flex justify-between border-b border-ink/5 pb-2 items-center">
                          <span className="text-ink/50">Switch Chain</span>
                          <button
                            onClick={switchNetworkToArc}
                            className="bg-paper border border-ink/10 rounded px-2 py-0.5 text-[9px] hover:bg-ink/5"
                          >
                            Arc Testnet (ID: {ARC_TESTNET_CHAIN_ID_DEC})
                          </button>
                        </div>
                        <button
                          onClick={() => setWeb3Address("")}
                          className="w-full border border-cherry/20 text-cherry hover:bg-cherry/5 text-[10px] uppercase py-1.5 rounded transition-colors text-center"
                        >
                          Disconnect Wallet
                        </button>
                      </div>
                    )}

                    {web3Error && (
                      <div className="mt-3 p-3 bg-cherry/10 text-cherry rounded-md flex items-start gap-2 text-xs">
                        <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                        <span>{web3Error}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {walletMode === "web3" && web3Address && (
                <div className="rounded-xl border border-ink/10 bg-bone/50 p-6">
                  <h2 className="font-display text-xl text-ink mb-2 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-field" />
                    Registry Contract Config
                  </h2>
                  <p className="font-sans text-xs text-ink/60 mb-4">
                    Deploy your own registry contract on Arc Testnet to submit transactions.
                  </p>

                  {!contractAddress ? (
                    <button
                      onClick={handleDeployContract}
                      disabled={isDeployingContract}
                      className="w-full bg-field hover:bg-field-dark text-paper text-xs uppercase tracking-widest font-mono py-2.5 rounded-md transition-colors flex items-center justify-center gap-2"
                    >
                      {isDeployingContract ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Globe className="w-4 h-4" />
                      )}
                      Deploy Registry Contract
                    </button>
                  ) : (
                    <div className="space-y-4 font-mono text-xs">
                      <div className="flex justify-between items-center border-b border-ink/5 pb-2">
                        <span className="text-ink/50">Contract Address</span>
                        <a
                          href={`${ARC_TESTNET_EXPLORER}/address/${contractAddress}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-field font-semibold flex items-center gap-1 hover:underline"
                        >
                          {formatAddress(contractAddress)}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      <button
                        onClick={() => {
                          localStorage.removeItem("verdaro_contract_address");
                          setContractAddress("");
                        }}
                        className="w-full border border-cherry/20 text-cherry hover:bg-cherry/5 text-[10px] uppercase py-1.5 rounded transition-colors text-center"
                      >
                        Clear Contract Config
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="rounded-xl border border-ink/10 bg-bone/70 p-6">
                <h2 className="font-display text-xl text-ink mb-4 flex items-center gap-2">
                  <Sprout className="w-5 h-5 text-field" />
                  Farm Sustainability Evidence
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="block font-mono text-[0.65rem] uppercase tracking-wider text-ink/50 mb-1">
                      Load Sample Evidence
                    </label>
                    <select
                      onChange={(e) => {
                        const template = SAMPLE_EVIDENCES.find((item) => item.id === e.target.value);
                        if (template) setSelectedEvidence(template);
                      }}
                      className="w-full bg-paper border border-ink/20 rounded-md px-3 py-2 text-xs focus:outline-none focus:border-field"
                    >
                      {SAMPLE_EVIDENCES.map((e) => (
                        <option key={e.id} value={e.id}>
                          {e.name} ({e.crop})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="bg-paper/50 rounded-md p-3 font-sans text-xs space-y-2 border border-ink/5">
                    <div className="flex justify-between">
                      <span className="text-ink/50">Location:</span>
                      <span className="text-ink font-medium">{selectedEvidence.location}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink/50">Coordinates:</span>
                      <span className="text-ink font-medium">{selectedEvidence.coordinates}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink/50">Crop type:</span>
                      <span className="text-ink font-medium">{selectedEvidence.crop}</span>
                    </div>
                    <div>
                      <span className="text-ink/50">Evidence practices:</span>
                      <div className="flex flex-wrap gap-1.5 mt-1">
                        {selectedEvidence.practices.map((p) => (
                          <span key={p} className="bg-bone text-field px-1.5 py-0.5 rounded text-[10px] uppercase font-mono tracking-wider">
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[0.65rem] uppercase tracking-wider text-ink/50 mb-1">
                      Evidence Image
                    </label>
                    <div className="relative border-2 border-dashed border-ink/15 hover:border-field/40 rounded-lg overflow-hidden h-32 flex items-center justify-center bg-paper/30">
                      <img
                        src={selectedEvidence.imageUrl}
                        alt="Evidence preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  <button
                    onClick={handleStartFlow}
                    disabled={
                      (flowState !== "idle" &&
                      flowState !== "completed" &&
                      flowState !== "failed") ||
                      (walletMode === "mock" && !isMockWalletSetup) ||
                      (walletMode === "web3" && (!web3Address || !contractAddress))
                    }
                    className="w-full bg-field hover:bg-field-dark disabled:bg-ink/10 disabled:text-ink/35 text-paper text-xs uppercase tracking-widest font-mono py-3 rounded-md transition-all flex items-center justify-center gap-2"
                  >
                    {flowState === "submitting" || flowState === "verifying" || flowState === "settling" ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Processing Flow...
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        Submit &amp; Settle Payout
                      </>
                    )}
                  </button>

                  {walletMode === "mock" && !isMockWalletSetup && (
                    <p className="text-[10px] text-cherry font-mono text-center">
                      * Initialize mock wallet above to enable verification
                    </p>
                  )}
                  {walletMode === "web3" && !web3Address && (
                    <p className="text-[10px] text-cherry font-mono text-center">
                      * Connect wallet to Arc Testnet to submit transactions
                    </p>
                  )}
                  {walletMode === "web3" && web3Address && !contractAddress && (
                    <p className="text-[10px] text-cherry font-mono text-center">
                      * Deploy a contract above to interact on-chain
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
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
                    <p className="text-paper/30 italic">Console idle. Configure wallet and click submit to trigger agentic workflow...</p>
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
                    <span>Transaction Hash:</span>
                    <a
                      href={`${ARC_TESTNET_EXPLORER}/tx/${currentTxHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-teal-400 hover:underline flex items-center gap-1"
                    >
                      {currentTxHash}
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}
              </div>

              <AnimatePresence>
                {flowState === "completed" && activeLedgerEntry && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    className="rounded-xl border border-field/30 bg-field/5 p-6"
                  >
                    <h3 className="font-display text-lg text-ink mb-3 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-field" />
                      Payout Settled Successfully!
                    </h3>
                    <p className="font-sans text-xs text-ink/70 leading-relaxed mb-4">
                      The sustainability evidence has been verified by the Crop AI Agent, and settlement has been executed directly into the farmer&apos;s wallet.
                    </p>

                    <div className="grid grid-cols-2 gap-4 bg-bone/40 p-4 rounded-lg font-mono text-xs border border-ink/5">
                      <div>
                        <span className="text-ink/40 block text-[10px] uppercase">CO2e Saved</span>
                        <span className="text-ink font-semibold">{activeLedgerEntry.co2e}</span>
                      </div>
                      <div>
                        <span className="text-ink/40 block text-[10px] uppercase">Confidence</span>
                        <span className="text-field font-bold">{activeLedgerEntry.confidence}</span>
                      </div>
                      <div>
                        <span className="text-ink/40 block text-[10px] uppercase">payout (USDC)</span>
                        <span className="text-field font-bold text-sm">{activeLedgerEntry.settled}</span>
                      </div>
                      <div>
                        <span className="text-ink/40 block text-[10px] uppercase">Arc Explorer</span>
                        <a
                          href={activeLedgerEntry.explorerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-ink underline hover:text-field flex items-center gap-1 font-semibold"
                        >
                          Verify on ArcScan
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="rounded-xl border border-ink/10 bg-bone/30 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-xl text-ink">
                    Local Session Ledger
                  </h2>
                  {localLedger.length > 0 && (
                    <button
                      onClick={() => {
                        localStorage.removeItem("verdaro_local_ledger");
                        setLocalLedger([]);
                      }}
                      className="font-mono text-[9px] uppercase tracking-wider text-cherry hover:underline"
                    >
                      Clear ledger logs
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  {localLedger.length === 0 ? (
                    <p className="font-sans text-xs text-ink/50 italic text-center py-6">
                      No transactions recorded in this session.
                    </p>
                  ) : (
                    localLedger.map((entry) => (
                      <div
                        key={entry.id}
                        className="bg-bone/85 border border-ink/8 rounded-lg p-4 font-mono text-xs flex justify-between items-center hover:border-field/25 transition-colors"
                      >
                        <div>
                          <div className="font-display italic text-sm text-ink leading-tight">
                            {entry.farmName}
                          </div>
                          <div className="text-[10px] text-ink/50 mt-1 flex flex-wrap gap-1">
                            <span>{entry.crop}</span> ·
                            <span>{entry.co2e} CO2e</span> ·
                            <span>Conf: {entry.confidence}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-field font-bold block">{entry.settled}</span>
                          <a
                            href={entry.explorerUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[10px] text-ink/40 hover:underline flex items-center gap-0.5 mt-1 justify-end"
                          >
                            {entry.txHash}
                            <ExternalLink className="w-2.5 h-2.5" />
                          </a>
                        </div>
                      </div>
                    ))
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
