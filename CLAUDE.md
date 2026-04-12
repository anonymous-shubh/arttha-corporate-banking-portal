# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the App

```bash
python server.py          # Dev server on http://localhost:3000 (no-cache, CORS enabled)
python -m http.server 3000  # Fallback — lacks no-cache headers
```

**Must be served over HTTP** — opening `index.html` as `file://` fails due to ES module CORS restrictions.

## Architecture

**Zero-build vanilla JS SPA.** No npm, no bundler, no transpilation. The browser runs the source files directly as native ES modules.

### Boot sequence (`js/app.js`)
1. `Adapter.init()` — fetches `data/mockdb.json`, stores in `localStorage` under key `arttha_mockdb_overrides`
2. `Auth.restoreSession()` — reads `arttha_session` from localStorage, sets Store state
3. `new Router()` — attaches `hashchange` listener
4. `router.resolve()` — renders first page based on current hash

### Routing (`js/router.js`)
Hash-based: `#retail/dashboard`, `#corporate/dashboard`, `#admin/kyc`, etc. Each route entry specifies:
- `page` — filename in `js/pages/` (without `.js`)
- `roles` — optional array for role-guarding
- `layout` — `'shell'` (sidebar + topbar) or `'none'` (login full-page)

Pages are **dynamically imported with cache-busting**: `import('./pages/${name}.js?v=${Date.now()})`. Modules are cached in `pageCache` after first load — the version suffix only prevents stale HTTP cache on reload.

### Page contract
Every page file exports an async `render(params?)` function returning either an **HTML string** or a **DOM Node**. DOM nodes are required when event listeners must be attached directly.

```js
export async function render() {
  const container = document.createElement('div');
  container.innerHTML = `...`;
  container.querySelector('#btn')?.addEventListener('click', handler);
  return container;   // Node — router calls container.appendChild()
}
// OR:
export async function render() {
  return `<div>...</div>`;  // String — router sets innerHTML
}
```

### Data layer
```
data/mockdb.json
  └─ Adapter (js/api/adapter.js)          localStorage persistence, 200ms simulated delay
       └─ endpoints.js                    named query helpers per domain
            └─ pages/*.js                 consume endpoint functions
```

`Adapter.query(entity, { where, sort, limit, offset, search, searchFields })` — filters an array from `mockData[entity]`. `where` values of `null`/`undefined` are ignored (no filter on that key).

`Adapter.getData()` — synchronous raw access to the in-memory mockData object. Used for non-array entities like `cashFlow` (keyed by `entityId`).

Mutations persist to localStorage via `Adapter._persist()`. **Reset Demo Data** in the floating toolbar calls `Adapter.resetData()` + `Auth.logout()` + `window.location.reload()`.

### State model
- `Auth` — session r/w to `localStorage['arttha_session']`. Session object: `{ userId, name, email, role, customerId, entities[], loggedInAt }`.
- `Store` — simple in-memory key-value (`Store.get(key)`, `Store.set(key, val)`). `currentEntity` is the active corporate entity ID, set on login and updated by entity selectors.

### Three user roles
| Role | Default user | Home route |
|------|-------------|------------|
| `retail` | Sarah Mitchell (`USR-001`) | `#retail/dashboard` |
| `corporate` | James Hartwell (`USR-002`) | `#corporate/dashboard` |
| `admin` | Elena Vasquez (`USR-003`) | `#admin/audit` |

Quick-switch via the floating gear toolbar (bottom-right) — no page reload required.

### Currency handling
Always use `formatCurrency(amount, currency)` from `js/utils/format.js`. Default currency is `'USD'`. Never hardcode `'AED'` — all accounts and transactions in the mockdb are USD unless the record has an explicit `currency` field.

For dashboards that display totals across multiple accounts, use `groupBalancesByCurrency(accounts, field)` to avoid cross-currency arithmetic. It returns `[{ currency, total }, ...]` sorted by total descending.

### Icons (`js/utils/icons.js`)
`icon(name, size)` returns an inline SVG string. Returns empty string for unknown names — no throw. To add an icon, add a new key to the `icons` object following the existing Feather/Lucide SVG pattern.

### Charts (`js/components/chart.js`)
Four pure-function chart renderers that return HTML strings: `donutChart`, `barChart`, `horizontalStackedBar`, `sparkline`. No external chart library.

## Adding a New Page

1. Create `js/pages/your-page.js` exporting `async function render() { ... }`
2. Add route in `js/router.js` `routes` object
3. Add nav link in `js/components/sidebar.js`

## GitHub Pages Deployment

The repo deploys to `https://anonymous-shubh.github.io/arttha-corporate-banking-portal/`.

- `.nojekyll` in root is **required** — without it, GitHub Pages runs Jekyll which interferes with ES module imports
- Enable in repo Settings → Pages → Branch: `master` → folder: `/ (root)`
- `fetch('./data/mockdb.json')` resolves relative to the document URL (not the module URL), so it works correctly on both localhost and GitHub Pages
