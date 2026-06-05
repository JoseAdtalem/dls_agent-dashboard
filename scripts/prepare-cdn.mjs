/**
 * Prepare static CDN package in out/
 * 1. Sync data/local-items.json → src/data/items.json (fallback bundle)
 * 2. Build with NEXT_PUBLIC_API_URL baked in
 *
 * Setup: cp .env.cdn.example .env.cdn and set your Vercel API URL
 * Usage: npm run prepare:cdn
 */
import { spawnSync } from "child_process";
import { existsSync } from "fs";
import { join } from "path";
import { loadEnvFile } from "./load-env-file.mjs";

const root = process.cwd();

loadEnvFile(join(root, ".env.cdn"));
loadEnvFile(join(root, ".env.local"));

const apiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
if (!apiUrl || apiUrl.includes("REPLACE-WITH")) {
  console.error(`
NEXT_PUBLIC_API_URL is required for the CDN build.

1. Deploy the API to Vercel first (see DEPLOY.md)
2. Copy .env.cdn.example → .env.cdn
3. Set NEXT_PUBLIC_API_URL=https://your-api.vercel.app
4. Run: npm run prepare:cdn
`);
  process.exit(1);
}

console.log("Syncing local cards → src/data/items.json...");
const sync = spawnSync("node", ["scripts/sync-local-to-seed.mjs"], {
  stdio: "inherit",
  cwd: root
});
if (sync.status !== 0) {
  process.exit(sync.status ?? 1);
}

console.log(`\nBuilding static export (API → ${apiUrl})...\n`);
const build = spawnSync("node", ["scripts/build-static.mjs"], {
  stdio: "inherit",
  cwd: root,
  env: { ...process.env, NEXT_PUBLIC_API_URL: apiUrl, STATIC_EXPORT: "true" }
});

if (build.status === 0) {
  console.log(`
✓ CDN package ready: upload the entire out/ folder to your CDN.

  Dashboard:  /
  Admin:      /admin/
  Assets:     /assets/

  Cards load from: ${apiUrl}/api/items/
`);
}

process.exit(build.status ?? 1);
