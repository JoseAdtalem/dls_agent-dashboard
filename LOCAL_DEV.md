# Local admin (no Neon required)

Use this to add/remove cards on your machine before deploying to a CDN.

## Quick start

```bash
npm install
npm run dev
```

Do **not** set `DATABASE_URL` in `.env.local` (or leave the file empty).

1. Open http://localhost:3000/admin/
2. Add or edit cards
3. Click **Save changes** (no API key needed)
4. Open http://localhost:3000/ and refresh to see updates

Cards are stored in **`data/local-items.json`** (created automatically from `src/data/items.json` the first time).

## Before uploading static files to a CDN

If you are not using the API on Vercel yet, you can bake cards into the build:

```bash
npm run local:sync-seed   # copies data/local-items.json → src/data/items.json
npm run build:static
```

Upload `out/` to your CDN. The dashboard will use bundled `items.json` as fallback until `NEXT_PUBLIC_API_URL` points to a live API.

## When you are ready for production (Neon)

1. Add `DATABASE_URL` and `ADMIN_API_KEY` to `.env.local` / Vercel
2. Run `npm run db:seed`
3. Deploy API to Vercel, static site to CDN with `NEXT_PUBLIC_API_URL`

See [SETUP_NEON.md](./SETUP_NEON.md).
