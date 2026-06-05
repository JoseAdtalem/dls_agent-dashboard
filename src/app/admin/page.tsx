import itemsData from "@/data/items.json";
import type { PortfolioItem } from "@/types/item";
import AdminClient from "@/components/AdminClient";

const fallbackItems = itemsData as PortfolioItem[];

export default function AdminPage() {
  return <AdminClient fallbackItems={fallbackItems} />;
}
