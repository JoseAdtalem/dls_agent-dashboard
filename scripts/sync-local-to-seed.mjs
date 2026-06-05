/**
 * Copy local dev cards into src/data/items.json (e.g. before static CDN build).
 * Usage: node scripts/sync-local-to-seed.mjs
 */
import { copyFileSync, existsSync } from "fs";
import { join } from "path";

const root = process.cwd();
const localFile = join(root, "data/local-items.json");
const seedFile = join(root, "src/data/items.json");

if (!existsSync(localFile)) {
  console.error("No data/local-items.json found. Run npm run dev and save cards in admin first.");
  process.exit(1);
}

copyFileSync(localFile, seedFile);
console.log("Copied data/local-items.json → src/data/items.json");
