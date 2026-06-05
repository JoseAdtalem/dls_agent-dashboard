import { readFile, writeFile, mkdir } from "fs/promises";
import path from "path";
import type { PortfolioItem } from "@/types/item";
import type { PortfolioItemInput } from "@/lib/itemSchema";

const DATA_DIR = path.join(process.cwd(), "data");
const LOCAL_FILE = path.join(DATA_DIR, "local-items.json");
const SEED_FILE = path.join(process.cwd(), "src/data/items.json");

async function readAll(): Promise<PortfolioItem[]> {
  try {
    const raw = await readFile(LOCAL_FILE, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      throw new Error("Invalid local-items.json");
    }
    return parsed as PortfolioItem[];
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code !== "ENOENT") {
      throw err;
    }
    await mkdir(DATA_DIR, { recursive: true });
    const seed = await readFile(SEED_FILE, "utf8");
    await writeFile(LOCAL_FILE, seed, "utf8");
    return JSON.parse(seed) as PortfolioItem[];
  }
}

async function writeAll(items: PortfolioItem[]): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(LOCAL_FILE, JSON.stringify(items, null, 2) + "\n", "utf8");
}

function inputToItem(input: PortfolioItemInput): PortfolioItem {
  return {
    id: input.id,
    title: input.title,
    icon: input.icon,
    institutionIcon: input.institutionIcon,
    description: input.description,
    shortDescription: input.shortDescription,
    image: input.image,
    institution: input.institution,
    role: input.role,
    type: input.type,
    tags: input.tags,
    learnMoreUrl: input.learnMoreUrl,
    openUrl: input.openUrl
  };
}

export function getLocalItemsPath(): string {
  return "data/local-items.json";
}

export async function listLocalItems(): Promise<PortfolioItem[]> {
  return readAll();
}

export async function createLocalItem(input: PortfolioItemInput): Promise<PortfolioItem> {
  const items = await readAll();
  if (items.some((row) => row.id === input.id)) {
    throw new Error(`Item with id "${input.id}" already exists`);
  }
  const item = inputToItem(input);
  const index = Math.min(input.sortOrder ?? 0, items.length);
  items.splice(index, 0, item);
  await writeAll(items);
  return item;
}

export async function updateLocalItem(
  id: string,
  input: PortfolioItemInput
): Promise<PortfolioItem | null> {
  const items = await readAll();
  const index = items.findIndex((row) => row.id === id);
  if (index === -1) {
    return null;
  }
  const updated = inputToItem({ ...input, id });
  items[index] = updated;
  await writeAll(items);
  return updated;
}

export async function deleteLocalItem(id: string): Promise<boolean> {
  const items = await readAll();
  const next = items.filter((row) => row.id !== id);
  if (next.length === items.length) {
    return false;
  }
  await writeAll(next);
  return true;
}

export async function reorderLocalItems(
  order: { id: string; sortOrder: number }[]
): Promise<void> {
  const items = await readAll();
  const byId = new Map(items.map((row) => [row.id, row]));
  const sorted = [...order].sort((a, b) => a.sortOrder - b.sortOrder);
  const reordered: PortfolioItem[] = [];
  for (const entry of sorted) {
    const row = byId.get(entry.id);
    if (row) {
      reordered.push(row);
      byId.delete(entry.id);
    }
  }
  for (const row of byId.values()) {
    reordered.push(row);
  }
  await writeAll(reordered);
}
