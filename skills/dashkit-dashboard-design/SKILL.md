---
name: dashkit-dashboard-design
description: Teaches dashboard information architecture, decision-first hierarchy, chart selection, progressive disclosure, high-density table patterns, visual polish, state coverage, and design-review workflows for building or improving SaaS dashboards with Dashkit UI components.
---

# Dashkit Dashboard Design Skill

Use this skill when **designing a new dashboard** or **auditing and improving an existing dashboard** built with Dashkit UI.

While `AGENTS.md` teaches component installation and syntax, this skill governs **information architecture, screen composition, data visualization discipline, table density, visual hierarchy, and production state coverage**.

Reference guides:
- `references/page-archetypes.md` — ready-to-adapt JSX skeletons for Overview, Tabbed Breakdowns, Realtime, and Settings screens.
- `references/dataviz-and-tables.md` — chart selection matrix, KPI context rules, progressive disclosure patterns, and high-density table anatomy.

---

## 1. Application Shell & Navigation Architecture

Choose the shell based on product scope—never mix competing navigation patterns.

| App Type | Shell Choice | Key Dashkit Primitives |
| --- | --- | --- |
| Multi-section or multi-project SaaS | Persistent collapsible `Sidebar` + compact top bar | `SidebarProvider`, `Sidebar`, `SidebarHeader`, `SidebarSection`, `SidebarItem`, `SidebarFooter`, `SidebarTrigger` |
| Single-view tool, checkout, or focused portal | Clean top `Navbar` (no left rail) | `Navbar`, `NavbarBrand`, `NavbarLinks`, `NavbarActions` |

### Navigation Rules
- **Workspace / project switcher in `SidebarHeader`**: Place the active project or organization selector inside `SidebarHeaderOpen` (and a compact mark in `SidebarHeaderClose`).
- **Smart root route (`/`)**: Redirect to the active workspace's Overview when a project exists; render an onboarding `EmptyState` with a primary setup CTA only when the user has zero projects.
- **Separate core work from administration**: Group primary workflows (e.g., *Overview*, *Traffic & Pages*, *Realtime*) in one `SidebarSection` and administrative surfaces (*Settings & Setup*, *API Keys*, *Billing*) in a separate `SidebarSection`.
- **Clean collapse control**: Place `<SidebarTrigger />` in your top bar (or wrap a custom control with `<SidebarTrigger asChild>` / `useSidebar()`), and keep `<Sidebar className="sticky top-0">` pinned cleanly to viewport height.
- **Real router links via `asChild`**: Render navigation links with `<SidebarItem asChild icon={...}><Link to="/overview">Overview</Link></SidebarItem>` so active state, keyboard focus, and collapsed-mode `Tooltip` work without nested interactive elements.

---

## 2. Decision-First Hierarchy & The 3-Layer Overview Rule

An Overview page must answer **"What needs my attention right now?"** in under 5 seconds. Organize by **decision urgency**, never by raw data availability.

0. **Urgent Actionable Banner (Conditional, Above KPIs)**
   - Critical outages, SLA breaches, billing limits, or unverified integrations appear **immediately below `PageHeader`** via `<Alert color="danger" | "warning" ... />`—never buried inside tabs or footers.
1. **Header (`PageHeader`)**
   - Page `title`, concise 1-line `description`, optional `breadcrumb`, and global controls in `actions` (period/date selector + **at most 1** primary `variant="filled"` CTA).
   - Global filters live **once** at the page level—never repeat date or workspace selectors inside individual cards.
2. **Layer 1 — Vital Signs (KPI Strip)**
   - **Maximum 3–4 `StatsCard` items** in a single responsive `BentoGrid` row (`cols={{ base: 1, sm: 2, lg: 4 }}`).
   - **No vanity metrics**: every KPI must include comparison context (`trend`, `trendLabel`, `status="success" | "danger" | "warning" | "neutral"`). Standalone lifetime totals without a baseline create noise.
3. **Layer 2 — Primary Trend**
   - **One dominant time-series chart** (`AreaChart` or `BarChart`) inside a `Card` answering the page's core operational question.
   - Limit to 1–3 series max; avoid the "Christmas tree" effect of saturated colors on every bar or series.
4. **Layer 3 — Top-5 Previews with Drill-Down**
   - **At most 2 side-by-side summary cards** below the primary chart.
   - Use `BarList` for ranked Top 5 breakdowns with `<CardHeader action={<Button variant="ghost" size="sm">View all →</Button>}>` linking to the dedicated subpage.

---

## 3. Chart Selection & Progressive Disclosure

See `references/dataviz-and-tables.md` for full rules. Core constraints:

- **Time-series trends** → `AreaChart` or `LineChart` (never use `LineChart` for unordered categorical data).
- **Categorical comparisons / Top-N rankings** → `BarChart` or `BarList`.
- **Part-to-whole proportions** → `PieChart` **only for ≤ 4 slices**; switch to `BarList` for 5+ categories.
- **Quota / target progress** → `ProgressBar` or `CircularProgress`.
- **3-level progressive disclosure**:
  1. *Always visible*: vital signs and primary view action.
  2. *On-demand in context*: inspect or edit a table row inside a right-side `Drawer` (`position="right"`) instead of losing table context; house secondary filters in `Popover` / `Select`.
  3. *Bulk & drill-down*: reveal `FloatActionMenu` at the bottom when table rows are selected; route deep analytics to dedicated subpages.

---

## 4. Subpage Archetypes & High-Density Tables

| Data Shape | Recommended Archetype | Dashkit Components |
| --- | --- | --- |
| Long single-dimension list (Pages, Users, Orders, Events) | Searchable `CardHeader` filter + full-width table + `Drawer` detail + `FloatActionMenu` for bulk selection | `PageHeader`, `Card`, `Input`, `Chip`, `TableContainer`/`Table`, `Badge`, `Dropdown`, `Drawer`, `FloatActionMenu`, `Pagination` |
| Sibling dimensions (Countries / Browsers / OS / Devices; Referrers / UTMs) | Full-width `TabsList` for view switching + search/filters owned inside the data `Card` (`CardHeader action={...}`) | `PageHeader`, `Tabs` (`TabsList`, `TabsTrigger`, `TabsContent`), `Card`, `Input`, `BarList` or `Table` |
| Live / streaming operations (Realtime traffic, deploys, alerts) | Status header + 2–3 live counters + live feed | `PageHeader`, `Badge` (`content="..."`), `StatsCard`, `SystemLogs` or compact `Table` |
| Settings, SDK setup & workspace admin | Structured vertical cards ending in isolated Danger Zone | `PageHeader`, `Card`, `CodeBlock`, `CopyField`, `Switch`, `Input`, `Alert`, `AlertDialog`, `useToast` |

### Table Discipline (Linear / Stripe Pattern)
- **Strict alignment**: left-align text, right-align numbers/currency/percentages with `tabular-nums`, right-align badges and trailing actions.
- **Uniform row height**: truncate long strings (`truncate max-w-[...]`) with a `Tooltip` on hover instead of letting cells wrap unevenly.
- **Clean trailing actions**: use a single `IconButton` + `Dropdown` (`...`) at the row end rather than stacking multiple permanent buttons in every row.
- **Active facet chips**: show active filters as removable `Chip`s with a `"Clear all"` reset inside the table card.
- **Subtle separation**: rely on `border-border` dividers and soft row hover states instead of heavy zebra striping.

### Settings Page Ordering
Order Settings top-to-bottom from **safe & frequent** to **destructive & rare**:
1. **Integration / Setup** (`CodeBlock` for snippets, `CopyField` for public keys/endpoints)
2. **General Preferences** (`Input`, `Select`, `Switch`, explicit Save footer)
3. **Contextual Warnings** (`Alert` for billing limits, unverified domains, or deprecation notices)
4. **Danger Zone** (visually separated `Card` at the bottom; destructive actions always require `AlertDialog intent="danger"` + `useToast()` feedback)

---

## 5. Visual Hierarchy, Surfaces & Density

- **Attention budget (1 Primary CTA)**: Allow **at most one** `Button variant="filled"` per viewport. Secondary actions use `variant="outlined"` or `variant="ghost"`.
- **Tabular numbers everywhere**: Apply `tabular-nums` to all KPIs, percentages, currencies, chart axes, `BarList` values, and numeric `TableCell`s.
- **Subtle borders over heavy shadows**: Build hierarchy through clean `border-border` lines and gentle surface contrast (`bg-background` vs `bg-card` vs `bg-muted`), avoiding heavy drop shadows or neon dark-mode accents.
- **Consistent rhythm & uniform card gap**: Always use the **exact same gap between all cards**—both vertically between rows/sections and horizontally inside grids (e.g. `space-y-6` / `gap-6` with `<BentoGrid gap="lg">` for standard dashboards, or `space-y-4` / `gap-4` with `<BentoGrid gap="md">` for compact grids). Never mix `space-y-6` between rows with `gap-4` inside a grid, or `gap-4 sm:gap-6` on only one row. Use `p-4 md:p-6` for main content containers and keep sibling cards in the same `BentoGrid` row visually balanced in density and header structure.
- **No card-in-card nesting**: Avoid wrapping a bordered `Card` inside another `Card`. Use `Divider`, `bg-muted/40`, or section spacing instead.
- **Semantic tokens only**: Use `bg-background`, `text-foreground`, `text-muted-foreground`, `bg-card`, `bg-muted`, `border-border`, `bg-primary`, `text-primary-foreground`. Never hardcode Tailwind neutral palettes (`bg-zinc-*`, `text-slate-*`, `border-gray-*`).

---

## 6. Production States Checklist

Every asynchronous card, chart, table, or mutation must handle all four states using native Dashkit components:

1. **Loading**: Render `Skeleton` (or built-in `loading` prop on `StatsCard` / `BarList`) matching the exact shape of the loaded content to prevent layout shift.
2. **Empty**: Render `EmptyState` with a clear `title`, `description`, and next-step `action`. Distinguish *first-run empty* (guide setup/creation) from *filtered empty* (`"Clear filters"`).
3. **Error / Degraded**: Render an inline `Alert color="danger" | "warning"` scoped to the failing section—never crash the entire dashboard when one widget fails.
4. **Destructive Confirmation**: Gate irreversible actions behind `AlertDialog` with `intent="danger"` and explicit consequence copy, followed by `useToast()` feedback.

---

## 7. Design Audit Workflow (Improving Existing Dashboards)

When asked to **review or improve** an existing Dashkit dashboard, execute this 5-step audit before editing:

1. **Structural & hierarchy trim**: Count Overview layers, `StatsCard`s, and `filled` buttons. Ensure urgent alerts sit above KPIs, move excess breakdown cards into `Tabs` or subpages, verify `TabsList` is never sharing a row with filter inputs, and demote secondary CTAs to `outlined`/`ghost`.
2. **Replace ad-hoc markup with native Dashkit components**:
   - Manual heading divs → `PageHeader`
   - Custom horizontal percentage bars → `BarList`
   - Generic confirmation `Modal` for delete flows → `AlertDialog`
   - Inline `<pre><code>` snippets → `CodeBlock`
   - Ad-hoc status banners → `Alert`
   - Blank `"No data"` paragraphs → `EmptyState`
3. **Audit charts, tables & numbers**: Check for `PieChart` > 4 slices, missing `tabular-nums` / right-alignment on numeric cells, un-truncated long table cells, or crowded per-row buttons.
4. **Close state & API gaps**: Verify `Badge` uses `content="..."`, `CardHeader` uses `action={...}`, `SidebarTrigger` (or `SidebarTrigger asChild`) controls collapse cleanly, and loading/empty/error states exist.
5. **Respect the 3-Tier Customization Protocol**:
   - **Tier 1 (`dashkit.css`)**: Brand palette, dark/OLED theme, global `--radius`, flat vs gradient surfaces.
   - **Tier 2 (`src/dashkit/[Component]/[Component].tsx`)**: App-wide component variant changes via `cva(...)`.
   - **Tier 3 (`className` & `data-slot`)**: One-off screen tweaks only.

---

## 8. Anti-Patterns (Never Do These)

- Never use a grid of navigation cards as primary navigation when a `Sidebar` is present.
- Never dump 6–8 breakdown cards vertically onto the Overview page.
- Never scatter duplicate global filters (date range, workspace) inside individual cards.
- Never place search `Input`s or filter controls inline next to an underline `TabsList`—keep `TabsList` on its own unbroken row and place filters inside `<CardHeader action={...}>`.
- Never render a `PieChart` with more than 4 slices or a `LineChart` for non-temporal categories.
- Never show standalone vanity KPI numbers without a comparison baseline (`trend` / `trendLabel`).
- Never mix destructive settings forms into read-only analytics views.
- Never place multiple `variant="filled"` primary buttons side by side in the same header or toolbar.
- Never pass text as `children` to `Badge`—always pass `content="..."` (`Badge` is prop-driven; passing `children` renders an empty box).
- Never manually flex-wrap `CardHeader` children to right-align a button or badge—use `<CardHeader action={...}>`.
- Never use raw Tailwind neutral scales (`zinc-*`, `slate-*`, `gray-*`) instead of Dashkit semantic tokens.
- Never nest interactive elements (e.g., `<button>` inside `<a>`); use `asChild` on `Button` and `SidebarItem`.
