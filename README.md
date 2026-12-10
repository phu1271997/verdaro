# Verdaro

**Real-world farm payments on Arc Mainnet.**

Verdaro is an independent dapp for documenting changes in farm practice and paying smallholder farmers in USDC after review. The pilot is designed for coffee-growing communities in Vietnam.

- [Production website](https://verdaro-arc.vercel.app/) · [Settlement workspace](https://verdaro-arc.vercel.app/launch) · [Whitepaper](https://verdaro.gitbook.io/verdaro-docs/)
- [Project brief](PROJECT.md) · [Arc Mainnet registry](https://explorer.arc.io/address/0xd898EF839DE88dE38113f0560F8fEBEff73D09c8) · [Deployment transaction](https://explorer.arc.io/tx/0x609e9bfd47789c7759dbdf8371f727d02615acc69a248322e5acbfb980b827ee)

## How it works

1. **Record.** The farmer selects a crop, growing area, and practice. They add a date, photo, and optional notes for each milestone on the same plot: before the change, after it, and at follow-up. The browser stores the draft locally and hashes each photo on the device. The farmer downloads the JSON, signs a submission on Arc, and shares the JSON and original photos privately.
2. **Review.** The reviewer opens the submission in the workspace, checks the exported record against its Arc fingerprint, and compares the original photos across the three milestones. An authorized verifier can approve a matched record or reject it. The workspace also supports reviewing earlier single-photo records.
3. **Settle.** Approval pays the farmer’s wallet from the registry’s funded USDC pool in the same transaction. Both approval and rejection close the submission. The workspace displays the decision, reviewer, and amount paid.

The registry records the farmer wallet, crop and region IDs, a SHA-256 fingerprint of the completed record, the registration time, and the final decision and payout. Original photos, reported dates, practice, and notes are shared privately with the reviewer. The workspace supports preparing, exporting, and checking season records without a wallet or while the registry is paused.

## Run locally

Requirements are Node.js 20.9 or later and npm. Solidity tests also use Foundry.

```sh
npm ci
cp -n .env.example .env.local
npm run dev
```

Open the [local landing page](http://localhost:3000/) or the [workspace](http://localhost:3000/launch). To connect the workspace to Arc, set `NEXT_PUBLIC_ARC_REGISTRY_ADDRESS` in `.env.local` to the verified registry address above and restart the dev server. With a blank address, you can still create and check records locally. A compatible browser wallet is required to sign transactions.

### Checks

```sh
npm run lint
npm run build
forge test
```

## Production deployment

The production frontend is hosted on Vercel and uses VerdaroRegistry v2, deployed at Arc Mainnet block `35476199`. On Vercel, set `NEXT_PUBLIC_ARC_REGISTRY_ADDRESS` for the Production environment before building. Next.js includes the address in the client bundle at build time.

Arc documents the [network parameters](https://docs.arc.io/arc/references/connect-to-arc) and [USDC contract address](https://docs.arc.io/arc/references/contract-addresses).

| Setting | Value |
| --- | --- |
| Chain ID | `5042` |
| RPC | `https://rpc.mainnet.arc.io` |
| Explorer | `https://explorer.arc.io` |
| USDC ERC-20 interface | `0x3600000000000000000000000000000000000000` |
| USDC units | 18 decimals for native gas, 6 decimals for ERC-20 amounts |
| Pilot cap | 12 USDC per submission (`12000000` in ERC-20 units) |

### Deploy a new registry

Use a funded, encrypted Foundry keystore called `verdaro-deployer` or adapt the command for your hardware wallet. The deployment signer pays gas. The constructor assigns the admin and verifier roles using `VERDARO_ADMIN` and `VERDARO_VERIFIER`. Set both environment variables to the intended public addresses before running the commands.

```sh
ARC_RPC=https://rpc.mainnet.arc.io
ARC_USDC=0x3600000000000000000000000000000000000000
: "${VERDARO_ADMIN:?Set the registry admin address}"
: "${VERDARO_VERIFIER:?Set the initial verifier address}"

test "$(cast chain-id --rpc-url "$ARC_RPC")" = 5042 || exit 1
test "$(cast call "$ARC_USDC" 'decimals()(uint8)' --rpc-url "$ARC_RPC")" = 6 || exit 1
forge test
forge create contracts/VerdaroRegistry.sol:VerdaroRegistry \
  --rpc-url "$ARC_RPC" --account verdaro-deployer --broadcast \
  --constructor-args "$ARC_USDC" "$VERDARO_ADMIN" "$VERDARO_VERIFIER" 12000000
```

Confirm the receipt and compare `VERSION()`, `usdc()`, `owner()`, `verifiers(address)`, `maxPayout()`, and `paused()` against the deployment settings. A new registry starts paused with an empty pool. The admin can activate it via `setPaused(false)` once the pilot is ready. Approved payments require a funded pool. The admin can update verifier permissions, recover pool funds while paused, and transfer ownership in two steps.
