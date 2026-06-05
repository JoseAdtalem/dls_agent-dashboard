import type { PortfolioItem } from "@/types/item";
import { getSql } from "@/lib/db";
import type { PortfolioItemInput } from "@/lib/itemSchema";
import { isLocalFileStorage } from "@/lib/storageMode";
import {
  createLocalItem,
  deleteLocalItem,
  listLocalItems,
  reorderLocalItems,
  updateLocalItem
} from "@/lib/localItemsStore";

export type PortfolioItemRow = {
  id: string;
  title: string;
  icon: string;
  institution_icon: string | null;
  description: string;
  short_description: string;
  image: string;
  institution: string;
  role: string;
  type: string;
  tags: string[];
  learn_more_url: string;
  open_url: string;
  sort_order: number;
  updated_at: string;
};

export function rowToItem(row: PortfolioItemRow): PortfolioItem {
  return {
    id: row.id,
    title: row.title,
    icon: row.icon,
    institutionIcon: row.institution_icon?.trim() || undefined,
    description: row.description,
    shortDescription: row.short_description,
    image: row.image,
    institution: row.institution,
    role: row.role,
    type: row.type,
    tags: Array.isArray(row.tags) ? row.tags : [],
    learnMoreUrl: row.learn_more_url,
    openUrl: row.open_url
  };
}

export async function listItems(): Promise<PortfolioItem[]> {
  if (isLocalFileStorage()) {
    return listLocalItems();
  }
  const sql = getSql();
  const rows = await sql`
    SELECT *
    FROM portfolio_items
    ORDER BY sort_order ASC, title ASC
  `;
  return (rows as PortfolioItemRow[]).map(rowToItem);
}

export async function createItem(input: PortfolioItemInput): Promise<PortfolioItem> {
  if (isLocalFileStorage()) {
    return createLocalItem(input);
  }
  const sql = getSql();
  const sortOrder = input.sortOrder ?? 0;
  const rows = await sql`
    INSERT INTO portfolio_items (
      id, title, icon, institution_icon, description, short_description,
      image, institution, role, type, tags, learn_more_url, open_url, sort_order
    ) VALUES (
      ${input.id},
      ${input.title},
      ${input.icon},
      ${input.institutionIcon ?? null},
      ${input.description},
      ${input.shortDescription},
      ${input.image},
      ${input.institution},
      ${input.role},
      ${input.type},
      ${JSON.stringify(input.tags)}::jsonb,
      ${input.learnMoreUrl},
      ${input.openUrl},
      ${sortOrder}
    )
    RETURNING *
  `;
  return rowToItem(rows[0] as PortfolioItemRow);
}

export async function updateItem(
  id: string,
  input: PortfolioItemInput
): Promise<PortfolioItem | null> {
  if (isLocalFileStorage()) {
    return updateLocalItem(id, input);
  }
  const sql = getSql();
  const sortOrder = input.sortOrder ?? 0;
  const rows = await sql`
    UPDATE portfolio_items SET
      title = ${input.title},
      icon = ${input.icon},
      institution_icon = ${input.institutionIcon ?? null},
      description = ${input.description},
      short_description = ${input.shortDescription},
      image = ${input.image},
      institution = ${input.institution},
      role = ${input.role},
      type = ${input.type},
      tags = ${JSON.stringify(input.tags)}::jsonb,
      learn_more_url = ${input.learnMoreUrl},
      open_url = ${input.openUrl},
      sort_order = ${sortOrder},
      updated_at = now()
    WHERE id = ${id}
    RETURNING *
  `;
  if (!rows.length) {
    return null;
  }
  return rowToItem(rows[0] as PortfolioItemRow);
}

export async function deleteItem(id: string): Promise<boolean> {
  if (isLocalFileStorage()) {
    return deleteLocalItem(id);
  }
  const sql = getSql();
  const rows = await sql`
    DELETE FROM portfolio_items WHERE id = ${id} RETURNING id
  `;
  return rows.length > 0;
}

export async function reorderItems(
  order: { id: string; sortOrder: number }[]
): Promise<void> {
  if (isLocalFileStorage()) {
    return reorderLocalItems(order);
  }
  const sql = getSql();
  for (const entry of order) {
    await sql`
      UPDATE portfolio_items
      SET sort_order = ${entry.sortOrder}, updated_at = now()
      WHERE id = ${entry.id}
    `;
  }
}

export function itemInputFromPortfolioItem(
  item: PortfolioItem,
  sortOrder?: number
): PortfolioItemInput {
  return {
    id: item.id,
    title: item.title,
    icon: item.icon,
    institutionIcon: item.institutionIcon,
    description: item.description,
    shortDescription: item.shortDescription,
    image: item.image,
    institution: item.institution,
    role: item.role,
    type: item.type,
    tags: item.tags,
    learnMoreUrl: item.learnMoreUrl,
    openUrl: item.openUrl,
    sortOrder
  };
}
