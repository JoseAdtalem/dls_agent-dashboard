import itemsData from "@/data/items.json";
import type { PortfolioItem } from "@/types/item";
import HomeClient from "@/components/HomeClient";

const fallbackItems = itemsData as PortfolioItem[];

export default function Page() {
  return <HomeClient fallbackItems={fallbackItems} />;
}
