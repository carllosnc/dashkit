# Dashkit Dashboard Page Archetypes

Minimal, production-ready composition skeletons for the four core dashboard screen types. Always verify installed components with `bunx dashkit list --json`.

---

## 1. 3-Layer Overview Page

```tsx
<div className="space-y-6">
  {/* Header: PageHeader + global period control + single primary CTA */}
  <PageHeader
    title="Overview"
    description="Traffic, conversion, and engagement for the active workspace."
    actions={
      <>
        <Select
          value={period}
          onChange={setPeriod}
          options={[
            { value: '7d', label: 'Last 7 days' },
            { value: '30d', label: 'Last 30 days' },
            { value: '90d', label: 'Last 90 days' },
          ]}
        />
        <Button variant="filled" color="primary" leftIcon={<FiDownload />}>
          Export Report
        </Button>
      </>
    }
  />

  {/* Layer 1: Max 3-4 StatsCards in one responsive row */}
  <BentoGrid cols={{ base: 1, sm: 2, lg: 4 }} gap="lg">
    <StatsCard title="Unique Visitors" value={48290} trend={14.2} status="success" />
    <StatsCard title="Page Views" value={182410} trend={9.8} status="success" />
    <StatsCard title="Bounce Rate" value={34.6} suffix="%" precision={1} trend={-2.1} status="success" />
    <StatsCard title="Avg. Duration" value={222} suffix="s" trend={8.8} status="neutral" />
  </BentoGrid>

  {/* Layer 2: One primary time-series chart */}
  <Card>
    <CardHeader>
      <CardTitle>Traffic Trend</CardTitle>
      <CardDescription>Daily unique visitors and page views</CardDescription>
    </CardHeader>
    <CardContent>
      <AreaChart data={seriesData} series={chartSeries} height={280} />
    </CardContent>
  </Card>

  {/* Layer 3: At most 2 side-by-side Top-5 BarList cards with drill-down */}
  <BentoGrid cols={{ base: 1, lg: 2 }} gap="lg">
    <Card>
      <CardHeader
        action={
          <Button variant="ghost" size="sm" onClick={() => navigate('pages')}>
            View all →
          </Button>
        }
      >
        <CardTitle>Top Pages</CardTitle>
        <CardDescription>Most visited routes this period</CardDescription>
      </CardHeader>
      <CardContent>
        <BarList data={topPages.slice(0, 5)} />
      </CardContent>
    </Card>

    <Card>
      <CardHeader
        action={
          <Button variant="ghost" size="sm" onClick={() => navigate('pages')}>
            View all →
          </Button>
        }
      >
        <CardTitle>Top Referrers</CardTitle>
        <CardDescription>Primary acquisition channels</CardDescription>
      </CardHeader>
      <CardContent>
        <BarList data={topReferrers.slice(0, 5)} />
      </CardContent>
    </Card>
  </BentoGrid>
</div>
```

---

## 2. Subpage: Sibling Dimensions (`Tabs`) + Searchable `Table`

```tsx
<div className="space-y-6">
  <PageHeader
    title="Traffic & Breakdowns"
    description="Inspect pages, acquisition sources, and audience segments."
  />

  <Tabs value={tab} onValueChange={setTab}>
    {/* View navigation stays on its own clean, unbroken full-width row */}
    <TabsList>
      <TabsTrigger value="pages">Pages</TabsTrigger>
      <TabsTrigger value="referrers">Referrers</TabsTrigger>
      <TabsTrigger value="countries">Countries</TabsTrigger>
    </TabsList>

    <TabsContent value="pages" className="mt-6">
      <Card>
        {/* Data-level filter is visually owned by the Card it filters */}
        <CardHeader
          action={
            <Input
              placeholder="Filter routes..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full sm:w-64"
            />
          }
        >
          <CardTitle>Pages</CardTitle>
          <CardDescription>{filteredRows.length} routes tracked</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredRows.length === 0 ? (
            <EmptyState
              variant="compact"
              title="No matching pages"
              description="Try adjusting or clearing your search query."
              action={
                <Button variant="outlined" size="sm" onClick={() => setQuery('')}>
                  Clear filter
                </Button>
              }
            />
          ) : (
            <TableContainer>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Route</TableHead>
                    <TableHead className="text-right">Visitors</TableHead>
                    <TableHead className="text-right">Bounce</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRows.map((row) => (
                    <TableRow key={row.path}>
                      <TableCell className="font-medium">{row.path}</TableCell>
                      <TableCell className="text-right tabular-nums">{row.visitors}</TableCell>
                      <TableCell className="text-right tabular-nums">{row.bounce}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>
    </TabsContent>
  </Tabs>
</div>
```

---

## 3. Subpage: Realtime Operations

```tsx
<div className="space-y-6">
  <PageHeader
    title="Realtime"
    description="Live incoming requests and active sessions."
    actions={<Badge color="success" variant="soft" content="Live · 142 active" />}
  />

  <BentoGrid cols={{ base: 1, sm: 3 }} gap="lg">
    <StatsCard title="Active Users" value={142} status="success" trend={4.2} />
    <StatsCard title="Events / min" value={1284} status="info" trend={6.4} />
    <StatsCard title="Error Rate" value={0.08} suffix="%" precision={2} status="success" trend={-0.2} />
  </BentoGrid>

  <Card>
    <CardHeader>
      <CardTitle>Live Event Stream</CardTitle>
      <CardDescription>Most recent telemetry events</CardDescription>
    </CardHeader>
    <CardContent>
      <SystemLogs logs={liveLogs} />
    </CardContent>
  </Card>
</div>
```

---

## 4. Subpage: Settings & Setup (with Isolated Danger Zone)

```tsx
<div className="space-y-6 max-w-3xl">
  <PageHeader
    title="Project Settings"
    description="Configure tracking snippets, preferences, and workspace lifecycle."
  />

  {/* 1. Integration & Setup */}
  <Card>
    <CardHeader>
      <CardTitle>Installation</CardTitle>
      <CardDescription>Add the telemetry snippet to your application head.</CardDescription>
    </CardHeader>
    <CardContent className="space-y-4">
      <CopyField label="Project ID" value="prj_live_89a1c4f0" />
      <CodeBlock title="index.html" language="html" code={snippet} />
    </CardContent>
  </Card>

  {/* 2. General Preferences */}
  <Card>
    <CardHeader>
      <CardTitle>Preferences</CardTitle>
      <CardDescription>Control data retention and weekly summaries.</CardDescription>
    </CardHeader>
    <CardContent className="space-y-4">
      <Switch
        label="Weekly digest emails"
        description="Send a Monday summary of KPIs to workspace admins."
        checked={weeklyDigest}
        onChange={(e) => setWeeklyDigest(e.target.checked)}
      />
      <Alert
        color="info"
        title="Retention policy"
        description="Raw event logs are retained for 90 days on the Pro plan."
      />
    </CardContent>
    <CardFooter className="justify-end gap-2">
      <Button variant="outlined">Cancel</Button>
      <Button variant="filled" color="primary" onClick={handleSave}>
        Save Changes
      </Button>
    </CardFooter>
  </Card>

  {/* 3. Isolated Danger Zone */}
  <Card className="border-ds-danger-500/30">
    <CardHeader>
      <CardTitle>Danger Zone</CardTitle>
      <CardDescription>Irreversible actions affecting this workspace.</CardDescription>
    </CardHeader>
    <CardContent className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-foreground">Delete project</p>
        <p className="text-sm text-muted-foreground">
          Permanently remove all events, reports, and API keys.
        </p>
      </div>
      <Button variant="outlined" color="danger" onClick={() => setDeleteOpen(true)}>
        Delete Project
      </Button>
    </CardContent>
  </Card>

  <AlertDialog
    open={deleteOpen}
    onOpenChange={setDeleteOpen}
    intent="danger"
    title="Delete this project?"
    description="All analytics history and active tracking keys will be permanently deleted. This action cannot be undone."
    confirmLabel="Delete Project"
    onConfirm={handleDelete}
  />
</div>
```
