import type { PortfolioItem } from "@/types/item";
import ItemCard from "@/components/ItemCard";

type ItemGridProps = {
  items: PortfolioItem[];
};

export default function ItemGrid({ items }: ItemGridProps) {
  if (items.length === 0) {
    return (
      <section className="empty-state">
        <h2>No items found</h2>
        <p>Try another filter tag to discover more items.</p>
      </section>
    );
  }

  return (
    <section className="grid" aria-live="polite">
      {items.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </section>
  );
}
