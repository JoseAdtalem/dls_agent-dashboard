# Agent Dashboard

A Next.js resource dashboard with filtering, admin card management, and **Neon Postgres** persistence via API routes.

## Features

- Hero video banner with title and CTA
- Multi-category filtering (`Institution`, `Role`, `Type`) and search
- Responsive card grid with institution icons, tags, and action buttons
- Admin UI at `/admin/` for add/edit/remove cards
- **Neon-backed API** — cards load from `/api/items` at runtime
- **Static CDN export** — optional `npm run build:static` for `out/` deploy

## Architecture

```text
Static CDN (out/)          API host (Vercel / Node)
  ├── /                    ├── GET  /api/items
  ├── /admin/              ├── POST /api/items          (admin)
  └── /assets/*            ├── PUT  /api/items/[id]     (admin)
                           └── DELETE /api/items/[id]   (admin)
                                    │
                                    ▼
                              Neon Postgres
```

## Setup

### 1. Environment

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Neon Postgres connection string (API deploy) |
| `ADMIN_API_KEY` | Secret for admin save/delete |
| `NEXT_PUBLIC_API_URL` | API base URL for static CDN build (e.g. `https://your-api.vercel.app`) |
| `ALLOWED_ORIGIN` | CDN origin(s) for CORS, comma-separated |

### 2. Database

Create a [Neon](https://neon.tech) project, then seed:

```bash
DATABASE_URL="postgresql://..." npm run db:seed
```

This runs the migration and loads cards from `src/data/items.json`.

### 3. Local development

```bash
npm install
npm run dev
```

- Dashboard: http://localhost:3000/
- Admin: http://localhost:3000/admin/
- API uses same origin when `NEXT_PUBLIC_API_URL` is empty

Paste `ADMIN_API_KEY` in the admin page before **Save to database**.

## Deployment

Full guide: **[DEPLOY.md](./DEPLOY.md)**

### API (Vercel + Neon)

1. Deploy this repo to Vercel (default Next.js build — see `vercel.json`).
2. Set env vars: `DATABASE_URL`, `ADMIN_API_KEY`, `ALLOWED_ORIGIN` (your CDN URL).
3. Run `npm run db:seed` once with production `DATABASE_URL` (uses `data/local-items.json`).

### Static front-end (CDN)

1. Copy `.env.cdn.example` → `.env.cdn` and set `NEXT_PUBLIC_API_URL` to your Vercel API URL.
2. Run `npm run prepare:cdn` (syncs cards + builds `out/`).
3. Upload the entire **`out/`** folder to Azure Blob, S3, or GitHub Pages.

Card images and videos stay in `public/assets/` on the CDN.

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Dev server with API routes |
| `npm run build` | Production build (API + pages, no static export) |
| `npm run build:static` | Static `out/` for CDN (API routes excluded) |
| `npm run prepare:cdn` | Sync local cards + build `out/` for CDN upload |
| `npm run db:seed` | Migrate + seed Neon from `items.json` |
| `npm run preview` | Serve `out/` locally |

## Data model

Cards match `PortfolioItem` in `src/types/item.ts`. `src/data/items.json` is the **seed file** only — runtime data comes from Neon.

## Assets

- `public/assets/banner/hero.mp4` — hero video
- `public/assets/cardbanner/` — card banner images (`/assets/cardbanner/name.png` in Image URL)
- `public/assets/institutions_icons/` — institution marks (see `src/lib/institutionIcons.ts`)

## Admin

1. Open `/admin/`
2. Enter **Admin API key** (matches `ADMIN_API_KEY`)
3. Edit cards → **Save to database**
4. Dashboard reloads data from the API automatically
