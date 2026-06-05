# Fix "Failed to load items"

This error means the API cannot connect to **Neon Postgres**. You need a `.env.local` file (not just `.env.example`).

## Step 1 — Create a Neon database

1. Go to [https://neon.tech](https://neon.tech) and sign in.
2. Create a project.
3. Copy the **connection string** (starts with `postgresql://`).

## Step 2 — Create `.env.local`

In the project root, create `.env.local`:

```bash
cp .env.example .env.local
```

Edit `.env.local` and set:

```env
DATABASE_URL=postgresql://YOUR_USER:YOUR_PASSWORD@YOUR_HOST/neondb?sslmode=require
ADMIN_API_KEY=pick-a-long-random-secret
ALLOWED_ORIGIN=http://localhost:3000
```

Use your real Neon connection string for `DATABASE_URL`.

## Step 3 — Seed the database

```bash
npm run db:seed
```

You should see `Done. Seeded 25 items.` (or your current card count).

### Corporate network / SSL error

If you see `self-signed certificate in certificate chain`, your company proxy is intercepting HTTPS. Use:

```bash
npm run db:seed:corp
```

Same for local dev after seeding:

```bash
npm run dev:corp
```

(Vercel production is not affected — this is only a local Node.js + corporate proxy issue.)

## Step 5 — Verify

Open in the browser:

- http://localhost:3000/api/items/

You should see a JSON array of cards, not `{"error":"..."}`.

Then open:

- http://localhost:3000/ — dashboard loads from the database
- http://localhost:3000/admin/ — paste `ADMIN_API_KEY` → Save key → edit → **Save to database**
