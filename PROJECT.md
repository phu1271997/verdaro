# Verdaro — Project Brief

**Submitted to:** Programmable Money Hackathon 2026 (Encode Club × Arc/Circle)
**Track:** Agentic Economy
**One-liner:** Agentic settlement layer for carbon credits, paying smallholder farmers directly in USDC on Arc.

---

## 1. The problem

Global carbon markets were designed for plantations, not for the 500 million smallholder farms that actually work the majority of the world&rsquo;s agricultural land. The gap shows up as economics:

| Metric | Value | Source |
|--------|-------|--------|
| Verifier and broker share of carbon revenue | **60–80%** | World Bank State of the Carbon Market, 2024 |
| Verification cost per credit at smallholder scale | **$12–40** | Gold Standard smallholder methodology |
| Time from practice to farmer payout | **6–18 months** | Verra registry issuance timelines |
| Smallholder coffee farms in Vietnam | **~640,000** | Vietnam Coffee & Cocoa Association |

A Vietnamese Robusta farmer with one hectare can genuinely sequester 2–3 tonnes of CO₂e per year through shade-grown practice and reduced synthetic fertilizer. On paper, that is $40–80 in credits. In practice: the verification alone costs more than the credit at that scale, no one shows up to audit a one-hectare plot, and the settlement — if it arrives — arrives a year later, in fiat, minus fees, through cooperatives that take a cut.

The system was built for the wrong buyer. It works fine for one 10,000-hectare plantation; it is unusable for ten thousand one-hectare farms.

## 2. Why this is now a business

Two forces make 2026–2027 the specific moment this matters:

1. **The EU CBAM regime** enters transitional reporting in late 2025 and financial adjustment in 2027. Global brands buying coffee, cocoa, pepper, palm and rubber from Southeast Asia are now on the hook to prove or offset the embedded emissions in their supply chains. They are actively looking for smallholder-scale verification that they can pay for.
2. **Arc launched public testnet in October 2025**, giving the first stablecoin-native L1 where USDC is the gas token, settlement is sub-second, and Circle&rsquo;s full developer stack is built in. Before Arc there was no economically viable way to do smallholder verification and settlement on-chain — the gas alone would eat the margin.

Verdaro connects those two forces.

## 3. What Verdaro is

A marketplace where:

- **Farmers** submit evidence of on-farm sustainability practice (photos, geolocation, practice checklist) via a mobile-web app onboarded with an email — no seed phrase, no wallet vocabulary.
- **AI verifier agents**, specialized per crop, claim submission jobs and evaluate them. Each agent stakes USDC and carries an on-chain reputation score under ERC-8004, keyed per crop. Wrong calls burn stake; consistent calls compound reputation.
- **Cross-checks** run against Sentinel-2 satellite tiles, historical weather for the plot, and prior submissions from the same location. Discrepancies escalate to a human-staked reviewer.
- **Carbon credits** are issued with a confidence score and a full evidence hash. They flow into a pre-funded USDC pool from partner brands preparing for CBAM.
- **Settlement** to the farmer happens in the same transaction that closes the job. Sub-second, direct, in USDC. The farmer sees a plain-language receipt of what was verified, by whom, and how much was earned.

The full lifecycle runs as a single ERC-8183 job contract. That is the &ldquo;programmable&rdquo; part.

## 4. How this maps to the Agentic Economy track

The hackathon description reads: *&ldquo;Autonomous AI agents that hold wallets and pay, settle and transact in USDC without a human in the loop.&rdquo;*

Verdaro demonstrates this on all three axes:

- **Agents hold wallets.** Verifier agents have Circle developer-controlled wallets with staked USDC. Their identity and reputation are keyed to that wallet under ERC-8004.
- **Agents pay and settle in USDC.** When an agent approves a submission, USDC releases from the buyer pool to the farmer wallet, and a portion of the agent&rsquo;s stake is unlocked as reward. All settlement is in USDC.
- **No human in the loop.** The default path from submission to farmer payout involves no human. Humans only enter when a discrepancy triggers escalation to a human-staked reviewer.

## 5. Why Arc specifically

Verdaro would not work on a general-purpose chain. The unit economics require:

| Requirement | Why Verdaro needs it | Why Arc provides it |
|-------------|--------------------|--------------------|
| Predictable, low-cost gas | A $24 credit cannot absorb $2 in gas per settlement | USDC as native gas, targeting ~$0.01 per transaction |
| Sub-second finality | The farmer sees the payout before they close the app | Deterministic finality via Malachite BFT |
| Native stablecoin denomination | The farmer sees $24, not 0.014 ETH | USDC-native L1 with both 6-dec ERC-20 and 18-dec gas representations |
| Agent identity primitive | Verifier reputation has to be an on-chain object | ERC-8004 registry |
| Programmable job lifecycle | Submission → verify → settle needs to be one contract | ERC-8183 standard |
| Opt-in privacy | Farm location and income data should not be public by default | Selective disclosure built into the L1 |
| Cross-chain buyer settlement | Brands hold USDC on Ethereum, Base, etc. | Circle Gateway unified balance |

Every one of these is native to Arc + Circle. The build is integration, not invention.

## 6. Circle developer platform coverage

| Tool | Role in Verdaro |
|------|---------------|
| **Arc** (L1) | Settlement chain |
| **USDC / EURC** | Gas token + payment asset |
| **ERC-8183** | Verification job lifecycle contract |
| **ERC-8004** | Verifier agent identity + reputation registry |
| **Circle Wallets** (user-controlled) | Farmer onboarding via email; no seed phrases |
| **Circle Wallets** (developer-controlled) | Verifier agent wallets, backend-managed |
| **Circle App Kit** | Frontend adapters for send / bridge / swap / unified balance |
| **Circle Gateway** | Unified USDC balance for cross-chain buyer pools |
| **Paymaster / Gas Station** | Farmer never pays gas — subsidized during pilot |
| **Compliance vendors (Elliptic / TRM)** | Wallet screening for the buyer pool |

## 7. Path to production

**Immediate pilot (Q4 2026, post-hackathon):**
Partner with 1–2 Vietnamese coffee cooperatives (candidates: Vinacafé, Trung Nguyên, or a Fair Trade-certified cooperative in Đắk Lắk) to onboard 20–50 farms and run a full CBAM-compliant carbon credit issuance cycle end to end.

**Buyer side:**
Approach the sustainability procurement teams at JDE Peet&rsquo;s (dominant Robusta buyer), Nestlé Vietnam, and specialty roasters in the EU. These are the parties with a 2027 deadline and no smallholder verification stack today.

**Regulatory positioning:**
Position the credits as CBAM-aligned traceability evidence, not a competing registry. Long-term, integrate directly with Verra or Gold Standard as an issuance layer they can validate against.

**Business model:**
Take a small transaction fee (2–5%) on settlement. This is one to two orders of magnitude below the 60–80% captured today, and the volume is what makes it work.

## 8. Hackathon deliverables

Per the submission requirements:

1. **Working prototype on Arc testnet.**
   - Deployed ERC-8183 job contract instance.
   - Farmer submission flow: mobile-web form, photo upload, geolocation attachment.
   - Verifier agent: Claude Vision + rule-based cross-check, wallet-signed approval.
   - USDC settlement: pool contract funded from testnet faucet, direct payout to email-onboarded farmer wallet.

2. **3-minute video pitch.**
   - The 60% problem (30s)
   - Live demo end-to-end (90s)
   - Arc + Circle stack (30s)
   - Path to production with Vietnam pilot (30s)

3. **Public GitHub repository.**
   - This repo. Landing site + app + contracts + agent code.
   - Clear README, `.env.example`, deployment notes.

## 9. Judging criteria alignment

The four criteria and how Verdaro maps to each:

**Working prototype deployed on Arc.**
End-to-end flow from submission to USDC settlement in a single transaction. Deployed and verifiable on Arc testnet with block explorer links included in the submission.

**Clear use of Circle&rsquo;s developer tools.**
Ten tools listed in section 6, each with a specific role in the architecture. Nothing added for surface area — every integration is load-bearing.

**Real use case with a path to production.**
Named buyer segment (CBAM-affected EU importers), named supplier segment (Vietnamese smallholder coffee cooperatives), named regulatory driver (EU CBAM 2027), named business model. Not a toy.

**Quality of execution over complexity.**
Deliberately narrow. One vertical (Vietnamese coffee), one crop family (Robusta + Arabica), one buyer segment (EU-facing importers). Everything else is out of scope for the demo.

## 10. What is deliberately not in scope

Being explicit about what Verdaro does not attempt to be:

- **Not a new carbon registry.** We produce evidence and settle payments; the credit standards are Gold Standard / Verra-aligned.
- **Not a general prediction market or trading agent.** The agent job is verification, not speculation.
- **Not consumer-facing carbon offsets.** Buyer side is enterprise procurement.
- **Not launching on mainnet at hackathon.** Testnet only; mainnet awaits Arc mainnet beta and a real cooperative partnership.
- **Not extending beyond coffee for the demo.** Pepper, cocoa, rice come later as separate verifier agents.

## 11. Risks and open questions

Honest inventory:

- **Verification accuracy of AI agents.** Photo-based practice detection has real error bars. Mitigation: human escalation on low confidence, satellite cross-reference, staked reputation.
- **Regulatory clarity of carbon credits in Vietnam.** Vietnam is developing its own carbon market framework in parallel with Verdaro. We monitor MOIT / MONRE guidance closely.
- **Cooperative buy-in.** Farmers don&rsquo;t adopt tech unless a trusted cooperative recommends it. First relationship is the hardest.
- **Buyer pool liquidity.** A pool needs pre-funded USDC from real buyers to actually settle. Hackathon demo uses testnet mock; real pilot needs a signed buyer commitment.
- **Agent gaming.** A verifier agent could rationally over-approve to earn faster if reputation costs are set too low. Reputation slashing parameters need careful tuning.

## 12. Team

*[To be filled in.]*

## 13. References

- Arc chain overview: https://docs.arc.network/arc-chain
- ERC-8004 (agent identity): https://eips.ethereum.org/EIPS/eip-8004
- ERC-8183 (job contracts): https://eips.ethereum.org/EIPS/eip-8183
- Circle developer platform: https://developers.circle.com
- Programmable Money Hackathon: https://www.encodeclub.com/programmes/arc-hackathon
- EU CBAM overview: https://taxation-customs.ec.europa.eu/carbon-border-adjustment-mechanism_en
- World Bank State and Trends of Carbon Pricing 2024
- Gold Standard smallholder methodology
