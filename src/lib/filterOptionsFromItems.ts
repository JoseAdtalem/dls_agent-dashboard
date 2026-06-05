import type { PortfolioItem } from "@/types/item";

export type FilterOption = { value: string; label: string };

function uniqueSorted(values: string[]): string[] {
  return [...new Set(values)]
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));
}

export function filterOptionsFromItems(items: PortfolioItem[]): {
  institutionOptions: FilterOption[];
  roleOptions: FilterOption[];
  typeOptions: FilterOption[];
} {
  return {
    institutionOptions: uniqueSorted(items.map((i) => i.institution)).map((v) => ({
      value: v,
      label: v
    })),
    roleOptions: uniqueSorted(items.map((i) => i.role)).map((v) => ({ value: v, label: v })),
    typeOptions: uniqueSorted(items.map((i) => i.type)).map((v) => ({ value: v, label: v }))
  };
}
