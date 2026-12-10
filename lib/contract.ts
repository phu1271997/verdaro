import { parseAbi } from "viem";

export const REGISTRY_ABI = parseAbi([
  "function VERSION() view returns (uint256)",
  "function usdc() view returns (address)",
  "function owner() view returns (address)",
  "function paused() view returns (bool)",
  "function maxPayout() view returns (uint256)",
  "function verifiers(address account) view returns (bool)",
  "function nextSubmissionId() view returns (uint256)",
  "function submissions(uint256 id) view returns (address farmer, address verifier, bytes32 evidenceHash, uint64 submittedAt, uint16 confidenceBps, uint8 crop, uint8 region, uint8 status, uint256 payout)",
  "function recentSubmissions(uint256 before, uint256 limit) view returns ((address farmer, address verifier, bytes32 evidenceHash, uint64 submittedAt, uint16 confidenceBps, uint8 crop, uint8 region, uint8 status, uint256 payout)[] page)",
  "function submitEvidence(uint8 crop, uint8 region, bytes32 evidenceHash) returns (uint256)",
  "function verifySubmission(uint256 id, bool approve, uint16 confidenceBps, uint256 payout)",
  "error Unauthorized()",
  "error InvalidInput()",
  "error RegistryPaused()",
  "error AlreadySubmitted()",
  "error SubmissionClosed()",
  "error TransferFailed()",
]);

export const USDC_ABI = parseAbi([
  "function decimals() view returns (uint8)",
  "function balanceOf(address account) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
]);
