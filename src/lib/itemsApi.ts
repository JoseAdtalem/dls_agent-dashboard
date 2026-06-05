import type { PortfolioItem } from "@/types/item";
import { getAdminApiKey } from "@/lib/adminAuth";

function apiBase(): string {
  const base = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "";
  if (base) {
    return base;
  }
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return "";
}

function adminHeaders(): HeadersInit {
  const headers: HeadersInit = { "Content-Type": "application/json" };
  const key = getAdminApiKey();
  if (key) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

async function parseJson<T>(response: Response): Promise<T> {
  const data = (await response.json()) as T & { error?: unknown };
  if (!response.ok) {
    const err =
      typeof data.error === "string"
        ? data.error
        : response.statusText || "Request failed";
    throw new Error(err);
  }
  return data as T;
}

export async function fetchItems(): Promise<PortfolioItem[]> {
  const response = await fetch(`${apiBase()}/api/items/`, {
    method: "GET",
    cache: "no-store"
  });
  return parseJson<PortfolioItem[]>(response);
}

export async function createItem(item: PortfolioItem, sortOrder?: number): Promise<PortfolioItem> {
  const response = await fetch(`${apiBase()}/api/items/`, {
    method: "POST",
    headers: adminHeaders(),
    body: JSON.stringify({ ...item, sortOrder })
  });
  return parseJson<PortfolioItem>(response);
}

export async function updateItem(
  id: string,
  item: PortfolioItem,
  sortOrder?: number
): Promise<PortfolioItem> {
  const response = await fetch(`${apiBase()}/api/items/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: adminHeaders(),
    body: JSON.stringify({ ...item, sortOrder })
  });
  return parseJson<PortfolioItem>(response);
}

export async function deleteItem(id: string): Promise<void> {
  const response = await fetch(`${apiBase()}/api/items/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: adminHeaders()
  });
  await parseJson<{ ok: boolean }>(response);
}

export async function reorderItems(
  order: { id: string; sortOrder: number }[]
): Promise<void> {
  const response = await fetch(`${apiBase()}/api/items/reorder/`, {
    method: "PUT",
    headers: adminHeaders(),
    body: JSON.stringify(order)
  });
  await parseJson<{ ok: boolean }>(response);
}
