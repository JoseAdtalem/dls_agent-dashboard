"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { PortfolioItem } from "@/types/item";
import HeroBanner from "@/components/HeroBanner";
import FilterBar from "@/components/FilterBar";
import type { FilterState } from "@/components/FilterBar";
import ItemGrid from "@/components/ItemGrid";
import InstructionModal from "@/components/InstructionModal";
import { filterOptionsFromItems } from "@/lib/filterOptionsFromItems";
import { fetchAppConfig, type AppConfig } from "@/lib/appConfig";
import { fetchItems } from "@/lib/itemsApi";

type HomeClientProps = {
  fallbackItems?: PortfolioItem[];
};

export default function HomeClient({ fallbackItems = [] }: HomeClientProps) {
  const [items, setItems] = useState<PortfolioItem[]>(fallbackItems);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    institutions: [],
    roles: [],
    types: []
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [appConfig, setAppConfig] = useState<AppConfig | null>(null);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchItems();
      setItems(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to load cards";
      setError(message);
      if (fallbackItems.length > 0) {
        setItems(fallbackItems);
      }
    } finally {
      setLoading(false);
    }
  }, [fallbackItems]);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  useEffect(() => {
    fetchAppConfig()
      .then(setAppConfig)
      .catch(() => null);
  }, []);

  const { institutionOptions, roleOptions, typeOptions } = useMemo(
    () => filterOptionsFromItems(items),
    [items]
  );

  const handleFilterToggle = (group: keyof FilterState, value: string) => {
    setFilters((current) => {
      const set = new Set(current[group]);
      if (set.has(value)) {
        set.delete(value);
      } else {
        set.add(value);
      }
      return { ...current, [group]: Array.from(set) };
    });
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesInstitution =
        filters.institutions.length === 0 || filters.institutions.includes(item.institution);
      const matchesRole = filters.roles.length === 0 || filters.roles.includes(item.role);
      const matchesType = filters.types.length === 0 || filters.types.includes(item.type);
      const searchableText = [
        item.title,
        item.shortDescription,
        item.description,
        item.institution,
        item.role,
        item.type,
        ...item.tags
      ]
        .join(" ")
        .toLowerCase();
      const matchesSearch = searchableText.includes(searchQuery.trim().toLowerCase());
      return matchesInstitution && matchesRole && matchesType && matchesSearch;
    });
  }, [items, filters, searchQuery]);

  return (
    <main className="page">
      <div className="hero-shell">
        <HeroBanner
          title="DLS COPILOT AI RESOURCES HUB"
          subtitle="Your one‑stop destination for Agents, Prompt Templates, and best practices to make AI work for you. It equips DLS teams with ready‑to‑use resources that boost productivity, confidence, and responsible AI adoption."
          videoUrl="/assets/banner/hero.mp4"
          logoUrl="/assets/logos/covista-mark.png"
          onOpenInstructions={() => setIsModalOpen(true)}
        />
      </div>
      <section className="content-shell">
        <div className="dashboard-sticky-bar">
          <h2 className="dashboard-title">Welcome to Covista&apos;s DLS Copilot Resource Dashboard</h2>
          <div className="dashboard-controls">
            <label className="search-wrap" htmlFor="resource-search">
              <span className="search-label">Search</span>
              <input
                id="resource-search"
                className="search-input"
                type="search"
                placeholder="Search title, role, institution, tags..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
              />
            </label>
            <p className="results-count">
              {loading
                ? "Loading…"
                : `Showing ${filteredItems.length} of ${items.length}`}
            </p>
            <Link className="btn btn-secondary" href="/admin/">
              Manage cards
            </Link>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsFilterOpen((current) => !current)}
            >
              {isFilterOpen ? "Hide filters" : "Show filters"}
            </button>
          </div>
        </div>

        {appConfig?.storage === "local" ? (
          <p className="admin-status admin-local-banner">
            Local dev mode — cards loaded from{" "}
            <code className="admin-code">{appConfig.localFile ?? "data/local-items.json"}</code>
          </p>
        ) : null}

        {error ? (
          <p className="admin-status">
            {error}
            {fallbackItems.length > 0 ? " Showing bundled fallback data." : ""}{" "}
            <button type="button" className="btn btn-secondary" onClick={() => void loadItems()}>
              Retry
            </button>
          </p>
        ) : null}

        <div className="catalog-layout">
          <aside className={`filter-sidebar ${isFilterOpen ? "open" : "closed"}`}>
            <div className="filter-sidebar-scroll">
              <FilterBar
                filters={filters}
                onToggle={handleFilterToggle}
                institutionOptions={institutionOptions}
                roleOptions={roleOptions}
                typeOptions={typeOptions}
              />
            </div>
          </aside>
          <section className="cards-region">
            {loading && items.length === 0 ? (
              <p className="admin-lead">Loading resources…</p>
            ) : (
              <ItemGrid items={filteredItems} />
            )}
          </section>
        </div>
      </section>
      <InstructionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        demoVideoUrl="https://cdn.coverr.co/videos/coverr-laptop-over-the-shoulder-1577/1080p.mp4"
      />
    </main>
  );
}
