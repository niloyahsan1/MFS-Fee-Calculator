# MFS Fee Calculator

A fast, ad-free, mobile-first web app for checking **bKash**, **Nagad**, **Rocket**, and **Upay** fees in Bangladesh before sending or cashing out.

Built with **React + TypeScript + Vite + Tailwind CSS v4** — zero backend, zero login, zero tracking.

## Features

- **4 Real MFS Actions:** Cash Out, Send Money, Bank Transfer, and NPSB interoperable transfers.
- **2-Step Flow & Side-by-Side Layout:** Pick your MFS first (or jump straight to **Compare All**), with a compact widescreen desktop layout and responsive mobile design.
- **Forward & Reverse Math:**
  - **Exact Amount:** Enter the amount you want to send/receive and see the exact fee and total deducted.
  - **From Balance:** Enter your available balance and see the maximum you can withdraw/transfer (whole taka for Cash Out, 2 decimals for digital transfers) plus leftover balance.
- **Compare All:** Ranks options from cheapest to most expensive across all 4 MFS with provider filters, savings vs the highest option, and one-tap copy.
- **Bilingual (`EN | বাংলা`):** Full English and Bangla interface using **Plus Jakarta Sans** and **Noto Sans Bengali**. Automatically displays Bangla digits (`৫০০০`) in Bangla mode while accepting both `0–9` and `০–৯` keyboards.
- **Eye-Friendly Themes:** Warm paper light mode (`#efece6` / `#faf8f4`) and soft slate dark mode (`#1b1f27` / `#242934`) with matching 2-tone brand gradients for all 4 MFS.
- **PWA-Friendly & Offline Math:** All calculations run locally in the browser; preferences persist in `localStorage`.

## Tariffs Included (Verified Dec 2026)

| Provider | Cash Out | Send Money (Flat) | Bank Transfer |
| :--- | :--- | :--- | :--- |
| **bKash** | Regular Agent `1.85%` · Priyo Agent `1.395%` · Bank ATM `1.49%` (৳3k–৳20k) | Priyo `৳0` (≤৳25k) · Standard `৳5` · Above Tier `৳10` | Partner Bank `1.10%` · Govt Bank `1.00%` |
| **Nagad** | App `1.299%` · USSD `*167#` `1.50%` · Islamic `1.50%` | Standard `৳5` | Bank Transfer `0.85%` |
| **Rocket** | Agent `1.67%` · DBBL ATM `0.90%` (৳1k–৳25k) | App `৳0` · USSD `*322#` `৳5` | DBBL Bank `0.90%` |
| **Upay** | Agent `1.40%` · UCB ATM `0.80%` (৳500–৳30k) | App / `*268#` `৳0` (Free) | Bank / Visa Card `1.00%` |

**NPSB Interoperable (Bangladesh Bank caps, sender pays):**
- MFS → MFS: `0.85%` · MFS → Bank: `0.85%` · Bank → MFS: `0.15%`

> Always confirm the final fee on your MFS app screen before confirming a transaction. All rates live in a single editable file: `src/config/rates.ts`.

## Quick Start

```bash
git clone https://github.com/niloyahsan1/MFS-Fee-Calculator.git
cd MFS-Fee-Calculator
npm install
```

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start dev server with hot reload (also exposed on LAN) |
| `npm run test` | Run Vitest unit tests |
| `npm run build` | Type-check (`tsc --noEmit`) and build static bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run host` | Serve `dist/` on `0.0.0.0:4173` for phones/devices on your local IP |

For full setup, architecture, customization guides, and troubleshooting on another PC, see **[Development.md](./Development.md)**.
