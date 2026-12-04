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

## 4. High-Density SaaS Table Checklist

1. **Toolbar ownership**: Place the search `Input` and primary filter inside `<CardHeader action={...}>` of the table's `Card`—never inline beside an underline `TabsList`.
2. **Active facet chips**: When filters are applied, render removable `<Chip>` tags (`Status: Failed ×`) plus a `"Clear all"` ghost button directly above `<TableContainer>`.
3. **Column alignment**:
   - Text / identifiers: left-aligned (`text-left`)
   - Numbers / currency / percentages / latency: right-aligned (`text-right tabular-nums`)
   - Status `Badge`s (`content="..."`) and row actions (`Dropdown`): right-aligned
4. **Uniform row height**: Truncate long strings (`truncate max-w-[240px]`) and wrap with `<Tooltip content={fullText}>` so rows stay scannable.
5. **Minimal row chrome**: Avoid zebra striping and avoid 3+ inline buttons per row. Use subtle `border-border` row dividers, soft hover highlight, and a single trailing `<Dropdown>` (`...`) for secondary row actions.
6. **Complete states**:
   - Loading: `<Skeleton>` rows matching column widths
   - Filtered empty: `<EmptyState variant="compact">` with `"Clear filters"` button
   - First-run empty: `<EmptyState variant="dashed">` with primary creation CTA
