# Arttha Digital Bank — Corporate Banking Portal

> A fully-featured, production-quality **corporate banking portal** demo built as a vanilla JavaScript SPA. No framework. No build step. Pure ES modules, hash-based routing, and a rich mock API — ready to run in any browser from a local HTTP server.

---

## Live Demo

Clone the repo, start the server, and open your browser — that's it.

```bash
git clone https://github.com/anonymous-shubh/arttha-corporate-banking-portal.git
cd arttha-corporate-banking-portal
python server.py
# Open http://localhost:3000
```

---

## What's Inside

Arttha Digital Bank is a **multi-role banking portal** that demonstrates three distinct user experiences from a single codebase:

| Role | User | Default Route | Description |
|------|------|---------------|-------------|
| Retail | Sarah Mitchell | `#retail/dashboard` | Personal banking — accounts, wallet, transactions, products |
| Corporate | James Hartwell | `#corporate/dashboard` | Business banking — multi-entity, bulk payments, trade finance |
| Admin | Elena Vasquez | `#admin/audit` | Bank operations — KYC, audit log, user management, analytics |

---

## Feature Highlights

### Retail Banking
- **Dashboard** — Live account balances (USD/EUR/GBP multi-currency), spending charts, quick-action shortcuts
- **Transactions** — Filterable ledger with search, category badges, export-ready table
- **Payments** — Single transfer form with beneficiary selector and OTP confirmation flow
- **Wallet** — Digital wallet balance, QR code display, linked cards, offers panel
- **Products & Services** — Filterable product catalog (deposits, credit, treasury, trade finance) with live rate banners and apply modal

### Corporate Banking
- **Multi-entity Dashboard** — Aggregated balances across entities (Vertex Industries, Vertex Global Trading, NexCore Logistics), per-currency breakdowns
- **Bulk Payments** — Drag-and-drop CSV upload, row-by-row validation preview, batch submission
- **Payment Approvals** — Maker-checker workflow with approval chain visualization
- **Signatories** — Class A/B signatory management with approval matrix
- **Beneficiaries** — Managed payee list with bank details
- **Trade Finance** — LC/guarantee applications and status tracking
- **Statements** — Downloadable account statements

### Admin & Operations
- **KYC Management** — Customer verification queue with document status tracking; Retail + Corporate onboarding wizards
- **Audit Log** — Tamper-evident chronological activity log with filters
- **Analytics** — Transaction volume charts, customer acquisition trends, product distribution
- **User Management** — Role-based access control table

### Platform Features
- **Marketplace** — 14 real fintech integrations (Stripe, PayPal, QuickBooks, Gusto, Betterment, and more)
- **Biometric Login** — Animated fingerprint scan UI with OTP fallback
- **Role Switcher** — Floating demo toolbar to switch between Retail / Corporate / Admin instantly
- **Toast Notifications** — Non-blocking feedback on every action
- **Fully Responsive** — Mobile-friendly layout with collapsible sidebar

---

## Quick Start

### Prerequisites

- **Python 3.x** (bundled on macOS/Linux; download at python.org for Windows)
- A modern browser (Chrome, Edge, Firefox, Safari)

### Run Locally

```bash
# 1. Clone
git clone https://github.com/anonymous-shubh/arttha-corporate-banking-portal.git
cd arttha-corporate-banking-portal

# 2. Start the dev server (no npm install needed!)
python server.py

# 3. Open in browser
# http://localhost:3000
```

The server runs on port **3000** with:
- `Cache-Control: no-store` headers (always fresh on reload)
- CORS enabled for ES module imports
- Threaded request handling (no connection saturation)

### Alternative: Python's built-in server

```bash
python -m http.server 3000
# Then open http://localhost:3000
```

> **Note:** Must be served over HTTP — opening `index.html` directly as a `file://` URL will fail due to ES module CORS restrictions.

---

## Demo Credentials

All logins are one-click via the **Quick Login** panel at the bottom of the login page. No real credentials required.

| Role | Email | Password | 2FA Code |
|------|-------|----------|----------|
| Retail (Sarah) | sarah.m@example.com | demo1234 | 123456 |
| Corporate (James) | james.h@example.com | demo1234 | 123456 |
| Admin (Elena) | elena.v@example.com | demo1234 | 123456 |

You can also use the **gear icon** (bottom-right) to switch roles at any time without logging out.

---

## Project Structure

```
arttha-corporate-banking-portal/
├── index.html              # Entry point — inline login CSS + ES module bootstrap
├── server.py               # Threaded Python dev server (port 3000)
│
├── css/
│   ├── variables.css       # Design tokens (colors, spacing, typography, shadows)
│   ├── reset.css           # Normalize
│   ├── base.css            # Typography & utility classes
│   ├── layout.css          # Shell, sidebar, topbar, content grids
│   ├── components.css      # Cards, buttons, forms, tables, modals, toasts + UI polish
│   └── responsive.css      # Mobile breakpoints
│
├── js/
│   ├── app.js              # Bootstrap: adapter init → session restore → router → toolbar
│   ├── auth.js             # Session management (localStorage, arttha_session key)
│   ├── router.js           # Hash-based SPA router with role guards
│   ├── store.js            # In-memory reactive state store
│   │
│   ├── api/
│   │   ├── adapter.js      # Mock DB adapter (localStorage persistence)
│   │   └── endpoints.js    # Query helpers (getAccounts, getTransactions, …)
│   │
│   ├── components/
│   │   ├── sidebar.js      # Role-aware navigation sidebar
│   │   ├── topbar.js       # Top navigation bar
│   │   └── toast.js        # Toast notification system
│   │
│   ├── pages/              # One file per page/route
│   │   ├── login.js
│   │   ├── dashboard-retail.js
│   │   ├── dashboard-corporate.js
│   │   ├── transactions.js
│   │   ├── payments.js
│   │   ├── payment-bulk.js
│   │   ├── approvals.js
│   │   ├── beneficiaries.js
│   │   ├── signatory.js
│   │   ├── wallet.js
│   │   ├── products.js
│   │   ├── marketplace.js
│   │   ├── statements.js
│   │   ├── trade-finance.js
│   │   ├── onboarding-retail.js
│   │   ├── onboarding-corporate.js
│   │   ├── kyc.js
│   │   ├── audit.js
│   │   ├── analytics.js
│   │   └── user-management.js
│   │
│   └── utils/
│       ├── icons.js         # Inline SVG icon library (Feather/Lucide style, 70+ icons)
│       ├── format.js        # Currency (Intl.NumberFormat), date, masking utilities
│       └── csv-parser.js    # Bulk payment CSV parser
│
└── data/
    └── mockdb.json          # Mock database (users, accounts, transactions, products, …)
```

---

## Architecture Notes

### No Build Step
The entire app runs as native **ES modules** in the browser. No Webpack, Vite, or Rollup needed. Each page is a module that exports a `render()` function returning either an HTML string or a DOM node.

### Mock API
`data/mockdb.json` is the single source of truth. On first load it's fetched and written to `localStorage` (key: `arttha_mockdb_overrides`). All mutations (create, update) persist to localStorage, so state survives page refreshes. The **Reset Demo Data** button clears localStorage and reloads the original fixture.

### Multi-Currency
Accounts carry their own `currency` field. Dashboards use `groupBalancesByCurrency()` to show per-currency totals rather than naively summing across currencies. `Intl.NumberFormat` with locale-per-currency mapping provides correct formatting (USD → `en-US`, EUR → `en-DE`, GBP → `en-GB`, etc.).

### Routing
Hash-based routing (`#retail/dashboard`, `#corporate/payments`, `#admin/kyc`, …). The router reads the current user's role from session and enforces guards — retail users can't access corporate routes, and so on.

---

## Customisation

### Change demo data
Edit `data/mockdb.json`. All entities, accounts, users, transactions, and products are defined there. After editing, clear localStorage in DevTools and reload.

### Add a new page
1. Create `js/pages/your-page.js` exporting `async function render() { ... }`
2. Add a route entry in `js/router.js`
3. Add a nav link in `js/components/sidebar.js`

### Change the color scheme
All colors are CSS custom properties in `css/variables.css`. The primary brand color is `--color-primary: #0b3b66` (deep navy) and accent is `--color-accent: #0d9488` (teal).

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Vanilla JavaScript (ES2022 modules) |
| Routing | Custom hash router |
| State | In-memory store + localStorage |
| Styling | Pure CSS custom properties + component classes |
| Icons | Inline SVG (Feather/Lucide style, zero dependencies) |
| Fonts | Inter (Google Fonts) |
| Server | Python 3 `http.server` (ThreadingMixIn) |
| Data | JSON mock database |

**Zero npm dependencies. Zero build tools. Zero frameworks.**

---

## Screenshots

| Login | Retail Dashboard | Corporate Dashboard |
|-------|-----------------|---------------------|
| Biometric + OTP | Multi-currency balances | Multi-entity aggregation |

| Products | Marketplace | Admin Analytics |
|----------|------------|-----------------|
| Rate banners + Apply modal | 14 fintech partners | Charts + KPI tiles |

---

## Contributing

This is a demo portal. Pull requests for bug fixes, new mock pages, or UI improvements are welcome.

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/your-feature`)
3. Commit your changes
4. Push and open a Pull Request

---

## License

MIT — free to use, modify, and distribute.

---

*Built with precision. No frameworks were harmed in the making of this portal.*
