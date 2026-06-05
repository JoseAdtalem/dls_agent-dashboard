# Production deploy: CDN + Neon API

Two separate deployments:

| Part | What | Where |
|------|------|--------|
| **CDN** | Static HTML/JS/CSS + `public/assets/` | Azure Blob, S3, GitHub Pages, etc. |
| **API + DB** | `/api/items` + admin saves | Vercel + Neon Postgres |

Your **25 cards** (from local admin) live in `data/local-items.json`. Deploy scripts use that file.

---

## Step 1 — Neon database

1. Create a project at [neon.tech](https://neon.tech)
2. Copy the **connection string** (`postgresql://...`)

Seed from your local cards:

```bash
DATABASE_URL="postgresql://..." npm run db:seed
```

You should see `Done. Seeded 25 items.` (or your current count).

---

## Step 2 — API on Vercel

1. Push this repo to GitHub (if not already)
2. [vercel.com](https://vercel.com) → **Add New Project** → import the repo
3. **Do not** enable static export on Vercel — use default Next.js build
4. Set **Environment Variables** (Production):

   | Variable | Value |
   |----------|--------|
   | `DATABASE_URL` | Neon connection string |
   | `ADMIN_API_KEY` | A long random secret (save it — needed for `/admin/`) |
   | `ALLOWED_ORIGIN` | Your CDN URL, e.g. `https://dashboard.yourcompany.com` |

5. Deploy. Note the URL, e.g. `https://agent-dashboard-abc.vercel.app`

6. Verify:

   ```bash
   curl https://YOUR-API.vercel.app/api/items/
   ```

   Should return JSON array of cards.

   ```bash
   curl https://YOUR-API.vercel.app/api/config/
   ```

   Should show `"storage":"neon"`.

---

## Step 3 — Build CDN package

```bash
cp .env.cdn.example .env.cdn
```

Edit `.env.cdn`:

```env
NEXT_PUBLIC_API_URL=https://YOUR-API.vercel.app
```

Build:

```bash
npm run prepare:cdn
```

Output folder: **`out/`** — upload **everything inside** to your CDN.

### CDN URL notes

- Use **trailing slashes**: `/` and `/admin/` (already configured)
- Upload `public/assets/` content — it's inside `out/assets/`
- If using Azure Blob static website, enable `$web` container and set index document

---

## Step 4 — Test production

1. Open CDN URL → dashboard loads cards from Vercel API
2. Open CDN URL `/admin/` → enter `ADMIN_API_KEY` → edit → **Save to database**
3. Refresh dashboard — changes persist (Neon, shared for all users)

---

## Scripts reference

| Command | Purpose |
|---------|---------|
| `npm run dev` | Local dev (file storage, no Neon) |
| `npm run local:sync-seed` | Copy `data/local-items.json` → `src/data/items.json` |
| `npm run db:seed` | Migrate + seed Neon from local cards |
| `npm run prepare:cdn` | Sync + build `out/` for CDN upload |
| `npm run preview` | Serve `out/` locally on port 3000 |

---

## Updating content later

**With API live (recommended):**

1. Open `https://your-cdn.com/admin/`
2. Enter admin API key → edit → **Save to database**

**Rebuild CDN only if** you change front-end code or assets — not for card text changes.

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Dashboard shows old/fallback cards | `NEXT_PUBLIC_API_URL` wrong at CDN build time — rebuild with correct `.env.cdn` |
| CORS error in browser console | Set `ALLOWED_ORIGIN` on Vercel to exact CDN origin (no trailing slash) |
| Admin save fails | Check `ADMIN_API_KEY` matches Vercel env |
| `Failed to load items` | API down or `DATABASE_URL` missing on Vercel — check Vercel logs |
