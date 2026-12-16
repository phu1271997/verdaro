# Verdaro lot passport and premium escrow

Verdaro links coffee lots to their origin and turns traceable delivery into a condition for a buyer’s premium. A buyer can commit a price uplift for coffee that meets a grade, arrives within a delivery window, and has a documented origin. The cooperative receives the agreed uplift for the kilograms the buyer accepts. The buyer gets records they can use during import due diligence, as well as an escrow trail for the premium.

## Participants and responsibilities

| Participant | Provides | Gets |
| --- | --- | --- |
| Farmer | Plot origin and harvest record | A source record that travels with the lot |
| Cooperative | Lot composition, coffee grade, moisture and handover IDs | A record of delivery and the premium for accepted weight |
| Exporter | A custody handover reference | Traceable lot identifiers for shipment records |
| Buyer | Order terms, funded premium and delivery decision | Source evidence, settlement history and refunds for unaccepted weight |

## Evidence and disclosure

Each lot lists its source plots with latitude, longitude and area. Plots can include a polygon and references to legality and land-use evidence. Harvest dates and the farmer, cooperative and exporter handovers travel with the lot. A public passport contains the broad region, dates, grade, weight, moisture, custody roles and premium status. A salted evidence hash binds the private data. The passport commitment binds that digest to the public fields. Once recorded by a configured Arc escrow contract, the public fields can be checked against the commitment on-chain.

The buyer downloads the detail needed for due diligence as CSV or JSON. Its review checklist covers source geolocation, harvest dates, custody, evidence references and whether grade and delivery match the order. The exported dataset supports an operator’s own risk assessment and filing. [EUDR overview](https://environment.ec.europa.eu/topics/forests/eu-deforestation-regulation-eudr_en)

## Settlement example

A buyer orders 2,500 kg and offers a premium of 0.30 USDC/kg. The buyer escrows 750 USDC. The cooperative delivers 2,400 kg and the buyer accepts that weight. In the demo, the cooperative receives 702 USDC, the platform receives 18 USDC, and 30 USDC returns to the buyer. The separate coffee purchase price stays outside this escrow. A failed verification returns the full premium deposit.

## MVP scope

The demo contains a Vietnamese cooperative workspace, an English buyer workspace, public QR passports, private data exports, and simulated escrow. Browser storage is specific to the current browser. Public snapshot links can be shared across devices and reflect the exported record. Production provides a separate wallet interface for real USDC escrow on Arc Mainnet. [Production escrow](https://verdaro-arc.vercel.app/escrow)

The earlier VerdaroRegistry v2 deployment is legacy. Its pool was empty when checked for this preview. On-chain reads are the source for its current balance and paused state.
