---
name: dashkit-dashboard-design
description: Teaches dashboard information architecture, layout hierarchy, visual density, state coverage, and design-review workflows for building or improving SaaS dashboards with Dashkit UI components.
---

# Dashkit Dashboard Design Skill

Use this skill when **designing a new dashboard** or **auditing and improving an existing dashboard** built with Dashkit UI.

While `AGENTS.md` teaches component installation and syntax, this skill governs **information architecture, screen composition, visual hierarchy, and production state coverage**.

For ready-to-adapt JSX skeletons of each screen archetype, read `references/page-archetypes.md`.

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
- **Single collapse control**: When placing `<SidebarTrigger />` in a top header bar, pass `collapsible={false}` on `<Sidebar className="sticky top-0" collapsible={false}>` so the floating edge collapse button never collides with `<SidebarTrigger />`.
- **Real router links via `asChild`**: Render navigation links with `<SidebarItem asChild icon={...}><Link to="/overview">Overview</Link></SidebarItem>` so active state, keyboard focus, and collapsed-mode `Tooltip` work without nested interactive elements.

---

## 2. The 3-Layer Overview Rule

An Overview page must be scannable in under 5 seconds. Never dump every analytical dimension onto one vertical scroll.

1. **Header (`PageHeader`)**
   - Page `title`, concise 1-line `description`, optional `breadcrumb`, and global controls in `actions` (period/date selector + **at most 1** primary `variant="filled"` CTA).
   - Global filters live **once** at the page level—never repeat date or workspace selectors inside individual cards.
2. **Layer 1 — Vital Signs (KPI Strip)**
   - **Maximum 3–4 `StatsCard` items** in a single responsive `BentoGrid` row (`cols={{ base: 1, sm: 2, lg: 4 }}`).
   - Every KPI card should show directional context (`trend`, `trendLabel`, `status="success" | "danger" | "warning" | "neutral"`).
3. **Layer 2 — Primary Trend**
   - **One dominant time-series chart** (`AreaChart` or `BarChart`) inside a `Card` answering the page's core question (e.g., revenue, active visitors, request volume).
   - Keep legend/series focused (1–3 series max) and pair with clean header metadata.
4. **Layer 3 — Top-5 Previews with Drill-Down**
   - **At most 2 side-by-side summary cards** below the primary chart.
   - Use `BarList` for ranked Top 5 breakdowns (Top Pages, Top Referrers, Top Endpoints, Top Customers) with a subtle `"View all →"` `Button variant="ghost" size="sm"` linking to the dedicated subpage.

---

## 3. Subpage Archetypes (Pick the Right Component)

When users drill down from the Overview, match the screen archetype to the data shape:

| Data Shape | Recommended Archetype | Dashkit Components |
| --- | --- | --- |
| Long single-dimension list (Pages, Users, Orders, Events) | Searchable filter bar + full-width table | `PageHeader`, `Input`, `Select`, `TableContainer`/`Table`, `Badge`, `Pagination` |
| Sibling dimensions (Countries / Browsers / OS / Devices; Referrers / UTMs) | Full-width `TabsList` for view switching + search/filters owned inside the data `Card` (`CardHeader action={...}`) | `PageHeader`, `Tabs` (`TabsList`, `TabsTrigger`, `TabsContent`), `Card`, `Input`, `BarList` or `Table` |
| Live / streaming operations (Realtime traffic, deploys, alerts) | Status header + live feed | `PageHeader`, `Badge` / `FloatBadge`, `StatsCard` (2–3 live counters), `SystemLogs` or compact `Table` |
| Settings, SDK setup & workspace admin | Structured vertical cards ending in isolated Danger Zone | `PageHeader`, `Card`, `CodeBlock`, `CopyField`, `Switch`, `Input`, `Alert`, `AlertDialog`, `useToast` |

### Settings Page Ordering
Always structure Settings top-to-bottom from **safe & frequent** to **destructive & rare**:
1. **Integration / Setup** (`CodeBlock` for snippets, `CopyField` for public keys/endpoints)
2. **General Preferences** (`Input`, `Select`, `Switch`, explicit Save footer)
3. **Contextual Warnings** (`Alert` for billing limits, unverified domains, or deprecation notices)
4. **Danger Zone** (visually separated `Card` at the bottom; destructive actions always require `AlertDialog` confirmation + `Toast` feedback)

---

## 4. Visual Hierarchy, Typography & Density

- **Attention budget (1 Primary CTA)**: Allow **at most one** `Button variant="filled"` per viewport. Secondary actions use `variant="outlined"` or `variant="ghost"`.
- **Tabular numbers everywhere**: Apply `tabular-nums` to all KPIs, percentages, currencies, chart axes, `BarList` values, and numeric `TableCell`s. Right-align numeric columns in tables (`text-right tabular-nums`).
- **Consistent rhythm**: Use `space-y-6` between major page layers, `gap-4` inside grids, and `p-4 md:p-6` for main content containers.
- **No card-in-card nesting**: Avoid wrapping a bordered `Card` inside another `Card`. Use `Divider`, `bg-muted/40`, or section spacing instead.
- **Semantic tokens only**: Use `bg-background`, `text-foreground`, `text-muted-foreground`, `bg-card`, `bg-muted`, `border-border`, `bg-primary`, `text-primary-foreground`. Never hardcode Tailwind neutral palettes (`bg-zinc-*`, `text-slate-*`, `border-gray-*`).
- **Color carries meaning**: Reserve `success`, `warning`, `danger`, and `info` tones for actual states and deltas—never as decorative card backgrounds.

---

## 5. Production States Checklist

Every asynchronous card, chart, table, or mutation must handle all four states using native Dashkit components:

1. **Loading**: Render `Skeleton` matching the exact shape of the loaded content (KPI row, chart canvas, or table rows) to prevent layout shift.
2. **Empty**: Render `EmptyState` with a clear `title`, `description`, and next-step `action`. Distinguish:
   - *First-run empty* (no data yet) → guide setup or creation.
   - *Filtered empty* (search/filter returned 0 matches) → provide a `"Clear filters"` action.
3. **Error / Degraded**: Render an inline `Alert color="danger" | "warning"` scoped to the failing section—never crash the entire dashboard when one widget fails.
4. **Destructive Confirmation**: Gate irreversible actions (delete project, revoke key, reset data) behind `AlertDialog` with `intent="danger"` and explicit consequence copy, followed by `useToast()` feedback.

---

## 6. Design Audit Workflow (Improving Existing Dashboards)

When asked to **review or improve** an existing Dashkit dashboard, execute this 5-step audit before editing:

1. **Structural trim**: Count Overview layers, `StatsCard`s, and `filled` buttons. Move excess breakdown cards into `Tabs` or dedicated subpages; demote secondary CTAs to `outlined`/`ghost`.
2. **Replace ad-hoc markup with native Dashkit components**:
   - Manual heading divs → `PageHeader`
   - Custom horizontal percentage bars → `BarList`
   - Generic confirmation `Modal` for delete flows → `AlertDialog`
   - Inline `<pre><code>` snippets → `CodeBlock`
   - Ad-hoc status banners → `Alert`
   - Blank `"No data"` paragraphs → `EmptyState`
3. **Fix data legibility**: Add `tabular-nums` and right alignment to numeric columns, shorten verbose labels, and verify hierarchy (`CardTitle` vs `CardDescription` vs `text-muted-foreground`).
4. **Close state gaps**: Ensure loading (`Skeleton`), empty (`EmptyState`), error (`Alert`), and destructive (`AlertDialog`) paths exist.
5. **Respect the 3-Tier Customization Protocol**:
   - **Tier 1 (`dashkit.css`)**: Brand palette, dark/OLED theme, global `--radius`, flat vs gradient surfaces.
   - **Tier 2 (`src/dashkit/[Component]/[Component].tsx`)**: App-wide component variant changes via `cva(...)`.
   - **Tier 3 (`className` & `data-slot`)**: One-off screen tweaks only.

---

## 7. Anti-Patterns (Never Do These)

- Never use a grid of navigation cards as primary navigation when a `Sidebar` is present.
- Never dump 6–8 breakdown cards vertically onto the Overview page.
- Never scatter duplicate global filters (date range, workspace) inside individual cards.
- Never place search `Input`s or filter controls inline next to an underline `TabsList`—keep `TabsList` on its own unbroken row for view switching, and place table/list filters inside the active `Card` (`CardHeader action={...}`) so data filters are visually owned by the surface they filter.
- Never mix destructive settings forms into read-only analytics views.
- Never place multiple `variant="filled"` primary buttons side by side in the same header or toolbar.
- Never pass text as `children` to `Badge`—always pass `content="..."` (`Badge` is prop-driven; passing `children` renders an empty box).
- Never manually flex-wrap `CardHeader` children to right-align a button or badge—use `<CardHeader action={...}>`.
- Never use raw Tailwind neutral scales (`zinc-*`, `slate-*`, `gray-*`) instead of Dashkit semantic tokens.
- Never nest interactive elements (e.g., `<button>` inside `<a>`); use `asChild` on `Button` and `SidebarItem`.
