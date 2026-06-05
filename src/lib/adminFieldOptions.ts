import type { PortfolioItem } from "@/types/item";
import { KNOWN_INSTITUTIONS } from "@/lib/institutionIcons";

function uniqueSorted(values: string[]): string[] {
  return [...new Set(values)]
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));
}

/** Default role values from bundled sample data. */
export const DEFAULT_ROLES = [
  "Everyone",
  "Innovation",
  "Instructional Technologist",
  "Leadership",
  "LXD",
  "Media"
] as const;

/** Default type values from bundled sample data. */
export const DEFAULT_TYPES = ["Agent", "Documentation", "Prompt Template"] as const;

export function adminFieldOptions(items: PortfolioItem[]): {
  institutions: string[];
  roles: string[];
  types: string[];
} {
  return {
    institutions: uniqueSorted([
      ...KNOWN_INSTITUTIONS,
      ...items.map((i) => i.institution)
    ]),
    roles: uniqueSorted([...DEFAULT_ROLES, ...items.map((i) => i.role)]),
    types: uniqueSorted([...DEFAULT_TYPES, ...items.map((i) => i.type)])
  };
}
