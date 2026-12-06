import * as React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../utils/cn';
import { Card } from '../Card/Card';
import { AnimateNumber } from '../AnimateNumber/AnimateNumber';
import { Divider } from '../Divider/Divider';

function TrendingUpIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  );
}

function TrendingDownIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <polyline points="22 17 13.5 8.5 8.5 13.5 2 7" />
      <polyline points="16 17 22 17 22 11" />
    </svg>
  );
}

export interface StatsCardProps extends Omit<React.ComponentPropsWithoutRef<typeof Card>, 'title' | 'children'> {
  title: string;
  value?: number;
  /** @default "" */
  prefix?: string;
  /** @default "" */
  suffix?: string;
  /** @default 0 */
  precision?: number;
  trend?: number;
  trendLabel?: string;
  icon?: React.ReactNode;
  description?: string;
  /** @default 'neutral' */
  status?: 'success' | 'danger' | 'warning' | 'info' | 'neutral';
  /** @default false */
  animate?: boolean;
  /**
   * Renders a skeleton placeholder while preserving card title and dimensions.
   * @default false
   */
  loading?: boolean;
  chart?: {
    data: number[];
    color?: string;
  };
}

const STATUS_COLORS: Record<'success' | 'danger' | 'warning' | 'info' | 'neutral', string> = {
  success: 'text-ds-success-600 dark:text-ds-success-400',
  danger: 'text-ds-danger-600 dark:text-ds-danger-400',
  warning: 'text-ds-warning-600 dark:text-ds-warning-400',
  info: 'text-ds-info-600 dark:text-ds-info-400',
  neutral: 'text-muted-foreground',
};

const SPARKLINE_WIDTH = 100;
const SPARKLINE_HEIGHT = 40;
const SPARKLINE_PADDING_Y = 4;

function buildSparklinePath(data: number[]): string {
  if (data.length === 0) return '';

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const innerHeight = SPARKLINE_HEIGHT - SPARKLINE_PADDING_Y * 2;

  const points = data.map((val, i) => ({
    x: data.length > 1 ? (i / (data.length - 1)) * SPARKLINE_WIDTH : SPARKLINE_WIDTH / 2,
    y: SPARKLINE_PADDING_Y + innerHeight - ((val - min) / range) * innerHeight,
  }));

  const first = points[0];
  if (!first) return '';
  if (points.length === 1) {
    return `M 0 ${first.y} L ${SPARKLINE_WIDTH} ${first.y}`;
  }
  if (points.length === 2) {
    const second = points[1]!;
    return `M ${first.x} ${first.y} L ${second.x} ${second.y}`;
  }

  const clampY = (y: number) =>
    Math.max(SPARKLINE_PADDING_Y, Math.min(SPARKLINE_HEIGHT - SPARKLINE_PADDING_Y, y));

  let path = `M ${first.x} ${first.y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)]!;
    const p1 = points[i]!;
    const p2 = points[i + 1]!;
    const p3 = points[Math.min(points.length - 1, i + 2)]!;

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = clampY(p1.y + (p2.y - p0.y) / 6);
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = clampY(p2.y - (p3.y - p1.y) / 6);

    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return path;
}

/**
 * Prop-driven (`title`, `value`, `trend`, `status`, `chart`) KPI metric card.
 *
 * @example
 * ```tsx
 * <StatsCard title="MRR" value={64900} prefix="$" trend={12.4} status="success" />
 * ```
 */
export const StatsCard = React.forwardRef<HTMLDivElement, StatsCardProps>(function StatsCard(
  {
    title,
    value = 0,
    prefix = "",
    suffix = "",
    precision = 0,
    trend,
    trendLabel,
    icon,
    description,
    status = 'neutral',
    animate = false,
    loading = false,
    className,
    chart,
    ...props
  },
  ref
) {
  const sparkGradId = React.useId();
  const sparkRevealId = `${sparkGradId}-reveal`;
  const TrendIcon = typeof trend === 'number' && trend < 0
    ? TrendingDownIcon
    : TrendingUpIcon;
  const statusColor = STATUS_COLORS[status];
  const hasChartData = Boolean(chart && chart.data.length > 0);

  const sparklinePath = React.useMemo(
    () => (chart?.data.length ? buildSparklinePath(chart.data) : ''),
    [chart]
  );

  return (
    <Card
      ref={ref}
      data-slot="stats-card"
      aria-busy={loading || undefined}
      className={cn('relative overflow-hidden', !hasChartData && !loading && 'pb-4', loading && !chart && 'pb-4', className)}
      animate={animate}
      {...props}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5 overflow-hidden flex-1 min-w-0">
          <p className="text-xs font-medium text-muted-foreground tracking-wider uppercase">{title}</p>
          {loading ? (
            <div data-slot="stats-card-skeleton" className="space-y-2 pt-0.5">
              <div className="h-8 w-28 rounded-md bg-muted animate-pulse" />
              <div className="h-4 w-20 rounded bg-muted animate-pulse" />
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-3xl font-bold text-foreground tabular-nums tracking-tight whitespace-nowrap truncate leading-none">
                  <AnimateNumber
                    value={value}
                    prefix={prefix}
                    suffix={suffix}
                    precision={precision}
                  />
                </span>
              </div>
              {typeof trend === 'number' && (
                <div className="flex items-center gap-1.5 pt-0.5">
                  <span className={cn('flex items-center gap-1 text-[13px] font-bold', statusColor)}>
                    <TrendIcon className="size-3.5" aria-hidden="true" />
                    {trend > 0 ? '+' : ''}{trend}%
                  </span>
                  {trendLabel && (
                    <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
                      {trendLabel}
                    </span>
                  )}
                </div>
              )}
            </>
          )}
        </div>
        {icon && <div className="text-muted-foreground shrink-0 flex items-center">{icon}</div>}
      </div>

      {description && (
        <div>
          <Divider variant="dashed" className="w-auto mb-[16px]" />
          {loading ? (
            <div className="h-3.5 w-3/4 rounded bg-muted animate-pulse mt-1" />
          ) : (
            <p className="text-xs text-muted-foreground mt-1">{description}</p>
          )}
        </div>
      )}

      {loading && chart ? (
        <div className="h-12 -mx-6 mt-auto bg-muted/40 animate-pulse" aria-hidden="true" />
      ) : hasChartData && chart ? (
        <div className="h-12 -mx-6 mt-auto">
          <svg
            aria-hidden="true"
            viewBox="0 0 100 40"
            className={cn('w-full h-full overflow-visible', !chart.color && statusColor)}
            style={chart.color ? { color: chart.color } : undefined}
            preserveAspectRatio="none"
          >
            <defs>
              {animate && (
                <clipPath id={sparkRevealId}>
                  <motion.rect
                    x={-10}
                    y={-10}
                    height={SPARKLINE_HEIGHT + 20}
                    initial={{ width: 0 }}
                    animate={{ width: SPARKLINE_WIDTH + 20 }}
                    transition={{ duration: 1.5, ease: 'easeInOut' }}
                  />
                </clipPath>
              )}
              <linearGradient id={sparkGradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity={0.2} />
                <stop offset="100%" stopColor="currentColor" stopOpacity={0} />
              </linearGradient>
            </defs>
            <motion.path
              d={`${sparklinePath} L ${SPARKLINE_WIDTH} ${SPARKLINE_HEIGHT} L 0 ${SPARKLINE_HEIGHT} Z`}
              fill={`url(#${sparkGradId})`}
              initial={animate ? { opacity: 0 } : false}
              animate={{ opacity: 1 }}
              transition={{ duration: 1 }}
            />
            <motion.path
              d={sparklinePath}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
              strokeLinejoin="round"
              clipPath={animate ? `url(#${sparkRevealId})` : undefined}
              initial={animate ? { opacity: 0 } : false}
              animate={animate ? { opacity: 1 } : undefined}
              transition={{ duration: 0.4, ease: 'easeOut' }}
            />
          </svg>
        </div>
      ) : null}
    </Card>
  );
});

StatsCard.displayName = 'StatsCard';
