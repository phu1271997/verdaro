import { createPublicClient, defineChain, http, isAddress, zeroAddress } from "viem";

export const ARC_USDC = "0x3600000000000000000000000000000000000000" as const;
export const ARC_EXPLORER = "https://explorer.arc.io";
export const USDC_DECIMALS = 6;

export const arcMainnet = defineChain({
  id: 5042,
  name: "Arc Mainnet",
  nativeCurrency: { name: "USD Coin", symbol: "USDC", decimals: 18 },
  rpcUrls: { default: { http: ["https://rpc.mainnet.arc.io"] } },
  blockExplorers: { default: { name: "Arc Explorer", url: ARC_EXPLORER } },
});

export const arcClient = createPublicClient({ chain: arcMainnet, transport: http() });

const configuredAddress = process.env.NEXT_PUBLIC_ARC_REGISTRY_ADDRESS;
export const registry = configuredAddress && isAddress(configuredAddress) && configuredAddress !== zeroAddress
  ? configuredAddress
  : undefined;
