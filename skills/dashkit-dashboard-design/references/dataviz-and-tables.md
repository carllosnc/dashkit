# Data Visualization, Progressive Disclosure & Table Patterns

Detailed reference for choosing charts, structuring KPIs, applying progressive disclosure, and designing Linear/Stripe-grade data tables with Dashkit UI.

---

## 1. Chart Selection Matrix

| Analytical Question | Best Dashkit Component | Rules & Limits |
| --- | --- | --- |
| How did a metric change over time? | `AreaChart` or `LineChart` | Max 1–3 series; use `AreaChart` for volume/totals and `LineChart` for rates/comparisons. Never use for non-temporal categories. |
| How do discrete categories compare? | `BarChart` | Keep ≤ 12 bars; format Y-axis ticks cleanly with `tabular-nums`. |
| What are the Top N items by volume/share? | `BarList` | Ideal for Top 5 previews on Overview (routes, referrers, countries, endpoints) with `secondaryValue` for % share or conversion. |
| What is the composition of a whole? | `PieChart` (≤ 4 slices) or `BarList` (5+ items) | Never exceed 4 slices in a `PieChart`—human perception compares bar lengths far more accurately than angles. |
| How close are we to a quota or SLA goal? | `ProgressBar` or `CircularProgress` | Always pair with explicit numerator/denominator (`78.4 GB / 100 GB`) in `tabular-nums`. |

### Avoiding the "Christmas Tree" Effect
- Default to neutral chrome (`bg-card`, `border-border`, `text-muted-foreground`) and 1–2 chart series tones.
- Reserve semantic colors (`success`, `warning`, `danger`, `info`) strictly for real thresholds, deltas, and incident states—never as decorative card fills.

---

## 2. KPI Card Anatomy (Anti-Vanity Metrics)

Every `StatsCard` must answer three questions at a glance:
1. **What is measured?** Concise, unambiguous `title` (e.g., `"Monthly Recurring Revenue"`, not `"Total"`).
2. **What is the current value?** Scannable numeric `value` with `prefix`/`suffix`/`precision` rendered in `tabular-nums`.
3. **Is it good or bad?** Directional `trend`, `trendLabel` (e.g., `"vs previous 30d"` or `"vs target"`), and semantic `status`.

---

## 3. Progressive Disclosure in 3 Levels

| Level | When Shown | Dashkit Pattern |
| --- | --- | --- |
| **Level 1 — Glance** | Always visible on load | `Alert` (if urgent) → 3–4 `StatsCard`s → 1 primary chart → ≤ 2 `BarList` previews |
| **Level 2 — Contextual Detail** | On click/hover without leaving the screen | Row click → `<Drawer position="right">` detail inspector; secondary filters → `<Popover>` or `<Select>`; truncated text → `<Tooltip>` |
| **Level 3 — Deep Dive & Batch** | Explicit user intent | `"View all →"` subpage navigation; multi-row checkbox selection → `<FloatActionMenu>` floating bar at viewport bottom |

---

## 4. High-Density SaaS Table Design & UX

### Layout, Alignment & Density
1. **Column alignment**:
   - Text / identifiers: left-aligned (`text-left`)
   - Numbers / currency / percentages / latency: right-aligned (`text-right tabular-nums`) so decimal points and digits stack cleanly
   - Dates / timestamps: consistent fixed-width format (e.g. `YYYY-MM-DD` or relative with full timestamp `<Tooltip>`) in `tabular-nums`
   - Status `Badge`s (`content="..."`): pair color with text or icon (never color alone)
   - Row actions (`Dropdown`): right-aligned on the trailing edge
2. **Density & uniform row height**:
   - Use **Compact (40–44px)** rows for dense operational grids and **Comfortable (48–56px)** rows when rows include avatars, multi-line metadata, or touch targets.
   - Truncate long strings (`truncate max-w-[240px]`) and wrap with `<Tooltip content={fullText}>` so rows stay uniform and scannable.
3. **Sticky headers & frozen anchor**:
   - Keep `<TableHeader>` sticky (`sticky top-0 z-10 bg-card`) inside scrollable containers so column context stays visible.
   - On wide tables (8+ columns), freeze the primary identifier column (`sticky left-0 bg-card`) during horizontal scroll inside `<TableContainer>`.
4. **Minimal row chrome**: Avoid heavy zebra striping and avoid 3+ inline buttons per row. Use subtle `border-border` row dividers and soft hover highlight.

### Search, Filtering, Sorting & Pagination
5. **Search vs. Filters & Toolbar ownership**:
   - Use `<Input>` (Search) for free-form text/IDs and `<Select>` / `<Popover>` (Filters) for known categories.
   - Place the search `Input` and primary filter inside `<CardHeader action={...}>` of the table's `Card`—never inline beside an underline `TabsList`.
   - Use `Tabs` or persisted URL params for **Saved Views** (common filter/sort presets).
6. **Active facet chips**: Never hide active filters inside closed menus. Render removable `<Chip>` tags (`Status: Failed ×`) plus a `"Clear all"` ghost button directly above `<TableContainer>`.
7. **Sorting UX**:
   - Show an explicit directional indicator (`↑` / `↓`) only on actively sorted columns (muted/hover indicator on sortable headers).
   - Follow a predictable cycle (`unsorted → asc → desc → unsorted`) and show subtle `<Skeleton>` or header loading state during server-side sorts.
8. **Pagination over infinite scroll**:
   - Use `<Pagination>` with a page-size `<Select>` (10 / 25 / 50) and an explicit range count (`"Showing 1–25 of 400"` in `tabular-nums`) for administrative or auditable tables.
   - Sync `page`, `sort`, and active filters to URL query parameters when routing is present so Back/Refresh preserves state.

### Row & Bulk Actions
9. **Contextual single-row inspection**:
   - Prefer opening a right-side `<Drawer position="right">` on row click (preserving scroll position and active filters) over navigating away to a separate page.
   - Keep secondary row actions inside a single trailing `<Dropdown>` (`...`).
10. **Bulk selection & safety**:
    - Reveal `<FloatActionMenu>` when rows are selected, stating explicit selection scope (e.g. `"5 selected on this page"` vs. `"All 1,240 matching rows"`).
    - Always gate destructive bulk actions behind `<AlertDialog intent="danger">` + `useToast()` feedback.

### Responsive Strategy, States & Accessibility
11. **Mobile adaptation (< 768px)**: Pick one explicit strategy—horizontal scroll with a frozen first column, hiding low-priority columns (`hidden md:table-cell`) with row `<Drawer>` drill-down, or stacked summary cards.
12. **Complete production states**:
    - Loading: `<Skeleton>` rows matching exact column widths (no layout shift)
    - Filtered empty: `<EmptyState variant="compact">` explaining why + `"Clear filters"` button
    - First-run empty: `<EmptyState variant="dashed">` with primary creation CTA
    - Error: inline `<Alert color="danger">` with a retry action
13. **Accessibility (a11y)**:
    - Use semantic `<Table>` primitives (`<TableHead scope="col">`), visible keyboard focus rings, and explicit `aria-label` on icon-only `<IconButton>`s (e.g. `aria-label="Actions for row"`).
    - Announce dynamic sort/filter/page updates with `aria-live="polite"` where appropriate.
