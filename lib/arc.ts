import { createPublicClient, defineChain, http, isAddress, parseAbi, zeroAddress } from "viem";

export const ARC_USDC = "0x3600000000000000000000000000000000000000" as const;
export const ARC_EXPLORER = "https://explorer.arc.io";

export const arcMainnet = defineChain({
  id: 5042,
  name: "Arc Mainnet",
  nativeCurrency: { name: "USD Coin", symbol: "USDC", decimals: 18 },
  rpcUrls: { default: { http: ["https://rpc.mainnet.arc.io"] } },
  blockExplorers: { default: { url: ARC_EXPLORER, name: "Arc Explorer" } },
});

const configuredAddress = process.env.NEXT_PUBLIC_ARC_LOT_ESCROW_ADDRESS?.trim();
export const escrowAddress = configuredAddress && isAddress(configuredAddress) && configuredAddress.toLowerCase() !== zeroAddress
  ? configuredAddress : undefined;

export const arcClient = createPublicClient({ chain: arcMainnet, transport: http() });

export const escrowAbi = parseAbi([
  "function usdc() view returns (address)",
  "function feeBps() view returns (uint16)",
  "function getOrder(uint256 orderId) view returns ((address buyer, address cooperative, uint64 quantityKg, uint128 premiumPerKg, uint64 deliveryStart, uint64 deliveryEnd, uint64 deliveredKg, uint64 approvedKg, uint8 grade, uint8 status, bytes32 passportHash))",
  "function createOrder(address cooperative, uint64 quantityKg, uint8 grade, uint64 deliveryStart, uint64 deliveryEnd, uint128 premiumPerKg) returns (uint256)",
  "function acceptOrder(uint256 orderId)",
  "function recordDelivery(uint256 orderId, uint64 deliveredKg, bytes32 passportHash)",
  "function confirmDelivery(uint256 orderId, uint64 approvedKg)",
  "function refundOrder(uint256 orderId)",
  "event OrderFunded(uint256 indexed orderId, address indexed buyer, address indexed cooperative, uint64 quantityKg, uint128 premiumPerKg, uint64 deliveryStart, uint64 deliveryEnd, uint8 grade)",
]);

export const tokenAbi = parseAbi([
  "function allowance(address owner, address spender) view returns (uint256)",
  "function approve(address spender, uint256 amount) returns (bool)",
]);

export async function loadArcOrder(id: bigint) {
  if (!escrowAddress) throw new Error("Arc escrow is disabled in this deployment.");
  const order = await arcClient.readContract({ address: escrowAddress, abi: escrowAbi, functionName: "getOrder", args: [id] });
  if (!order.status) throw new Error("This order does not exist.");
  return order;
}
