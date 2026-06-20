# City Tools Platform (New Stack)

Standalone repo for the **new** City Tools system — public website, backoffice, POS, and API.  
Does **not** include the legacy stack at `citytools.lamarpos.cloud`.

## Live URLs

| Service | URL |
|---------|-----|
| **Website** | https://citytools.org |
| **Mirror** | https://city-tools.lamarpos.cloud |
| **Backoffice** | `/backoffice/` on either domain |
| **POS** | `/pos-client/` on either domain |
| **API** | `/api` on either domain |

**Legacy (do not deploy from this repo):** https://citytools.lamarpos.cloud · DB `citytools_pos` · VPS path `/root/citytools`

## Repo structure

```
backend/          NestJS API (Prisma + PostgreSQL)
website/          Next.js public storefront + website admin
backoffice/       React admin panel (Vite)
pos-client/       React POS (Vite)
scripts/          Deploy, migrate, verify, QA docs
deploy-city-tools.sh   VPS first-time / full deploy script
```

## VPS production layout

| Item | Value |
|------|--------|
| Code path | `/root/city-tools` |
| Database | `citytools_city_tools` |
| DB user | `citytools_app` |
| PM2 backend | `citytools-backend-city-tools` (port **3021**) |
| PM2 website | `citytools-website-city-tools` (port **3012**) |
| Default login | `admin` / `admin123` (reset after prod restore) |

## Quick start (local)

### Backend
```bash
cd backend
cp .env.example .env   # edit DATABASE_URL
npm install
npx prisma generate
npx prisma migrate deploy
npm run start:dev
```

### Website
```bash
cd website
cp .env.example .env.production.local
npm install
npm run dev
```

### Backoffice & POS
```bash
cd backoffice   # or pos-client
npm install
npm run dev
```

Point `NEXT_PUBLIC_API_URL` / API base URL at your local backend (`http://localhost:5000/api` or as configured).

## Deploy (VPS)

```bash
cd /root/city-tools
git pull origin main
cd backend && npm run build && pm2 restart citytools-backend-city-tools
cd ../website && npm run build && pm2 restart citytools-website-city-tools
cd ../backoffice && npm run build
chmod +x scripts/verify-post-deploy.sh
./scripts/verify-post-deploy.sh https://citytools.org
```

First-time server setup: see `deploy-city-tools.sh`.

## Sync data from original production

Read-only backup from legacy DB, restore into **new** DB only:

```bash
cd /root/city-tools
chmod +x scripts/migrate-prod-to-city-tools.sh
./scripts/migrate-prod-to-city-tools.sh backup
AUTO_YES=1 ./scripts/migrate-prod-to-city-tools.sh restore
./scripts/migrate-prod-to-city-tools.sh verify
```

Full docs: `scripts/MIGRATE-PROD-TO-CITY-TOOLS.md`

## QA

- Status doc: `scripts/STATUS.md`
- Claude QA prompt: `scripts/QA-PROMPT.md`
- Automated checks: `scripts/verify-post-deploy.sh` (expect **23/23**)

## What's intentionally excluded from this repo

- Legacy `/root/citytools` codebase
- `CityTools-Server-0.0.1` bundled old backend
- SQL backup dumps and portable PostgreSQL/Node bundles
- Windows-only dev shortcuts (`SETUP.bat`, etc.)

## Handoff notes (2026-06)

- Prod data synced; verify script green on `citytools.org`
- Store hides zero-price products; admin shows count via catalog-stats
- Website فئات: `/ar/brands` → types grid (يدوي، اكسسوارات)
- Backoffice products filter uses same grouped فئات
- Optional data cleanup: category `nameAr` labels, product `nameEn` for English locale
