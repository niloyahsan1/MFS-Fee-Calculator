# Development Guide

Everything you need to clone, run, modify, test, and deploy **MFS Fee Calculator** on another PC.

---

## 1. Prerequisites

- **Node.js** `>= 20` (tested on `v23.6.1`)
- **npm** `>= 10` (tested on `10.9.2`)
- **Git**

Verify versions:

```bash
node -v
npm -v
git --version
```

---

## 2. Fresh PC Setup

```bash
git clone https://github.com/niloyahsan1/MFS-Fee-Calculator.git
cd MFS-Fee-Calculator
npm install
npm run test
npm run dev
```

`npm run dev` starts Vite on `http://localhost:5173/` and automatically exposes your LAN IP (`server.host: true` in `vite.config.ts`).

---

## 3. Available Scripts (`package.json`)

| Script | Command | Purpose |
| :--- | :--- | :--- |
| `npm run dev` | `vite` | Local dev server with HMR (exposed on LAN) |
| `npm run test` | `vitest run` | Runs all unit tests in `src/utils/calculator.test.ts` |
| `npm run build` | `tsc --noEmit && vite build` | Strict TypeScript check + production bundle in `dist/` |
| `npm run preview` | `vite preview` | Serves `dist/` locally (port `4173`, LAN enabled) |
| `npm run host` | `vite preview --host 0.0.0.0 --port 4173` | Hosts `dist/` on your local IP (`http://<your-ip>:4173/`) |

### Hosting on Local IP (LAN)

1. Build first: `npm run build`
2. Start server: `npm run host`
3. Find your IPv4 address:
   - **Windows (PowerShell):** `ipconfig` (look for your active Wi-Fi/Ethernet IPv4, e.g. `192.168.0.x`)
   - **macOS/Linux:** `hostname -I` or `ifconfig`
4. Open `http://<your-ip>:4173/` from your phone on the same Wi-Fi network.
5. **If Windows Firewall blocks your phone**, allow TCP port `4173` on your **Private** network (run PowerShell as Administrator):
   ```powershell
   New-NetFirewallRule -DisplayName "MFS Fee Calculator (4173)" -Direction Inbound -Protocol TCP -LocalPort 4173 -Action Allow -Profile Private
   ```

---

## 4. Project Structure

```text
MFS-Fee-Calculator/
├── index.html                  # Fonts, theme-color, no-flash dark-mode script, favicon
├── public/
│   ├── icon.svg                # Solid #0F766E app logo & favicon (৳)
│   └── manifest.webmanifest    # PWA metadata
├── src/
│   ├── main.tsx                # React entry point
│   ├── index.css               # Tailwind v4 + eye-friendly light/dark CSS variables
│   ├── App.tsx                 # 2-step flow (select → calculator) & state orchestration
│   ├── config/
│   │   └── rates.ts            # Single source of truth: tariffs, limits, quick chips, themes
│   ├── i18n/
│   │   └── translations.ts     # All EN & বাংলা UI strings and option labels
│   ├── hooks/
│   │   └── useLocalStorage.ts  # Safe localStorage persistence hook
│   ├── utils/
│   │   ├── calculator.ts       # Pure math, rounding, digit localization, warnings, copy text
│   │   ├── calculator.test.ts  # Vitest unit tests
│   │   └── clipboard.ts        # Clipboard API + textarea fallback
│   └── components/
│       ├── Header.tsx          # Clickable logo/title (goes home), EN|বাংলা, theme toggle
│       ├── MfsSelector.tsx     # Landing page: "Which MFS are you using?" + Compare card
│       ├── AmountInput.tsx     # Amount input (EN/BN digits), Exact|From Balance, quick chips
│       ├── ActionOptionsPanel.tsx # 4 action tabs + dynamic method pills
│       ├── ResultCard.tsx      # Hero result, limit warnings, minimal breakdown, Copy button
│       └── CompareView.tsx     # Side-by-side filters + 2-column ranked comparison cards
├── package.json
├── tsconfig.json               # Strict TypeScript configuration
└── vite.config.ts              # Vite + React + Tailwind v4 + LAN server config
```

---

## 5. Common Modifications

### A. Update Tariff Rates or Limits

Edit **`src/config/rates.ts`** (`RATES` constant):

- Each provider (`bkash`, `nagad`, `rocket`, `upay`) has arrays for `cash_out`, `send_money`, and `bank_transfer`.
- Shared NPSB rates live in `RATES.npsbOptions`.
- Quick amount buttons live in `RATES.quickAmounts`.
- Fee objects follow `FeeOption`:
  - Percentage fee: `{ id: 'app', feeType: 'percent', rate: 0.01299, maxSingleTx: 30000 }`
  - Flat fee: `{ id: 'standard', feeType: 'flat', flatFee: 5 }`
  - Optional `minSingleTx` / `maxSingleTx` automatically drive amber limit warnings in `ResultCard` and `CompareView`.
- Update matching tests in `src/utils/calculator.test.ts` if any tariff changes.

### B. Add a New Method or Provider

1. Add the option entry in `src/config/rates.ts`.
   - For a new provider, add its ID to `ProviderId`, `ALL_PROVIDERS`, and `RATES.providers` (with a `theme` object).
2. Add EN & বাংলা labels in `src/i18n/translations.ts` under `optionNames` using key pattern:
   - Provider actions: `'<provider>:<action>:<optionId>'`
   - NPSB actions: `'npsb:<optionId>'`
   - For a new provider, also add its name to `providers`.
3. Add test assertions in `src/utils/calculator.test.ts`.

### C. Customize Light / Dark Theme Colors

Edit CSS variables in **`src/index.css`**:

- `:root` controls **Light mode** (currently warm linen `#efece6` page, `#faf8f4` cards).
- `.dark` controls **Dark mode** (currently soft slate `#1b1f27` page, `#242934` cards).
- Remember to keep the matching `<meta name="theme-color">` values in `index.html` and `src/App.tsx` (inside the `useEffect` hook) in sync if you change `--bg-page`.

### D. Customize Provider Brand Themes (Gradients vs Solid)

Edit `RATES.providers.<id>.theme` in **`src/config/rates.ts`**:

- Each provider specifies `stripe`, `buttonBg`, `buttonText`, `textLight`, `textDark`, `tintLight`, `tintDark`, and `border`.
- To switch a provider (or all 4) to solid colors, replace the `linear-gradient(...)` values in `stripe` and `buttonBg` with a single hex color (e.g. `'#E2136E'`).

### E. Change Fonts

1. Update the Google Fonts `<link>` in **`index.html`**.
2. Update `--font-sans` in **`src/index.css`** (currently `"Plus Jakarta Sans", "Noto Sans Bengali", ...`).
3. Update `font-family` in **`public/icon.svg`** if changing the Bangla font.

### F. Change Logo / Favicon

1. Edit **`public/icon.svg`** (currently solid `#0F766E` with `#FAF8F4` `৳`).
2. Bump the cache-busting query string in **`index.html`** (`href="/icon.svg?v=3"`).
3. Update the matching badge classes in **`src/components/Header.tsx`**.

### G. Update UI Text (`EN | বাংলা`)

All text lives in **`src/i18n/translations.ts`**. Updating `TRANSLATIONS.en.appTitle` / `TRANSLATIONS.bn.appTitle` automatically updates both the header title and the browser tab title (`document.title`).

---

## 6. Architecture & Math Notes

- **Floating-point safety:** `round2(value)` in `src/utils/calculator.ts` eliminates IEEE-754 drift (e.g. `184.9999999 → 185`).
- **Reverse math (`from_balance`):**
  - **Cash Out** floors to **whole taka** (agents/ATMs dispense whole notes).
  - **Send Money, Bank Transfer & NPSB** floor to **2 decimals**.
  - A safety loop ensures `mainAmount + fee <= startingBalance` always holds, with exact `leftover = balance - totalDeducted`.
- **Digit handling:**
  - `rawAmount` is stored internally in ASCII digits (`"5000"`).
  - `AmountInput` displays `localizeDigits(rawValue, lang)` (`৫০০০` in Bangla mode, `5000` in English mode).
  - User input passes through `normalizeDigits()` so both English (`0–9`) and Bangla (`০–৯`) keyboards work identically.
- **`localStorage` keys:**
  - `mfs-calc-theme` (`'light' | 'dark'`)
  - `mfs-calc-lang` (`'en' | 'bn'`)
  - `mfs-calc-provider` (`'bkash' | 'nagad' | 'rocket' | 'upay'`)
  - `mfs-calc-action` (`'cash_out' | 'send_money' | 'bank_transfer' | 'npsb'`)
  - `mfs-calc-direction` (`'exact' | 'from_balance'`)

---

## 7. Before Pushing & Deploying

Always run tests and a strict production build before committing:

```bash
npm run test
npm run build
```

Deploy the generated **`dist/`** folder directly to any static host (Cloudflare Pages, Netlify, Vercel, or GitHub Pages):

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **SPA / Backend:** None needed (pure static client-side app).
