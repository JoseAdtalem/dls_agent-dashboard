"use client";

import type { FilterOption } from "@/lib/filterOptionsFromItems";

export type { FilterOption };

/** Empty arrays = no filter in that category (show all). */
export type FilterState = {
  institutions: string[];
  roles: string[];
  types: string[];
};

type FilterBarProps = {
  filters: FilterState;
  onToggle: (group: keyof FilterState, value: string) => void;
  institutionOptions: FilterOption[];
  roleOptions: FilterOption[];
  typeOptions: FilterOption[];
};

export default function FilterBar({
  filters,
  onToggle,
  institutionOptions,
  roleOptions,
  typeOptions
}: FilterBarProps) {
  const isChecked = (group: keyof FilterState, value: string) => filters[group].includes(value);

  return (
    <div className="filter-panel-card">
      <div className="filter-panel-header">
        <h2 className="filter-panel-title">Filters</h2>
      </div>
      <div className="filter-panel-body">
        <section className="filter-section" aria-labelledby="filter-institutions-heading">
          <h3 id="filter-institutions-heading" className="filter-section-heading">
            Institutions
          </h3>
          <ul className="filter-option-list">
            {institutionOptions.map((opt) => (
              <li key={opt.value}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isChecked("institutions", opt.value)}
                  className={`filter-option ${isChecked("institutions", opt.value) ? "is-selected" : ""}`}
                  onClick={() => onToggle("institutions", opt.value)}
                >
                  <span className="filter-option-mark" aria-hidden="true" />
                  <span className="filter-option-label">{opt.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <hr className="filter-section-rule" />

        <section className="filter-section" aria-labelledby="filter-role-heading">
          <h3 id="filter-role-heading" className="filter-section-heading">
            Role
          </h3>
          <ul className="filter-option-list">
            {roleOptions.map((opt) => (
              <li key={opt.value}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isChecked("roles", opt.value)}
                  className={`filter-option ${isChecked("roles", opt.value) ? "is-selected" : ""}`}
                  onClick={() => onToggle("roles", opt.value)}
                >
                  <span className="filter-option-mark" aria-hidden="true" />
                  <span className="filter-option-label">{opt.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <hr className="filter-section-rule" />

        <section className="filter-section" aria-labelledby="filter-type-heading">
          <h3 id="filter-type-heading" className="filter-section-heading">
            Type
          </h3>
          <ul className="filter-option-list">
            {typeOptions.map((opt) => (
              <li key={opt.value}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isChecked("types", opt.value)}
                  className={`filter-option ${isChecked("types", opt.value) ? "is-selected" : ""}`}
                  onClick={() => onToggle("types", opt.value)}
                >
                  <span className="filter-option-mark" aria-hidden="true" />
                  <span className="filter-option-label">{opt.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
