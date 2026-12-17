# Verdaro Whitepaper

Verdaro connects a coffee lot’s origin, harvest, and custody records to a buyer-funded USDC premium. A cooperative prepares a passport, the buyer checks what arrived, and the Arc Mainnet contract settles the premium for the kilograms the buyer accepts.

## Executive summary

Coffee buyers work with multiple documents that may describe a farm, a harvest, and a shipment using different identifiers. A buyer who commits a traceability premium needs to link those records to the physical lot and reconcile the amount eventually paid. Verdaro coordinates that work through a lot passport, a buyer review workflow, and an escrow contract.

The passport records where the coffee came from and how the lot moved. The buyer can review an evidence package and register the accepted weight. Arc records the order, the passport commitment presented at delivery, and the resulting settlement or refund. The base purchase price, logistics charges, and commercial terms stay in the parties’ trade agreement.

## Why buyers fund a premium

An importer, roaster, or exporter can offer an uplift for coffee that meets an agreed grade, arrives within a delivery window, and has usable source records. The buyer is paying for the shipment that meets the agreement. The cooperative can see the funded premium and record its delivery against the same order. The buyer can recover the portion attributable to kilograms it does not accept.

Verdaro collects its platform fee from the approved premium at settlement. A commercial pilot could measure the time needed to compile evidence, the share of lots with complete source records, the accepted share of delivered weight, and reconciliation time. These are proposed pilot measures.

## Participants and responsibilities

| Participant | Supplies or performs | Uses the result |
| --- | --- | --- |
| Farmer or producer | Provides the plot location, harvest records, and underlying evidence | Establishes origin when the coffee is handed over |
| Cooperative | Registers sources, builds the lot, logs handovers, and records delivery | Receives the net premium for accepted weight |
| Exporter | Provides the export handover record and links it to physical shipment identifiers | Carries the lot’s custody history into trade documentation |
| Buyer or operator | Defines quantity, grade, dates, and premium, then reviews the delivered lot | Gets the evidence export, settlement receipt, and applicable refund |
| Verdaro | Provides the workspace, passport format, and deployed escrow contract | Receives its published fee on accepted premium |

The cooperative address in an order is the party authorized to accept it and record delivery on-chain. The buyer address controls confirmation and buyer-initiated refunds. The Verdaro contract has an immutable fee recipient. Commercial roles and evidence responsibilities are agreed by the parties outside the contract.

## From plot to lot passport

1. **Register the plot.** Record coffee species, geographic coordinates, plot area, and available legality and land-use evidence references. The cooperative assigns a source plot ID. Measured coordinates should be checked against the relevant plot boundaries before use in due diligence.
2. **Build the lot.** Record its grade, net kilograms, moisture percentage, harvest start and end, and all contributing source plot IDs. A lot can combine crops of the same coffee type from several registered plots.
3. **Record custody.** The demo starts with a farmer record and adds cooperative and exporter handovers. Each handover carries a date and a private document reference. Keep the supporting documents and physical identifiers, such as sack or shipment references, with the trade record.
4. **Share and review.** Generate a QR link for the public passport. Share the private CSV or JSON evidence export with the parties conducting due diligence. Record the passport commitment alongside the delivered quantity when using live escrow.

The sample cooperative is based in Đắk Lắk, Vietnam. The workspace ships with 20 synthetic plot records, three coffee lots, and example orders. Sample passport `DL-2601` is available from the public site. [Open the sample passport](https://verdaro-arc.vercel.app/passport/DL-2601)

## Public passport and private evidence

| Surface | Fields and purpose |
| --- | --- |
| Public passport | Lot ID, broad origin, cooperative name, grade, weight, moisture, harvest dates, custody roles and dates, commitment, and stated premium status |
| Private export | Precise points or polygons, plot IDs, crop and area, legality and land-use evidence references, custody document references, and the private evidence digest |
| Arc Mainnet | Buyer and cooperative wallet addresses, order terms, delivered and accepted weights, passport commitment, order status, and settlement events |

The demo workspace stores records in the browser. A public QR link embeds a compact snapshot in the URL fragment. The snapshot carries public fields and digests. The browser can recompute the passport commitment from those fields. A link generated from a demo passport shows premium status at export time. The Arc-linked view can read status from the matching order.

The private JSON export includes a random salt for newly created records. That salt makes it harder to infer low-entropy fields from a published digest alone. Operators should share the JSON and its salt only with parties entitled to see the precise records. Browser storage and downloaded files need the organization’s own access, retention, and backup controls.

## Passport integrity and Arc anchoring

Verdaro uses two SHA-256 digests. The first hashes the canonical private evidence bundle, including the salt, source geometry and custody document references. The second binds that digest to the ordered public fields and their custody dates under the `verdaro-passport-v1` format. A change to a bound field changes the commitment.

During live delivery, the designated cooperative submits the commitment and delivered kilograms to the Arc escrow. A buyer can recompute the commitment from the private evidence package and compare it to the recorded value. In the public viewer, a URL can include `?order=<id>` before the passport fragment. When the displayed commitment matches that order, Verdaro reads the order’s on-chain premium status. Fields used for existing commitments retain their canonical serialization across interface updates.

This process establishes which record was presented for delivery and when the chain recorded it. Plot inspections, measurements, counterparty confirmation, and the actual state of the coffee remain subjects of commercial review.

## EUDR evidence and review

Coffee falls within the EU Deforestation Regulation’s scope where the relevant product is listed in Annex I. The European Commission lists **30 December 2026** for large and medium operators and traders, with other dates for specific categories. Operators should check the current rules for their role and products. [European Commission EUDR overview](https://environment.ec.europa.eu/topics/forests/eu-deforestation-regulation-eudr_en)

Article 9 information requirements include the relevant product, quantity, country of production, geolocation of the production plots, production date or range, and evidence relevant to legality and deforestation risk. For covered commodities other than cattle, the geolocation definition calls for a polygon where a plot exceeds four hectares. A multi-plot lot should keep every applicable source location. [Consolidated legislation](https://eur-lex.europa.eu/eli/reg/2023/1115/2026-09-18/eng)

Verdaro’s CSV and JSON exports support evidence collection and transfer. They can carry plot geolocation, harvest dates, lot mass, grade, country of production, and references to the underlying documents. The checklist helps a reviewer see whether the structured fields are present. The responsible operator evaluates the evidence, performs any applicable risk assessment and mitigation, and submits the required statement through the official information system.

## Buyer premium escrow on Arc Mainnet

1. **Fund the order.** The buyer chooses a cooperative wallet, coffee grade, whole kilograms, delivery dates in UTC, and a USDC premium per kilogram. The wallet authorizes the token allowance and then funds the order. The contract locks ordered kilograms multiplied by the premium rate.
2. **Accept and deliver.** The designated cooperative accepts the funded order and records delivery within the delivery window. The recorded weight is positive and at most the order quantity. The delivery also carries the passport commitment.
3. **Review and confirm.** The buyer reviews the records and the physical shipment. It can approve a positive accepted weight up to the recorded delivered amount. The contract pays the cooperative after deducting the platform fee, then refunds the premium on the remaining kilograms.
4. **Refund and expire.** The buyer can cancel a funded order before acceptance or reject a delivered order through the refund action. Either authorized party can call for a full refund after expiry. If delivery is recorded, the review deadline is seven days after the delivery window closes. A party must submit the transaction to claim the refund after a deadline.

The published deployment uses a **2.5%** fee on the gross approved premium. The fee is deducted from the cooperative payout and sent to the configured platform recipient. The contract caps constructor fees at 5%. Solidity computes fees in the six-decimal USDC unit and rounds down to the smallest unit. Network gas is paid separately by the signer.

## Settlement example

A buyer orders 2,500 kg at a 0.30 USDC premium per kg and deposits 750 USDC. The cooperative delivers 2,400 kg and the buyer approves all 2,400 kg.

| Settlement item | Calculation | Amount |
| --- | --- | --- |
| Initial escrow | 2,500 × 0.30 | 750 USDC |
| Approved gross premium | 2,400 × 0.30 | 720 USDC |
| Platform fee | 720 × 2.5% | 18 USDC |
| Cooperative receives | 720 − 18 | 702 USDC |
| Buyer refund | 750 − 720 | 30 USDC |

The same calculation applies when the buyer approves less than the delivered amount. A full refund returns the initial deposit. The interactive buyer workspace uses simulated USDC so participants can rehearse the flow before opening the live escrow.

## Operational controls and limitations

Agree who can enter plots and custody references before collecting production data. The cooperative should validate exact coordinates, preserve evidence outside the public passport, and establish a process for approving or correcting lot records. A buyer should validate the counterparty wallet, shipment grade, mass, and passport commitment before signing a live confirmation.

The current escrow assigns acceptance to the buyer and has no on-chain arbiter. Parties should define inspection and dispute handling in their trade agreement. The demo currently uses browser storage. Cross-organization accounts, a shared permissioned evidence repository, signed custody attestations, and direct regulatory filing remain future work.

A reasonable pilot sequence is to test the workspace with sample records, reconcile one independently measured lot with its source plots, rehearse a partial acceptance and refund, and then select a live transaction amount within the parties’ own risk limits.

## Deployment and references

| Item | Value |
| --- | --- |
| Network | Arc Mainnet, chain ID 5042 |
| Escrow | [0x06E1000f17ed4df83940A0b403D69D292188F2b0](https://explorer.arc.io/address/0x06E1000f17ed4df83940A0b403D69D292188F2b0?tab=contract) |
| Fee recipient | `0x21bF8397F10B74D9A7C13b41Ed80D3A0B9A1aBfc` |
| Platform fee | 250 basis points on approved gross premium |
| USDC asset | `0x3600000000000000000000000000000000000000`, six decimals |
| Deployment transaction | [Arc Explorer receipt](https://explorer.arc.io/tx/0x1aeedbd66bc292855ddc0d9f5f70c8e80a62c536aacf7adcae71e59f858ea662) |

[Open Verdaro Workspace](https://verdaro-arc.vercel.app/launch) · [Open live Arc escrow](https://verdaro-arc.vercel.app/escrow) · [Verdaro source repository](https://github.com/phu1271997/verdaro/tree/pivot/lot-passport) · [Arc USDC documentation](https://docs.arc.io/integrate/infrastructure/indexing-events)
