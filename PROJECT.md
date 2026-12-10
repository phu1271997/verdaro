# Verdaro Project Brief

Verdaro is an independent dapp for documenting changes in farm practice and settling approved payments in USDC on Arc Mainnet. The pilot is designed for smallholder farmers in Vietnam’s coffee-growing regions.

## Farmer, reviewer, and sponsor

The farmer creates a season record for the same plot before the change, after the change, and at follow-up. Each milestone contains a farmer-reported date, one original photo, and optional notes. The browser saves the draft and calculates photo fingerprints locally.

The farmer registers the completed record on Arc and privately shares the exported JSON and original photos with their reviewer. The reviewer compares the exported record to the registered fingerprint, matches the original photos, and decides whether the record meets the pilot checklist.

The sponsor funds the registry’s USDC pool. When an authorized reviewer approves a pending record, the registry pays the farmer’s wallet in the same transaction, subject to the configured payout cap and the available pool balance. The current deployment uses a 12 USDC cap per submission.

## Evidence and privacy

The public registry records the farmer wallet, broad crop and region identifiers, the fingerprint of the full record, and the registration time. The final decision and any payout are also public. Original images, notes, the selected practice, and reported dates remain in the files shared privately with the reviewer. The reviewer assesses whether each photo shows the claimed plot and practice.

## Pilot plan

A cooperative and sponsor can start with one eligible practice, such as mulching, and agree on a follow-up period and an evidence checklist. The registry admin manages reviewer permissions and activation. A funded pool is needed for payouts. The pilot can measure completion rate, time to review, requests for additional evidence, and successful settlement before expanding.

Pilot payments reward practices accepted under the checklist. Carbon credit issuance would require a separate measurement methodology, independent verification, and a registry that supports issuance.

## Project links

- [Verdaro workspace](https://verdaro-arc.vercel.app/launch)
- [Verdaro Whitepaper](https://verdaro.gitbook.io/verdaro-docs/)
- [Arc Mainnet registry](https://explorer.arc.io/address/0xd898EF839DE88dE38113f0560F8fEBEff73D09c8)
- [Local development and deployment](README.md)
