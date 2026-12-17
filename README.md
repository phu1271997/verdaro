# Verdaro

Verdaro gives Vietnamese coffee lots a traceable passport and gives buyers a way to escrow a per-kilogram USDC premium on Arc Mainnet. The interactive demo includes 20 synthetic source plots, three coffee lots, and simulated orders for a cooperative in Đắk Lắk. [Verdaro website](https://verdaro-arc.vercel.app/) · [Workspace](https://verdaro-arc.vercel.app/launch) · [Whitepaper](https://verdaro-arc.vercel.app/whitepaper) · [Arc Mainnet escrow](https://verdaro-arc.vercel.app/escrow)

## Run the demo

```sh
npm ci
cp -n .env.example .env.local
npm run dev
```

1. In **Cooperative** at `/cooperative`, register a source plot using the coordinate grid or latitude and longitude fields. Record the crop, area, and available legality and land-use evidence references. Create a lot from its source plots, and record handovers from the farmer to the cooperative and then to the exporter.
2. In **Buyer** at `/buyer`, set a grade, quantity, delivery window, and USDC premium per kilogram. The cooperative can accept the demo order and mark a matching lot delivered within the window. Demo updates use browser storage, so both views share the same records in the same browser.
3. In **Buyer**, open the delivered order, check the linked lot and evidence, then confirm the actual accepted weight. The simulator pays the approved premium minus a 2.5% fee and refunds the rest to the buyer. The funded seed order `DEMO-101` is already delivered for a quick test.
4. Open `/passport/DL-2601` or a lot’s passport to view its broad origin, harvest, and custody handovers. A QR code contains the public snapshot URL. Copy or scan the complete link to open a browser-created snapshot on another device.

The public snapshot omits exact geolocation, evidence references, custody document IDs, and farmer identity. The link carries a SHA-256 commitment to the public fields and a salted digest of the private evidence. A share link carries the demo status at export time. The demo uses synthetic records, local storage and simulated USDC.

### EUDR export

The buyer can download a data package in CSV or JSON. It includes country of production, lot mass and grade, the harvest window, plot geolocation, custody IDs, and legality and land-use evidence references. The JSON also includes the salt and evidence digest used to verify the passport commitment. Keep exports with the parties performing due diligence.

The checklist checks the presence of evidence references. Operators assess legality and deforestation risk and make any required filing in their own systems. Plots over 4 hectares need a polygon in the demo checklist. The European Commission lists 30 December 2026 as the application date for large and medium operators and traders. [EUDR overview](https://environment.ec.europa.eu/topics/forests/eu-deforestation-regulation-eudr_en) · [Regulation and Article 9](https://eur-lex.europa.eu/eli/reg/2023/1115/2025-12-26/eng)

## Escrow contract

`contracts/VerdaroLotEscrow.sol` escrows the premium only. It accepts whole kilograms and premium rates in 6-decimal USDC units.

- The buyer funds an order for a designated cooperative. That cooperative can accept and then submit the delivered weight and passport hash during the delivery window.
- The buyer can approve up to the delivered weight. The contract deducts the platform fee from the approved premium, pays the cooperative, and returns the shortfall to the buyer. The fee rate is immutable and capped at 500 basis points.
- The buyer can cancel before acceptance or refund an unsuccessful verification. Either party can claim a full refund after expiry. Once delivery is recorded, the buyer has until seven days after the delivery window closes to review it.
- The contract emits events for funding, acceptance, passport anchoring, settlement and refunds.

## Arc Mainnet deployment

The production build enables the wallet interface at `/escrow` through `NEXT_PUBLIC_ARC_LOT_ESCROW_ADDRESS`. It checks the configured USDC token and fee cap before sending. Preview and local builds use demo mode when that variable is empty. When a public passport URL includes the relevant Arc order ID as `?order=<id>` before the snapshot fragment, the viewer checks the commitment against that order and reads its premium status.

| Setting | Public reference |
| --- | --- |
| Arc Mainnet chain ID | `5042` |
| RPC | `https://rpc.mainnet.arc.io` |
| USDC ERC-20 address | `0x3600000000000000000000000000000000000000` |
| USDC settlement decimals | 6 |
| Escrow contract | [`0x06E1000f17ed4df83940A0b403D69D292188F2b0`](https://explorer.arc.io/address/0x06E1000f17ed4df83940A0b403D69D292188F2b0) |
| Platform fee | 250 basis points (2.5%) of the approved premium |
| Fee recipient | `0x21bF8397F10B74D9A7C13b41Ed80D3A0B9A1aBfc` |
| Deployment | [Block 36,687,368](https://explorer.arc.io/tx/0x1aeedbd66bc292855ddc0d9f5f70c8e80a62c536aacf7adcae71e59f858ea662) |

The repository contains the legacy VerdaroRegistry v2 Solidity source and tests. Its existing pool was empty when checked for this preview. Check the live balance and `paused()` state independently before describing the legacy deployment. [Legacy registry on Arc Explorer](https://explorer.arc.io/address/0xd898EF839DE88dE38113f0560F8fEBEff73D09c8)

## Checks

```sh
npm run lint
npm run build
forge test
```

Foundry runs against local test tokens. The MVP uses browser storage and shareable snapshots. Multi-user accounts, permissioned evidence storage, authoritative public indexing and electronic filing need additional infrastructure.
