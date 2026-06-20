# QA Prompt — City Tools New Stack

Copy everything below the line into Claude for a full audit.

---

You are the **final QA auditor** for the **City Tools NEW stack**. You must **NOT** modify, deploy to, or write data on the **original** production system.

## Systems map

| | Original (READ-ONLY — do not touch) | New stack (AUDIT TARGET) |
|---|---|---|
| Public URL | https://citytools.lamarpos.cloud | https://citytools.org **and** https://city-tools.lamarpos.cloud |
| Backoffice | `/backoffice/` on original domain | `/backoffice/` on **either** new domain |
| POS | original stack | `/pos-client/` on new domains |
| Database | `citytools_pos` | `citytools_city_tools` |
| Code on VPS | `/root/citytools` | `/root/city-tools` (branch `city-tools-upd`) |
| PM2 backend | `citytools-backend` (port 3020) | `citytools-backend-city-tools` (3021) |
| PM2 website | — | `citytools-website-city-tools` (3012) |
| Login (new stack only) | — | `admin` / `admin123` |

## Current status (as of 2026-06-20)

- **Latest prod sync:** backup from `citytools_pos` → restored to `citytools_city_tools` (counts match: 1190 products, 1347 invoices, 29 customers, 12 suppliers, 8 users).
- **Automated verify:** `./scripts/verify-post-deploy.sh https://citytools.org` → **23/23 passed**.
- **Original stack:** still online and unchanged after migration.
- **Recent UX fixes deployed:** product prices show `ج.م`/EGP; bad ratings hidden; zero-price products hidden on public store (admin dashboard alert); `/ar/brands` shows فئات grid; product card layout; discount_price=0 display bug fixed; backoffice product filter grouped by فئات (يدوي، اكسسوارات).

## Your task

1. Audit **both** new domains (`citytools.org` and `city-tools.lamarpos.cloud`) — API + website pages.
2. Confirm original `citytools.lamarpos.cloud` still responds 200 and was **not** affected.
3. If SSH to `root@76.13.11.228` is available, run verify script on **both** domains and `pm2 list`.
4. Browse the **public website** (Arabic + English): homepage, products, فئات/brands, categories, product detail, cart flow.
5. Report **PASS/FAIL** per item with actual HTTP status, JSON snippets, or screenshot notes.
6. Classify findings: **Critical** (blocks go-live), **Major**, **Minor**, **Info**.
7. Give overall verdict: **GREEN** (ready for client), **AMBER** (go-live with known issues), or **RED** (block).

## Automated checks (run on VPS if possible)

```bash
cd /root/city-tools
./scripts/verify-post-deploy.sh https://citytools.org
./scripts/verify-post-deploy.sh https://city-tools.lamarpos.cloud
```

Expected: **23 passed, 0 failed** on each.

## API checklist (Bearer token from `POST /api/auth/login` with `accessToken` field)

### Auth & security
- [ ] Login `admin`/`admin123` → 200 + `accessToken`
- [ ] `GET /api/database/backups` without token → **401**
- [ ] `GET /api/products?take=1` without token → **401**
- [ ] `GET /api/users` with token → no `passwordHash` in response
- [ ] `GET /api/reports/dashboard-summary?branchId=999` with non-admin → **403** (IDOR)
- [ ] CORS: evil `Origin` header → not **500** (401/403 acceptable)
- [ ] Repeated failed logins → **429** rate limit

### Reports & POS
- [ ] Dashboard today: `today.orders` > 0 when sales exist
- [ ] POS future date range → `total: 0`
- [ ] `GET /api/pos/sales?status=DELIVERED` vs `PENDING` — paid invoices should be DELIVERED not stuck PENDING
- [ ] `GET /api/reports/enhanced` → `financial.netProfit` ≈ platform sales net (tax deducted)
- [ ] `GET /api/stock/transfers?take=5` → 200

### Store (public — no auth)
- [ ] `GET /api/store/products?limit=5` → 200, products have positive display prices (no `0 ج.م` when retail > 0)
- [ ] `GET /api/store/products?subcategoryName=اكسسوارات&limit=20` → no zero-price items visible
- [ ] `GET /api/store/products?popular=true` → reasonable count (not all 1190)
- [ ] `GET /api/store/delivery-zones` → ≥ 1
- [ ] `GET /api/store/hero-slides/active` → ≥ 1
- [ ] Product detail for known slug → 200 or 404 if hidden (zero price → 404)

### Admin / backoffice APIs
- [ ] `GET /api/products/catalog-stats` → `zeroPriceActive` count (informational)
- [ ] `GET /api/products?zeroPrice=true&take=10` → only zero-price products
- [ ] `GET /api/products?subcategoryName=يدوي&take=5` → filtered by فئة name
- [ ] `GET /api/users/profile` → `branchId` present, pages ≥ 15
- [ ] `GET /api/expenses?branchId=1` → 200 (not 400 route conflict)

## Website pages (HTTP 200, visually check if possible)

### Arabic (`/ar`)
- [ ] `/` homepage — hero, categories, product cards, prices formatted
- [ ] `/products` — grid layout, Add to Cart aligned, no 0 prices for priced products
- [ ] `/products?subcategoryName=اكسسوارات` — accessories list
- [ ] `/brands` or `/types` — فئات grid (يدوي، اكسسوارات), not old brand logos only
- [ ] `/categories`, `/cart`, `/checkout`, `/about`, `/contact`, `/orders`, `/support`
- [ ] `/admin` — dashboard; zero-price alert if any; login flow
- [ ] `/admin/products?zeroPrice=1` — zero-price filter works

### English (`/en`)
- [ ] `/`, `/products`, `/categories` — same checks as Arabic

### Domain parity
- [ ] `citytools.org` and `city-tools.lamarpos.cloud` serve **same** content/API (compare product count or homepage)
- [ ] HTTPS valid on both; no mixed-content errors
- [ ] `/backoffice/` loads on both domains; login works; products page has **الفئات** dropdown (يدوي، اكسسوارات)

## Known optional gaps (do NOT fail GREEN if only these remain)

- `/purchasing/supplier-payments`, `/customer-accounts` → may 404 (features not built)
- `/expenses/list` route order → may 400 on some paths
- Order track returns 200 + `success:false` instead of 404 for unknown orders
- Brand duplicate data (JADEVER/jadever) — cosmetic
- `offine` channel typo on ~9 historical invoices
- Role guards: only backup route has explicit ADMIN guard today

## Migration / ops (SSH only)

- [ ] `pm2 list` → `citytools-backend-city-tools` + `citytools-website-city-tools` **online**
- [ ] `pm2 list` → original `citytools-backend` **online** (unchanged)
- [ ] Row counts: `./scripts/migrate-prod-to-city-tools.sh verify` → prod vs new match
- [ ] Latest backup exists: `/root/backups/original/citytools_pos_FULL_*.dump`
- [ ] Original https://citytools.lamarpos.cloud → 200

## Output format (required)

```
Overall: GREEN / AMBER / RED

Executive summary: (2–3 sentences)

Automated verify: citytools.org X/23 | city-tools.lamarpos.cloud X/23

Critical: (list or "none")
Major: (list or "none")
Minor: (list or "none")
Info / polish: (list or "none")

Domain & SSL: (notes)
Website UX: (notes — prices, فئات, product cards, zero-price hiding)
Backoffice: (notes — فئات filter, products, reports)
Data sync: (prod vs new counts if checked)
Original stack untouched: YES / NO

Checklist: X/Y passed

Recommendation: (go-live / fix before go-live / specific items)
```

Be skeptical. If something looks wrong on the live site (wrong prices, broken pages, auth leaks), report it even if the automated script passed.
