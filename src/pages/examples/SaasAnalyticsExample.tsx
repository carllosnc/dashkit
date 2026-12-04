import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  FiActivity,
  FiArrowLeft,
  FiBarChart2,
  FiChevronDown,
  FiCode,
  FiDownload,
  FiEye,
  FiGlobe,
  FiLayers,
  FiRadio,
  FiRefreshCw,
  FiSearch,
  FiSettings,
  FiTrendingDown,
  FiClock,
  FiUsers,
} from 'react-icons/fi';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarFooterClose,
  SidebarFooterOpen,
  SidebarHeader,
  SidebarHeaderClose,
  SidebarHeaderOpen,
  SidebarItem,
  SidebarProvider,
  SidebarSection,
  SidebarTrigger,
} from '../../dashkit/Sidebar/Sidebar';
import { PageHeader } from '../../dashkit/PageHeader/PageHeader';
import { BentoGrid } from '../../dashkit/BentoGrid/BentoGrid';
import { StatsCard } from '../../dashkit/StatsCard/StatsCard';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../../dashkit/Card';
import { AreaChart } from '../../dashkit/AreaChart/AreaChart';
import { BarList, type BarListItem } from '../../dashkit/BarList/BarList';
import { Button } from '../../dashkit/Button/Button';
import { Badge } from '../../dashkit/Badge/Badge';
import { Select } from '../../dashkit/Select/Select';
import { Input } from '../../dashkit/Input/Input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../dashkit/Tabs/Tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableHeader,
  TableRow,
} from '../../dashkit/Table/Table';
import { EmptyState } from '../../dashkit/EmptyState/EmptyState';
import { Alert } from '../../dashkit/Alert/Alert';
import { AlertDialog } from '../../dashkit/AlertDialog/AlertDialog';
import { CodeBlock } from '../../dashkit/CodeBlock/CodeBlock';
import { CopyField } from '../../dashkit/CopyField/CopyField';
import { Switch } from '../../dashkit/Switch/Switch';
import { Skeleton } from '../../dashkit/Skeleton/Skeleton';
import { SystemLogs, type LogEntry } from '../../dashkit/SystemLogs/SystemLogs';
import { Avatar } from '../../dashkit/Avatar/Avatar';
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownTrigger,
} from '../../dashkit/Dropdown';
import { useToast } from '../../dashkit/Toast/useToast';
import { ThemeToggle } from '../../partials/ThemeToggle';
import { ThemeCustomizer } from '../../partials/ThemeCustomizer';

type ViewId = 'overview' | 'traffic' | 'realtime' | 'settings';
type PeriodId = '7d' | '30d' | '90d';
type WorkspaceId = 'pulse-web' | 'staging-app';
type TrafficTab = 'pages' | 'referrers' | 'countries';

const PERIOD_OPTIONS = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '90d', label: 'Last 90 days' },
];

const WORKSPACES: Record<WorkspaceId, { name: string; domain: string; projectId: string; hasData: boolean }> = {
  'pulse-web': {
    name: 'Pulse Web',
    domain: 'app.pulsemetrics.io',
    projectId: 'prj_live_89a1c4f0',
    hasData: true,
  },
  'staging-app': {
    name: 'Staging App',
    domain: 'staging.pulsemetrics.io',
    projectId: 'prj_stage_22f9d1b4',
    hasData: false,
  },
};

const KPI_BY_PERIOD: Record<
  PeriodId,
  Array<{
    title: string;
    value: number;
    suffix?: string;
    precision?: number;
    trend: number;
    status: 'success' | 'danger' | 'neutral';
    icon: 'users' | 'views' | 'bounce' | 'duration';
  }>
> = {
  '7d': [
    { title: 'Unique Visitors', value: 12480, trend: 11.4, status: 'success', icon: 'users' },
    { title: 'Page Views', value: 46920, trend: 8.2, status: 'success', icon: 'views' },
    { title: 'Bounce Rate', value: 35.1, suffix: '%', precision: 1, trend: -1.8, status: 'success', icon: 'bounce' },
    { title: 'Avg. Duration', value: 208, suffix: 's', trend: 6.1, status: 'neutral', icon: 'duration' },
  ],
  '30d': [
    { title: 'Unique Visitors', value: 48290, trend: 14.2, status: 'success', icon: 'users' },
    { title: 'Page Views', value: 182410, trend: 9.8, status: 'success', icon: 'views' },
    { title: 'Bounce Rate', value: 34.6, suffix: '%', precision: 1, trend: -2.1, status: 'success', icon: 'bounce' },
    { title: 'Avg. Duration', value: 222, suffix: 's', trend: 8.8, status: 'neutral', icon: 'duration' },
  ],
  '90d': [
    { title: 'Unique Visitors', value: 141850, trend: 22.6, status: 'success', icon: 'users' },
    { title: 'Page Views', value: 528940, trend: 19.1, status: 'success', icon: 'views' },
    { title: 'Bounce Rate', value: 33.2, suffix: '%', precision: 1, trend: -3.4, status: 'success', icon: 'bounce' },
    { title: 'Avg. Duration', value: 234, suffix: 's', trend: 13.0, status: 'neutral', icon: 'duration' },
  ],
};

const TRAFFIC_SERIES_BY_PERIOD: Record<PeriodId, Array<{ label: string; visitors: number; views: number }>> = {
  '7d': [
    { label: 'Mon', visitors: 1580, views: 5900 },
    { label: 'Tue', visitors: 1840, views: 6820 },
    { label: 'Wed', visitors: 1920, views: 7140 },
    { label: 'Thu', visitors: 2110, views: 7980 },
    { label: 'Fri', visitors: 1990, views: 7450 },
    { label: 'Sat', visitors: 1510, views: 5790 },
    { label: 'Sun', visitors: 1530, views: 5840 },
  ],
  '30d': [
    { label: 'Week 1', visitors: 10240, views: 38900 },
    { label: 'Week 2', visitors: 11680, views: 44120 },
    { label: 'Week 3', visitors: 12510, views: 47290 },
    { label: 'Week 4', visitors: 13860, views: 52100 },
  ],
  '90d': [
    { label: 'Month 1', visitors: 41200, views: 154800 },
    { label: 'Month 2', visitors: 46800, views: 175200 },
    { label: 'Month 3', visitors: 53850, views: 198940 },
  ],
};

const TOP_PAGES_DATA: Array<{ path: string; visitors: number; views: number; bounce: string; conversion: string; status: 'success' | 'base' | 'warning' }> = [
  { path: '/docs/introduction', visitors: 14820, views: 42150, bounce: '28.4%', conversion: '6.2%', status: 'success' },
  { path: '/pricing', visitors: 11290, views: 29840, bounce: '31.0%', conversion: '8.9%', status: 'success' },
  { path: '/docs/components', visitors: 9410, views: 34200, bounce: '24.6%', conversion: '5.1%', status: 'success' },
  { path: '/examples/saas-analytics', visitors: 7850, views: 21310, bounce: '29.2%', conversion: '7.4%', status: 'success' },
  { path: '/changelog', visitors: 5640, views: 13920, bounce: '41.5%', conversion: '2.8%', status: 'base' },
  { path: '/blog/tailwind-v4-tokens', visitors: 4320, views: 9840, bounce: '47.2%', conversion: '1.9%', status: 'warning' },
  { path: '/docs/cli', visitors: 3890, views: 11420, bounce: '26.1%', conversion: '4.6%', status: 'success' },
];

const TOP_REFERRERS_DATA: Array<{ source: string; visitors: number; share: string; bounce: string; status: 'success' | 'base' }> = [
  { source: 'github.com', visitors: 16420, share: '34.0%', bounce: '27.1%', status: 'success' },
  { source: 'google.com', visitors: 12180, share: '25.2%', bounce: '32.8%', status: 'success' },
  { source: 'x.com', visitors: 8450, share: '17.5%', bounce: '38.4%', status: 'base' },
  { source: 'news.ycombinator.com', visitors: 5910, share: '12.2%', bounce: '35.9%', status: 'base' },
  { source: 'Direct / None', visitors: 5330, share: '11.1%', bounce: '29.5%', status: 'success' },
];

const COUNTRIES_DATA: BarListItem[] = [
  { name: 'United States', value: 18420, secondaryValue: '38.1%' },
  { name: 'Brazil', value: 8940, secondaryValue: '18.5%' },
  { name: 'Germany', value: 6120, secondaryValue: '12.7%' },
  { name: 'United Kingdom', value: 5210, secondaryValue: '10.8%' },
  { name: 'Canada', value: 3840, secondaryValue: '8.0%' },
  { name: 'France', value: 2910, secondaryValue: '6.0%' },
];

const INITIAL_LOGS: LogEntry[] = [
  { type: 'ok', timestamp: '11:42:08', message: 'pageview /docs/components · US · 142ms' },
  { type: 'info', timestamp: '11:42:11', message: 'event cta_click ("Install CLI") · BR · desktop' },
  { type: 'ok', timestamp: '11:42:14', message: 'pageview /pricing · DE · 98ms' },
  { type: 'ok', timestamp: '11:42:19', message: 'pageview /examples/saas-analytics · GB · 116ms' },
  { type: 'warn', timestamp: '11:42:25', message: 'slow_navigation /docs/ai · 1,420ms (cache cold)' },
];

const KPI_ICONS = {
  users: <FiUsers className="size-4" />,
  views: <FiEye className="size-4" />,
  bounce: <FiTrendingDown className="size-4" />,
  duration: <FiClock className="size-4" />,
};

export function SaasAnalyticsExample() {
  const { toast } = useToast();
  const [workspaceId, setWorkspaceId] = useState<WorkspaceId>('pulse-web');
  const [activeView, setActiveView] = useState<ViewId>('overview');
  const [period, setPeriod] = useState<PeriodId>('30d');
  const [trafficTab, setTrafficTab] = useState<TrafficTab>('pages');
  const [searchQuery, setSearchQuery] = useState('');
  const [simulateLoading, setSimulateLoading] = useState(false);

  // Realtime state
  const [logs, setLogs] = useState<LogEntry[]>(INITIAL_LOGS);
  const [activeUsers, setActiveUsers] = useState(142);

  // Settings state
  const [weeklyDigest, setWeeklyDigest] = useState(true);
  const [anonymizeIps, setAnonymizeIps] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const workspace = WORKSPACES[workspaceId];
  const kpis = KPI_BY_PERIOD[period];
  const chartData = TRAFFIC_SERIES_BY_PERIOD[period];

  const topPagesBarData = useMemo<BarListItem[]>(
    () =>
      TOP_PAGES_DATA.slice(0, 5).map((item) => ({
        name: item.path,
        value: item.visitors,
        secondaryValue: item.conversion,
      })),
    []
  );

  const topReferrersBarData = useMemo<BarListItem[]>(
    () =>
      TOP_REFERRERS_DATA.slice(0, 5).map((item) => ({
        name: item.source,
        value: item.visitors,
        secondaryValue: item.share,
      })),
    []
  );

  const filteredPages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return TOP_PAGES_DATA;
    return TOP_PAGES_DATA.filter((row) => row.path.toLowerCase().includes(q));
  }, [searchQuery]);

  const filteredReferrers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return TOP_REFERRERS_DATA;
    return TOP_REFERRERS_DATA.filter((row) => row.source.toLowerCase().includes(q));
  }, [searchQuery]);

  const filteredCountries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return COUNTRIES_DATA;
    return COUNTRIES_DATA.filter((row) => row.name.toLowerCase().includes(q));
  }, [searchQuery]);

  const trackingSnippet = `<script
  defer
  data-project="${workspace.projectId}"
  src="https://cdn.pulsemetrics.io/script.js"
></script>`;

  const handleDrillDown = (tab: TrafficTab) => {
    setTrafficTab(tab);
    setSearchQuery('');
    setActiveView('traffic');
  };

  const handleExport = () => {
    toast({
      type: 'success',
      title: 'Report exported',
      description: `Downloaded ${workspace.name} (${period}) summary as CSV.`,
    });
  };

  const handleSimulateEvent = () => {
    const now = new Date();
    const timestamp = now.toTimeString().slice(0, 8);
    const routes = ['/docs/bar-list', '/docs/page-header', '/pricing', '/examples/saas-analytics'];
    const regions = ['US', 'BR', 'DE', 'JP', 'CA'];
    const route = routes[logs.length % routes.length];
    const region = regions[logs.length % regions.length];
    setLogs((prev) => [
      ...prev,
      { type: 'ok', timestamp, message: `pageview ${route} · ${region} · ${85 + ((logs.length * 19) % 90)}ms` },
    ]);
    setActiveUsers((prev) => prev + 1);
  };

  const handleSaveSettings = () => {
    toast({
      type: 'success',
      title: 'Preferences saved',
      description: `Updated settings for ${workspace.name}.`,
    });
  };

  const handleDeleteWorkspace = () => {
    setDeleteDialogOpen(false);
    toast({
      type: 'warning',
      title: 'Demo action confirmed',
      description: `AlertDialog protected "${workspace.name}" from accidental deletion.`,
    });
  };

  return (
    <SidebarProvider>
      <Helmet>
        <title>SaaS Analytics Architecture Example | Dashkit UI</title>
        <meta
          name="description"
          content="A reference SaaS analytics dashboard built strictly with the official dashkit-dashboard-design skill."
        />
      </Helmet>

      <div className="min-h-screen flex bg-background text-foreground font-sans">
        {/* Persistent Collapsible Sidebar (Pillar 1: Application Shell) */}
        <Sidebar collapsible={false} className="sticky top-0">
          <SidebarHeader>
            <SidebarHeaderOpen>
              <Dropdown>
                <DropdownTrigger asChild>
                  <button
                    type="button"
                    className="w-full flex items-center justify-between gap-2 px-2 py-1.5 ds-rounded-md hover:bg-muted/70 transition-colors text-left"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="size-8 ds-rounded-md bg-primary text-primary-foreground flex items-center justify-center shrink-0">
                        <FiBarChart2 className="size-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-foreground truncate">{workspace.name}</p>
                        <p className="text-xs text-muted-foreground truncate">{workspace.domain}</p>
                      </div>
                    </div>
                    <FiChevronDown className="size-4 text-muted-foreground shrink-0" />
                  </button>
                </DropdownTrigger>
                <DropdownContent align="start" className="w-56">
                  <DropdownLabel>Workspaces</DropdownLabel>
                  <DropdownItem onClick={() => setWorkspaceId('pulse-web')}>
                    Pulse Web (Active data)
                  </DropdownItem>
                  <DropdownItem onClick={() => setWorkspaceId('staging-app')}>
                    Staging App (Empty state)
                  </DropdownItem>
                  <DropdownSeparator />
                  <DropdownItem onClick={() => setActiveView('settings')}>
                    Workspace settings
                  </DropdownItem>
                </DropdownContent>
              </Dropdown>
            </SidebarHeaderOpen>
            <SidebarHeaderClose>
              <div className="size-8 ds-rounded-md bg-primary text-primary-foreground flex items-center justify-center mx-auto">
                <FiBarChart2 className="size-4" />
              </div>
            </SidebarHeaderClose>
          </SidebarHeader>

          <SidebarContent>
            <SidebarSection title="Analytics">
              <SidebarItem
                icon={<FiLayers />}
                active={activeView === 'overview'}
                onClick={() => setActiveView('overview')}
              >
                Overview
              </SidebarItem>
              <SidebarItem
                icon={<FiGlobe />}
                active={activeView === 'traffic'}
                onClick={() => setActiveView('traffic')}
              >
                Traffic & Pages
              </SidebarItem>
              <SidebarItem
                icon={<FiRadio />}
                active={activeView === 'realtime'}
                onClick={() => setActiveView('realtime')}
              >
                Realtime
              </SidebarItem>
            </SidebarSection>

            <SidebarSection title="Administration">
              <SidebarItem
                icon={<FiSettings />}
                active={activeView === 'settings'}
                onClick={() => setActiveView('settings')}
              >
                Settings & Setup
              </SidebarItem>
            </SidebarSection>
          </SidebarContent>

          <SidebarFooter>
            <SidebarFooterOpen>
              <div className="space-y-2 w-full">
                <SidebarItem asChild icon={<FiArrowLeft />}>
                  <Link to="/examples">Back to Examples</Link>
                </SidebarItem>
                <div className="flex items-center gap-2.5 px-2 py-1.5">
                  <Avatar fallback="CM" size="sm" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-foreground truncate">Carla Mendes</p>
                    <p className="text-[11px] text-muted-foreground truncate">Product Lead</p>
                  </div>
                </div>
              </div>
            </SidebarFooterOpen>
            <SidebarFooterClose>
              <div className="flex flex-col items-center gap-2 w-full">
                <SidebarItem asChild icon={<FiArrowLeft />}>
                  <Link to="/examples">Back to Examples</Link>
                </SidebarItem>
                <Avatar fallback="CM" size="sm" />
              </div>
            </SidebarFooterClose>
          </SidebarFooter>
        </Sidebar>

        {/* Main Column */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Compact Top Bar */}
          <header className="sticky top-0 z-20 h-14 border-b border-border bg-background/85 backdrop-blur-md px-4 md:px-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <SidebarTrigger />
              <div className="flex items-center gap-2 text-sm min-w-0">
                <span className="font-medium text-foreground truncate">{workspace.name}</span>
                <span className="text-muted-foreground/50">/</span>
                <span className="text-muted-foreground capitalize truncate">
                  {activeView === 'traffic' ? 'Traffic & Pages' : activeView}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<FiRefreshCw className="size-3.5" />}
                onClick={() => setSimulateLoading((prev) => !prev)}
              >
                {simulateLoading ? 'Show Data' : 'Preview Loading'}
              </Button>
              <ThemeCustomizer />
              <ThemeToggle />
            </div>
          </header>

          {/* Main Content Area */}
          <main className="flex-1 p-4 md:p-6 max-w-6xl w-full mx-auto">
            {!workspace.hasData && activeView !== 'settings' ? (
              <div className="space-y-6">
                <PageHeader
                  title={workspace.name}
                  description={`Waiting for the first telemetry event from ${workspace.domain}.`}
                  actions={
                    <Button
                      variant="filled"
                      color="primary"
                      leftIcon={<FiCode />}
                      onClick={() => setActiveView('settings')}
                    >
                      Configure Snippet
                    </Button>
                  }
                />
                <EmptyState
                  variant="dashed"
                  icon={<FiActivity className="size-5" />}
                  title="No analytics data yet"
                  description="Install the lightweight tracking snippet in your application head or switch back to Pulse Web to inspect live metrics."
                  action={
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <Button variant="filled" color="primary" onClick={() => setActiveView('settings')}>
                        Open Setup Guide
                      </Button>
                      <Button variant="outlined" onClick={() => setWorkspaceId('pulse-web')}>
                        Switch to Pulse Web
                      </Button>
                    </div>
                  }
                />
              </div>
            ) : (
              <>
                {/* VIEW 1: 3-LAYER OVERVIEW */}
                {activeView === 'overview' && (
                  <div className="space-y-6">
                    <PageHeader
                      title="Overview"
                      description={`Traffic, engagement, and top breakdowns for ${workspace.domain}.`}
                      actions={
                        <div className="flex items-center gap-2">
                          <div className="w-40">
                            <Select
                              value={period}
                              onChange={(val) => setPeriod(val as PeriodId)}
                              options={PERIOD_OPTIONS}
                            />
                          </div>
                          <Button
                            variant="filled"
                            color="primary"
                            leftIcon={<FiDownload />}
                            onClick={handleExport}
                          >
                            Export CSV
                          </Button>
                        </div>
                      }
                    />

                    {/* Layer 1: Max 4 KPI StatsCards in one responsive row */}
                    <BentoGrid cols={{ base: 1, sm: 2, lg: 4 }} gap="md">
                      {kpis.map((kpi) => (
                        <StatsCard
                          key={kpi.title}
                          title={kpi.title}
                          value={kpi.value}
                          suffix={kpi.suffix}
                          precision={kpi.precision}
                          trend={kpi.trend}
                          trendLabel="vs previous period"
                          status={kpi.status}
                          loading={simulateLoading}
                          icon={KPI_ICONS[kpi.icon]}
                        />
                      ))}
                    </BentoGrid>

                    {/* Layer 2: One Primary Time-Series Chart */}
                    <Card>
                      <CardHeader
                        action={
                          <Badge
                            color="base"
                            variant="soft"
                            content={PERIOD_OPTIONS.find((p) => p.value === period)?.label}
                          />
                        }
                      >
                        <CardTitle>Traffic Trend</CardTitle>
                        <CardDescription>
                          Unique visitors and total page views across the selected window
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        {simulateLoading ? (
                          <Skeleton className="h-[260px] w-full" />
                        ) : (
                          <AreaChart
                            data={chartData}
                            height={260}
                            series={[
                              { key: 'views', label: 'Page Views' },
                              { key: 'visitors', label: 'Unique Visitors' },
                            ]}
                          />
                        )}
                      </CardContent>
                    </Card>

                    {/* Layer 3: At most 2 side-by-side Top-5 BarList preview cards */}
                    <BentoGrid cols={{ base: 1, lg: 2 }} gap="md">
                      <Card>
                        <CardHeader
                          action={
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDrillDown('pages')}
                            >
                              View all →
                            </Button>
                          }
                        >
                          <CardTitle>Top Pages</CardTitle>
                          <CardDescription>Most visited routes with conversion rate</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <BarList
                            data={topPagesBarData}
                            loading={simulateLoading}
                            onSelect={() => handleDrillDown('pages')}
                          />
                        </CardContent>
                      </Card>

                      <Card>
                        <CardHeader
                          action={
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDrillDown('referrers')}
                            >
                              View all →
                            </Button>
                          }
                        >
                          <CardTitle>Top Referrers</CardTitle>
                          <CardDescription>Primary acquisition sources and traffic share</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <BarList
                            data={topReferrersBarData}
                            color="info"
                            loading={simulateLoading}
                            onSelect={() => handleDrillDown('referrers')}
                          />
                        </CardContent>
                      </Card>
                    </BentoGrid>
                  </div>
                )}

                {/* VIEW 2: TRAFFIC & PAGES SUBPAGE (Tabs + Searchable Table + EmptyState) */}
                {activeView === 'traffic' && (
                  <div className="space-y-6">
                    <PageHeader
                      title="Traffic & Breakdowns"
                      description="Sibling dimensions grouped in tabs to keep navigation clean and scannable."
                      actions={
                        <Button variant="outlined" leftIcon={<FiDownload />} onClick={handleExport}>
                          Export Table
                        </Button>
                      }
                    />

                    <Tabs
                      value={trafficTab}
                      onValueChange={(v) => {
                        setTrafficTab(v as TrafficTab);
                        setSearchQuery('');
                      }}
                    >
                      <TabsList>
                        <TabsTrigger value="pages">Pages</TabsTrigger>
                        <TabsTrigger value="referrers">Referrers</TabsTrigger>
                        <TabsTrigger value="countries">Countries</TabsTrigger>
                      </TabsList>

                      <TabsContent value="pages" className="mt-6">
                        <Card>
                          <CardHeader
                            action={
                              <div className="w-full sm:w-64">
                                <Input
                                  placeholder="Filter routes..."
                                  leftIcon={<FiSearch className="size-4" />}
                                  value={searchQuery}
                                  onChange={(e) => setSearchQuery(e.target.value)}
                                />
                              </div>
                            }
                          >
                            <CardTitle>Pages</CardTitle>
                            <CardDescription>
                              {filteredPages.length} of {TOP_PAGES_DATA.length} routes shown
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            {filteredPages.length === 0 ? (
                              <EmptyState
                                variant="compact"
                                icon={<FiSearch className="size-5" />}
                                title="No matching pages"
                                description={`No routes matched "${searchQuery}".`}
                                action={
                                  <Button variant="outlined" size="sm" onClick={() => setSearchQuery('')}>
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
                                      <TableHead className="text-right">Page Views</TableHead>
                                      <TableHead className="text-right">Bounce</TableHead>
                                      <TableHead className="text-right">Conversion</TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {filteredPages.map((row) => (
                                      <TableRow key={row.path}>
                                        <TableCell className="font-medium font-mono text-xs">
                                          {row.path}
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums">
                                          {row.visitors.toLocaleString()}
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums">
                                          {row.views.toLocaleString()}
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums text-muted-foreground">
                                          {row.bounce}
                                        </TableCell>
                                        <TableCell className="text-right">
                                          <Badge
                                            color={row.status}
                                            variant="soft"
                                            content={row.conversion}
                                            className="tabular-nums"
                                          />
                                        </TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              </TableContainer>
                            )}
                          </CardContent>
                        </Card>
                      </TabsContent>

                      <TabsContent value="referrers" className="mt-6">
                        <Card>
                          <CardHeader
                            action={
                              <div className="w-full sm:w-64">
                                <Input
                                  placeholder="Filter referrers..."
                                  leftIcon={<FiSearch className="size-4" />}
                                  value={searchQuery}
                                  onChange={(e) => setSearchQuery(e.target.value)}
                                />
                              </div>
                            }
                          >
                            <CardTitle>Referrers</CardTitle>
                            <CardDescription>
                              {filteredReferrers.length} of {TOP_REFERRERS_DATA.length} sources shown
                            </CardDescription>
                          </CardHeader>
                          <CardContent>
                            {filteredReferrers.length === 0 ? (
                              <EmptyState
                                variant="compact"
                                icon={<FiSearch className="size-5" />}
                                title="No matching referrers"
                                description={`No acquisition sources matched "${searchQuery}".`}
                                action={
                                  <Button variant="outlined" size="sm" onClick={() => setSearchQuery('')}>
                                    Clear filter
                                  </Button>
                                }
                              />
                            ) : (
                              <TableContainer>
                                <Table>
                                  <TableHeader>
                                    <TableRow>
                                      <TableHead>Source</TableHead>
                                      <TableHead className="text-right">Visitors</TableHead>
                                      <TableHead className="text-right">Share</TableHead>
                                      <TableHead className="text-right">Bounce Rate</TableHead>
                                    </TableRow>
                                  </TableHeader>
                                  <TableBody>
                                    {filteredReferrers.map((row) => (
                                      <TableRow key={row.source}>
                                        <TableCell className="font-medium">{row.source}</TableCell>
                                        <TableCell className="text-right tabular-nums">
                                          {row.visitors.toLocaleString()}
                                        </TableCell>
                                        <TableCell className="text-right">
                                          <Badge
                                            color={row.status}
                                            variant="soft"
                                            content={row.share}
                                            className="tabular-nums"
                                          />
                                        </TableCell>
                                        <TableCell className="text-right tabular-nums text-muted-foreground">
                                          {row.bounce}
                                        </TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              </TableContainer>
                            )}
                          </CardContent>
                        </Card>
                      </TabsContent>

                      <TabsContent value="countries" className="mt-6">
                        <Card>
                          <CardHeader
                            action={
                              <div className="w-full sm:w-64">
                                <Input
                                  placeholder="Filter countries..."
                                  leftIcon={<FiSearch className="size-4" />}
                                  value={searchQuery}
                                  onChange={(e) => setSearchQuery(e.target.value)}
                                />
                              </div>
                            }
                          >
                            <CardTitle>Audience by Country</CardTitle>
                            <CardDescription>Proportional visitor distribution across regions</CardDescription>
                          </CardHeader>
                          <CardContent>
                            {filteredCountries.length === 0 ? (
                              <EmptyState
                                variant="compact"
                                icon={<FiGlobe className="size-5" />}
                                title="No matching countries"
                                description={`No regions matched "${searchQuery}".`}
                                action={
                                  <Button variant="outlined" size="sm" onClick={() => setSearchQuery('')}>
                                    Clear filter
                                  </Button>
                                }
                              />
                            ) : (
                              <BarList data={filteredCountries} color="success" />
                            )}
                          </CardContent>
                        </Card>
                      </TabsContent>
                    </Tabs>
                  </div>
                )}

                {/* VIEW 3: REALTIME SUBPAGE */}
                {activeView === 'realtime' && (
                  <div className="space-y-6">
                    <PageHeader
                      title="Realtime"
                      description="Live active sessions and incoming telemetry stream."
                      actions={
                        <div className="flex items-center gap-2">
                          <Badge
                            color="success"
                            variant="soft"
                            content={`Live · ${activeUsers} active`}
                          />
                          <Button variant="outlined" size="sm" onClick={handleSimulateEvent}>
                            Simulate Event
                          </Button>
                        </div>
                      }
                    />

                    <BentoGrid cols={{ base: 1, sm: 3 }} gap="md">
                      <StatsCard
                        title="Active Users"
                        value={activeUsers}
                        trend={4.2}
                        trendLabel="last 5 min"
                        status="success"
                        icon={<FiUsers className="size-4" />}
                      />
                      <StatsCard
                        title="Events / min"
                        value={1284}
                        trend={6.4}
                        trendLabel="vs 1h avg"
                        status="info"
                        icon={<FiActivity className="size-4" />}
                      />
                      <StatsCard
                        title="Error Rate"
                        value={0.08}
                        suffix="%"
                        precision={2}
                        trend={-0.2}
                        trendLabel="nominal"
                        status="success"
                        icon={<FiTrendingDown className="size-4" />}
                      />
                    </BentoGrid>

                    <SystemLogs
                      title="Incoming Telemetry Stream"
                      session={workspace.projectId}
                      status="Streaming"
                      statusColor="success"
                      logs={logs}
                      maxHeight={320}
                    />
                  </div>
                )}

                {/* VIEW 4: SETTINGS & SETUP (Safe -> Destructive ordering) */}
                {activeView === 'settings' && (
                  <div className="space-y-6 max-w-3xl">
                    <PageHeader
                      title="Settings & Setup"
                      description="Ordered from safe integration steps to workspace preferences and an isolated Danger Zone."
                    />

                    {/* 1. Integration & Setup */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Tracking Installation</CardTitle>
                        <CardDescription>
                          Embed this snippet in your application head to begin collecting events.
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <CopyField label="Project ID" value={workspace.projectId} />
                        <CodeBlock title="index.html" language="html" code={trackingSnippet} />
                      </CardContent>
                    </Card>

                    {/* 2. General Preferences */}
                    <Card>
                      <CardHeader>
                        <CardTitle>Preferences</CardTitle>
                        <CardDescription>Control reporting cadence and privacy defaults.</CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <Switch
                          label="Weekly KPI digest"
                          description="Email a Monday morning summary of top metrics to workspace admins."
                          checked={weeklyDigest}
                          onChange={(e) => setWeeklyDigest(e.target.checked)}
                        />
                        <Switch
                          label="Anonymize visitor IP addresses"
                          description="Strip raw IP addresses before storing session telemetry."
                          checked={anonymizeIps}
                          onChange={(e) => setAnonymizeIps(e.target.checked)}
                        />
                        <Alert
                          color="info"
                          title="90-day raw retention"
                          description="Aggregated metrics are kept indefinitely. Raw event logs are retained for 90 days on the Pro plan."
                        />
                      </CardContent>
                      <CardFooter className="justify-end gap-2">
                        <Button
                          variant="outlined"
                          onClick={() => {
                            setWeeklyDigest(true);
                            setAnonymizeIps(true);
                          }}
                        >
                          Reset
                        </Button>
                        <Button variant="filled" color="primary" onClick={handleSaveSettings}>
                          Save Changes
                        </Button>
                      </CardFooter>
                    </Card>

                    {/* 3. Isolated Danger Zone */}
                    <Card className="border-ds-danger-500/30">
                      <CardHeader>
                        <CardTitle>Danger Zone</CardTitle>
                        <CardDescription>
                          Destructive actions are isolated here and protected by an AlertDialog.
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-medium text-foreground">Delete workspace</p>
                          <p className="text-sm text-muted-foreground">
                            Permanently remove all telemetry, reports, and tracking keys for {workspace.name}.
                          </p>
                        </div>
                        <Button
                          variant="outlined"
                          color="danger"
                          onClick={() => setDeleteDialogOpen(true)}
                        >
                          Delete Workspace
                        </Button>
                      </CardContent>
                    </Card>

                    <AlertDialog
                      open={deleteDialogOpen}
                      onOpenChange={setDeleteDialogOpen}
                      intent="danger"
                      title={`Delete ${workspace.name}?`}
                      description="All historical analytics and active tracking keys will be permanently removed. This action cannot be undone."
                      confirmLabel="Delete Workspace"
                      onConfirm={handleDeleteWorkspace}
                    />
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
