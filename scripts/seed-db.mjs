/**
 * Seed Neon from data/local-items.json (preferred) or src/data/items.json
 * Reads DATABASE_URL from .env.local (or shell env).
 */
import { readFileSync, existsSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { neon } from "@neondatabase/serverless";
import { loadEnvFile } from "./load-env-file.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

loadEnvFile(join(root, ".env.local"));

const databaseUrl = process.env.DATABASE_URL?.trim();
if (!databaseUrl) {
  console.error(
    "Set DATABASE_URL in .env.local (or export it) to your Neon connection string."
  );
  process.exit(1);
}

const localFile = join(root, "data/local-items.json");
const seedFile = join(root, "src/data/items.json");
const sourceFile = existsSync(localFile) ? localFile : seedFile;

console.log(`Reading cards from ${sourceFile.replace(root + "/", "")}...`);
const items = JSON.parse(readFileSync(sourceFile, "utf8"));
const sql = neon(databaseUrl);

console.log("Running migration...");
await sql`
  CREATE TABLE IF NOT EXISTS portfolio_items (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    icon TEXT NOT NULL DEFAULT '📌',
    institution_icon TEXT,
    description TEXT NOT NULL DEFAULT '',
    short_description TEXT NOT NULL DEFAULT '',
    image TEXT NOT NULL DEFAULT '',
    institution TEXT NOT NULL DEFAULT '',
    role TEXT NOT NULL DEFAULT '',
    type TEXT NOT NULL DEFAULT '',
    tags JSONB NOT NULL DEFAULT '[]',
    learn_more_url TEXT NOT NULL DEFAULT '',
    open_url TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )
`;
await sql`
  CREATE INDEX IF NOT EXISTS portfolio_items_sort_order_idx ON portfolio_items (sort_order ASC)
`;

console.log("Seeding items...");
let sortOrder = 0;
for (const item of items) {
  const tags = JSON.stringify(item.tags ?? []);
  await sql`
    INSERT INTO portfolio_items (
      id, title, icon, institution_icon, description, short_description,
      image, institution, role, type, tags, learn_more_url, open_url, sort_order
    ) VALUES (
      ${item.id},
      ${item.title},
      ${item.icon ?? "📌"},
      ${item.institutionIcon ?? null},
      ${item.description ?? ""},
      ${item.shortDescription ?? ""},
      ${item.image ?? ""},
      ${item.institution ?? ""},
      ${item.role ?? ""},
      ${item.type ?? ""},
      ${tags}::jsonb,
      ${item.learnMoreUrl ?? ""},
      ${item.openUrl ?? ""},
      ${sortOrder}
    )
    ON CONFLICT (id) DO UPDATE SET
      title = EXCLUDED.title,
      icon = EXCLUDED.icon,
      institution_icon = EXCLUDED.institution_icon,
      description = EXCLUDED.description,
      short_description = EXCLUDED.short_description,
      image = EXCLUDED.image,
      institution = EXCLUDED.institution,
      role = EXCLUDED.role,
      type = EXCLUDED.type,
      tags = EXCLUDED.tags,
      learn_more_url = EXCLUDED.learn_more_url,
      open_url = EXCLUDED.open_url,
      sort_order = EXCLUDED.sort_order,
      updated_at = now()
  `;
  sortOrder += 1;
  console.log(`  ✓ ${item.id}`);
}

console.log(`Done. Seeded ${items.length} items.`);
