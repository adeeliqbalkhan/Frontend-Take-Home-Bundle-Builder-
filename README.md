# Security System Bundle Builder

A responsive, data-driven React + TypeScript implementation of a 4-step security system bundle builder paired with a live review panel.

## Quick Start

**Prerequisites:** Node.js `>= 18.18` and npm.

```bash
git clone https://github.com/adeeliqbalkhan/Frontend-Take-Home-Bundle-Builder-.git
cd Frontend-Take-Home-Bundle-Builder-
npm install
npm run dev
```

Open the local URL printed by Vite (defaults to `http://localhost:5173`).

### Available Scripts

| Command             | Description                                |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Start the Vite dev server with HMR         |
| `npm run build`     | Typecheck and build the production bundle  |
| `npm run preview`   | Preview the production build locally       |
| `npm run typecheck` | Run strict TypeScript checking (`tsc -b`)  |
| `npm run lint`      | Run ESLint across the codebase             |
| `npm test`          | Run the Vitest unit and integration tests  |

## Project Structure

```text
├── public/
│   ├── favicon.svg
│   └── fonts/                      # Optional licensed Gilroy .woff2 files
└── src/
    ├── app/                        # Root App shell and loading/error status views
    ├── assets/
    │   ├── icons/                  # Step and shipping SVG icons
    │   ├── images/
    │   │   ├── brand/              # Plan badge SVG
    │   │   ├── product-images/     # Product & guarantee seal PNGs
    │   │   └── products/           # Remaining placeholder SVGs (Steps 2–4)
    │   └── index.ts                # Build-time asset registry (resolved by filename)
    ├── components/ui/              # Reusable primitives (Button, Caret, Price, QuantityStepper, Toast)
    ├── data/
    │   └── catalog.json            # Single source of truth for steps, products, pricing & seed state
    ├── features/
    │   ├── builder/                # 4-step accordion, product grid, product card & variant chips
    │   ├── configurator/           # Reducer, selectors, context provider & localStorage persistence
    │   └── summary/                # Live "Your security system" review panel & line items
    ├── hooks/                      # useCatalog async loader hook
    ├── lib/                        # Catalog indexing/validation, integer-cent money helpers, cx
    ├── pages/BuilderPage/          # Desktop two-column / tablet & mobile responsive layout
    ├── services/                   # Catalog loader (bundled JSON or optional VITE_CATALOG_URL)
    ├── styles/                     # Fonts, design tokens & global reset
    └── types/                      # Domain TypeScript types for catalog data
```

## Replacing Remaining Placeholders & Fonts

- **Icons & Images:** Every file in `src/assets/icons` and `src/assets/images` is auto-discovered at build time by filename (without extension) via `src/assets/index.ts`. To replace a placeholder, drop in a `.png`, `.webp`, `.jpg`, `.avif`, or `.svg` with the same key name—raster formats automatically take precedence over `.svg` placeholders.
- **Gilroy Font:** `Gilroy` weights (`400`–`700`) are declared in `src/styles/fonts.css`. Because Gilroy is a commercial typeface, the `.woff2` files are not committed. Drop them in `public/fonts/` (see `public/fonts/README.md`) to activate them; until then, **Outfit** is loaded as a close geometric fallback.

## Engineering Decisions & Tradeoffs

1. **Data-Driven Catalog:** Steps, categories, products, variants, quantity constraints (such as the locked/required Wyze Sense Hub), shipping, financing, and the seeded initial configuration all live in `src/data/catalog.json`. `src/services/catalogService.ts` validates referential integrity on load and supports setting `VITE_CATALOG_URL` to load the same JSON from an API without touching any UI component.
2. **Per-Variant Quantity Tracking:** Quantities are stored by `productId::variantId`. Selecting a colour chip rebinds the card's stepper to that variant's own count without affecting other variants of the same product. Every variant with a count above zero renders as its own synced line in the review panel, showing its colour label when multiple variants of the same product are selected.
3. **Integer-Cent Pricing & Exact Seed Totals:** Line totals, compare-at totals, savings, and monthly financing are computed in integer cents to prevent floating-point drift. Optional `summaryPrice` / `summaryCompareAtPrice` fields on a product support bundle pricing in the review panel (e.g., `Wyze Cam Pan v3` at `$23.99` / `$28.99` per unit in the bundle = `$47.98` / `$57.98` for qty `2`), so initial totals match the design exactly (`$238.81` → `$187.89`, saving `$50.92`, `as low as $19.19/mo`) while recalculating live as quantities change.
4. **Responsive Layout with CSS Container Queries:** `ProductCard` switches between horizontal (desktop) and stacked (tablet/compact) layouts via CSS `@container` queries, keeping the same component clean across the 2-column desktop grid, 5-across tablet row, and mobile viewports.
5. **Versioned Client-Side Persistence:** Clicking **Save my system for later** writes a schema-versioned snapshot to `localStorage`. On return visits, state is restored lazily on the initial render (avoiding a flash of seed data) and normalized against the current catalog so stale or malformed entries degrade safely.
6. **Prototype Scope & Placeholders:**
   - **Checkout** triggers a toast confirmation summarizing the configured total rather than navigating to a payment flow.
   - Step icons, shipping icon, plan badge, and 4 secondary Step 2–4 product images remain clean SVG placeholders ready for drop-in replacement.
