---
name: Next.js Portfolio Template
overview: Build a polished, CDN-ready Next.js template featuring filterable item cards, hero video banner, and an instruction/demo modal, with content managed from a local JSON file.
todos:
  - id: setup-next-static
    content: Initialize Next.js App Router template and configure static export for CDN.
    status: completed
  - id: define-content-model
    content: Create item type and data/items.json with sample portfolio/shop entries.
    status: completed
  - id: build-ui-components
    content: Implement HeroBanner, FilterBar, ItemCard, ItemGrid, and InstructionModal components.
    status: completed
  - id: connect-filtering
    content: Wire JSON data loading and tag-based filtering behavior on home page.
    status: completed
  - id: style-and-a11y
    content: Apply polished responsive styling and accessibility improvements.
    status: completed
  - id: docs-content-workflow
    content: Document how to add/edit items and deploy statically in README.
    status: completed
isProject: false
---

# Build Plan: Polished Next.js Portfolio/Items Template

## Goals

- Create a modern, stylish website template with a hero video section and item grid cards.
- Support tag/category filtering for fast browsing.
- Keep deployment CDN-friendly with no database required.
- Provide a simple content workflow so new items can be added by editing a JSON file.

## Architecture (Static + CDN-Friendly)

- Use Next.js App Router with static output (`output: "export"`) for CDN hosting.
- Store item content in a local JSON file and optional local media assets.
- Implement all UI interactivity client-side (filters + modal) with no backend dependency.

```mermaid
flowchart TD
  contentJson[contentItemsJson] --> itemLoader[itemsLoader]
  itemLoader --> pageHome[homePage]
  pageHome --> heroSection[heroVideoSection]
  pageHome --> filterBar[filterBar]
  pageHome --> itemGrid[itemGridCards]
  itemGrid --> itemCard[itemCard]
  pageHome --> instructionModal[instructionModal]
```



## Implementation Steps

1. **Scaffold project structure and static config**
  - Initialize Next.js app with App Router.
  - Configure static export and asset paths for CDN deploy.
  - Files to create/update:
    - `[next.config.js](next.config.js)`
    - `[app/layout.tsx](app/layout.tsx)`
    - `[app/page.tsx](app/page.tsx)`
    - `[app/globals.css](app/globals.css)`
2. **Define content model and seed data**
  - Create a JSON schema-like structure for each item:
    - `id`, `title`, `icon`, `description`, `shortDescription`, `image`, `tags`, `learnMoreUrl`, `openUrl`.
  - Add starter sample items and categories/tags.
  - Files:
    - `[data/items.json](data/items.json)`
    - `[types/item.ts](types/item.ts)`
3. **Build reusable UI components**
  - Hero video banner with site title + CTA to open modal.
  - Filter/tag bar for category selection.
  - Responsive card grid.
  - Card component with horizontal image, icon, title, short paragraph, tags, and both buttons (`Learn more`, `Open`).
  - Modal for instructions and demo video.
  - Files:
    - `[components/HeroBanner.tsx](components/HeroBanner.tsx)`
    - `[components/FilterBar.tsx](components/FilterBar.tsx)`
    - `[components/ItemCard.tsx](components/ItemCard.tsx)`
    - `[components/ItemGrid.tsx](components/ItemGrid.tsx)`
    - `[components/InstructionModal.tsx](components/InstructionModal.tsx)`
4. **Wire filtering and page composition**
  - Load items from JSON on page render.
  - Compute available tags and filter cards by selected tag(s).
  - Add graceful empty-state when no cards match.
  - Compose hero + filters + grid + modal in home page.
5. **Polish styling and UX**
  - Create premium visual language (spacing, typography, card elevation, hover effects, smooth transitions).
  - Ensure responsive behavior for mobile/tablet/desktop.
  - Improve accessibility (button labels, modal focus behavior, keyboard close).
6. **Document content editing workflow**
  - Add clear instructions for adding/editing items in JSON.
  - Include media placement guidance and deployment notes for static/CDN hosting.
  - File:
    - `[README.md](README.md)`

## Future-Friendly Backend Option (No DB Today)

- For now: JSON + git commits is simplest and reliable for CDN.
- Later option: add a Git-based admin UI (Decap CMS) so non-technical edits can be made through a content editor while still storing data in the repo.

## Acceptance Criteria

- Home page includes hero video banner, title, and CTA opening instructions/demo modal.
- Item cards display all required fields: horizontal image, icon, title, short description, tags, and two action buttons.
- Filtering by tags works smoothly and updates visible cards instantly.
- Site builds and exports statically for CDN deployment.
- New items can be added by editing `[data/items.json](data/items.json)` without code changes.

