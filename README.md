# Verdaro

**Agentic carbon credit settlement for smallholder farmers, built on Arc.**

A submission for the [Programmable Money Hackathon 2026](https://www.encodeclub.com/programmes/arc-hackathon) by Encode Club × Arc/Circle. Track: **Agentic Economy**.

This repository contains the landing site and (in progress) the app that lets a smallholder farmer submit on-farm sustainability evidence, have it validated by a crop-specialized AI verifier agent, and receive a USDC settlement directly to an email-onboarded Circle wallet — all on Arc testnet.

---

## What&rsquo;s in this repo

| Path | What it is |
|------|------------|
| `app/page.tsx` | Landing page — the thesis, problem, how it works, live-style verification ledger, tech stack, Vietnam context, CTA. |
| `app/launch/page.tsx` | Launch app entry — currently a status page showing the build checklist for the MVP. Will host the farmer submission flow by August 9. |
| `components/site/*` | Landing sections. Each section is a self-contained component so the page can be re-arranged easily during review. |
| `PROJECT.md` | Full project brief. What Verdaro is, who it&rsquo;s for, how the technical stack maps to the two tracks, and the demo submission plan. Read this if you&rsquo;re reviewing the idea. |

---

## Getting started

Requirements: **Node.js 20+**.

```bash
# 1. Install dependencies
npm install

# 2. Start the dev server
npm run dev
```

The site runs at [http://localhost:3000](http://localhost:3000).

## Building for production

```bash
npm run build
npm start
```

## Deploying to Vercel

The project is a standard Next.js 15 App Router app with no custom build steps. To deploy:

1. Push this repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repository.
3. Vercel auto-detects the Next.js framework. Accept the defaults.
4. Click **Deploy**.

No environment variables are required for the landing site. When the app flow lands, the values in `.env.example` will need to be filled in on Vercel (Project → Settings → Environment Variables).

---

## Tech stack

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | Next.js 15 (App Router) | React Server Components by default; deploys to Vercel with zero config. |
| Language | TypeScript (strict) | Type safety for a project multiple people (and multiple AIs) will review. |
| Styling | Tailwind CSS v3 | Design tokens live in `tailwind.config.ts`; no CSS-in-JS overhead. |
| Fonts | Fraunces (display) + Geist Sans + Geist Mono | Editorial serif with soft/wonk axes for warmth, Geist for the technical body. |
| Motion | Framer Motion | Subtle scroll reveals only. Respects `prefers-reduced-motion`. |
| Icons | Lucide React | Consistent, tree-shakable. |

The app portion (post-hackathon) will add: viem, Circle App Kit, Circle Wallets SDK, Anthropic SDK for the verifier agent, and Foundry for the ERC-8183 job contracts.

---

## Design system

The visual identity is called **Field Journal**. It borrows from agricultural ledgers, botanical notes, and technical documentation. Colors, type, and spacing all live in `tailwind.config.ts` under a small named token set:

- **paper** `#EDEBE4` — background, warm off-white with a green undertone
- **ink** `#1A1E1B` — primary text
- **field** `#2D4A3E` — primary brand green (forest, not neon)
- **cherry** `#6B2C2C` — deep coffee cherry burgundy, used for cursor-catching accents
- **bone** `#E5E2D9` — card surfaces
- **fog** `#7A8078` — muted secondary text
- **gold** `#A67C3A` — kept in reserve for verification stamps

Section markers are typeset as `§ 01.` in italic Fraunces, referencing legal/academic conventions rather than the templated `01/02/03`.

The signature element is the **Verification Ledger** section — a live-style on-chain ledger sheet with one entry actively verifying. This is the piece the design is organized around.

---

## Structure

```
verdaro/
├── app/
│   ├── layout.tsx           # Fonts + metadata
│   ├── globals.css          # Tailwind + base styles
│   ├── page.tsx             # Landing (composes all sections)
│   ├── favicon.svg
│   └── launch/
│       └── page.tsx         # Launch app entry
├── components/
│   └── site/
│       ├── Navbar.tsx
│       ├── Hero.tsx
│       ├── Problem.tsx       # + SectionEyebrow (shared)
│       ├── HowItWorks.tsx
│       ├── Ledger.tsx        # signature
│       ├── Stack.tsx
│       ├── Vietnam.tsx
│       ├── CTA.tsx
│       └── Footer.tsx
├── lib/
│   └── utils.ts             # `cn` helper
├── public/
├── tailwind.config.ts
├── next.config.mjs
├── tsconfig.json
├── .env.example
├── README.md                 # this file
└── PROJECT.md                # full project brief
```

---

## Accessibility & responsiveness

- Semantic HTML throughout (`<header>`, `<main>`, `<section>`, `<footer>`, headings in order).
- Keyboard-focusable interactive elements retain visible focus states via browser defaults.
- Layouts collapse cleanly to a single column at `sm:` breakpoint.
- All animations respect `prefers-reduced-motion` via a global CSS override in `globals.css`.
- Color pairs meet WCAG AA on the primary combinations (ink on paper, paper on field).

---

## Roadmap to the August 9 submission

- [x] Landing page shipped
- [x] Design system + brand identity
- [ ] ERC-8183 job contract deployed to Arc testnet
- [ ] Farmer submission flow (mobile web)
- [ ] Verifier agent (Claude + vision)
- [ ] USDC settlement + wallet receipt
- [ ] Buyer pool dashboard
- [ ] 3-minute video pitch

See `PROJECT.md` for the full plan.

---

## Credits

Built for the **Programmable Money Hackathon** by Encode Club × Arc/Circle, July–August 2026.

Data references: World Bank State of the Carbon Market (2024), Gold Standard smallholder methodology, Verra registry timelines, Vietnam Coffee & Cocoa Association.

Not affiliated with Circle or Arc. All third-party trademarks belong to their respective owners.
