import { forwardRef, useId, Fragment, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../utils/cn';
import {
  defaultChartFormatter,
  formatTickValue,
  getVisibleLabelIndices,
  handleChartKeyDown,
} from '../utils/chartMath';
import {
  ChartEmptyState,
  ChartLegend,
  ChartSkeleton,
  ChartTooltip,
} from '../utils/ChartPrimitives';
import { useBarChart } from './useBarChart';

export interface BarChartSeries {
  key: string;
  label: string;
  color?: string;
}

export type BarChartTexture = 'none' | 'striped' | 'dots' | 'grid' | 'gradient';

export interface BarChartProps extends Omit<ComponentPropsWithoutRef<'div'>, 'onSelect'> {
  data: Record<string, string | number>[];
  series: BarChartSeries[];
  /** @default '100%' */
  height?: number | string;
  /** @default true */
  showGrid?: boolean;
  /** @default true */
  showLabels?: boolean;
  /** @default true */
  showTooltip?: boolean;
  /** @default true */
  animate?: boolean;
  /** @default 4 */
  barGap?: number;
  /** @default 64 */
  maxBarWidth?: number;
  /** @default true */
  rounded?: boolean;
  /** @default 'none' */
  texture?: BarChartTexture;
  /** @default false */
  showTrack?: boolean;
  /** @default false */
  stacked?: boolean;
  /** @default false */
  showYAxis?: boolean;
  /** @default false */
  showLegend?: boolean;
  /** Key in `data` items used for x-axis and tooltip labels. @default 'label' */
  labelKey?: string;
  /** Custom formatter for Y-axis ticks and tooltip values. */
  valueFormatter?: (value: number) => string;
  /** Maximum number of X-axis labels displayed before evenly thinning ticks. @default 12 */
  maxLabels?: number;
  /** Accessible label for the chart SVG. @default 'Bar chart' */
  ariaLabel?: string;
  /** Displays a loading skeleton instead of the chart. @default false */
  loading?: boolean;
  /** Optional content rendered when `data` is empty. */
  emptyText?: ReactNode;
  /** Fires when a bar group is clicked or selected via keyboard. */
  onSelect?: (item: Record<string, string | number>, index: number) => void;
}

/**
 * Prop-driven (`data`, `series`) SVG bar chart supporting grouped/stacked bars and optional SVG textures.
 *
 * @example
 * ```tsx
 * <BarChart
 *   data={[{ label: 'Q1', sales: 120 }, { label: 'Q2', sales: 180 }]}
 *   series={[{ key: 'sales', label: 'Sales' }]}
 * />
 * ```
 */
export const BarChart = forwardRef<HTMLDivElement, BarChartProps>(function BarChart(
  {
    data,
    series,
    height = '100%',
    className,
    style,
    showGrid = true,
    showLabels = true,
    showTooltip = true,
    animate = true,
    barGap = 4,
    maxBarWidth = 64,
    rounded = true,
    texture = 'none',
    showTrack = false,
    stacked = false,
    showYAxis = false,
    showLegend = false,
    labelKey = 'label',
    valueFormatter = defaultChartFormatter,
    maxLabels = 12,
    ariaLabel = 'Bar chart',
    loading = false,
    emptyText,
    onSelect,
    ...props
  },
  ref
) {
  const chartId = useId().replace(/[^a-zA-Z0-9-_]/g, '');
  const {
    chartRef,
    tooltipRef,
    hoveredIndex,
    tooltipPos,
    setHoveredIndex,
    validSeries,
    minVal,
    range,
    baselineY,
    width,
    svgHeight,
    groupWidth,
    groupPadding,
    barWidth,
    handleMouseMove,
    handleTouchMove,
    isNearTop
  } = useBarChart({ data, series, barGap, maxBarWidth, stacked });

  if (loading) {
    return <ChartSkeleton slot="bar-chart" height={height} className={className} style={style} />;
  }

  if (!data || data.length === 0 || !series || series.length === 0) {
    if (emptyText !== undefined) {
      return (
        <ChartEmptyState
          slot="bar-chart"
          height={height}
          emptyText={emptyText}
          className={className}
          style={style}
        />
      );
    }
    return null;
  }

  const hoveredItem = hoveredIndex !== null ? data[hoveredIndex] : undefined;
  const yTicks = [1, 0.75, 0.5, 0.25, 0];
  const visibleLabelIndices = new Set(getVisibleLabelIndices(data.length, maxLabels));

  return (
    <div
      ref={ref}
      data-slot="bar-chart"
      className={cn('w-full flex-1 flex flex-col relative overflow-visible', className)}
      style={{ height: typeof height === 'number' ? `${height}px` : height, ...style }}
      {...props}
    >
      <div className="relative flex-1 flex min-h-0 w-full overflow-visible">
        {showYAxis && (
          <div className="flex flex-col justify-between pr-3 py-0.5 shrink-0 select-none text-right">
            {yTicks.map((ratio) => {
              const tickVal = formatTickValue(minVal + range * ratio, range);
              return (
                <span
                  key={ratio}
                  className="text-[10px] font-medium tabular-nums text-muted-foreground leading-none"
                >
                  {valueFormatter(tickVal)}
                </span>
              );
            })}
          </div>
        )}

        <div className="relative flex-1 w-full min-h-0 overflow-visible">
          <svg
            ref={chartRef}
            role="img"
            aria-label={ariaLabel}
            tabIndex={0}
            viewBox={`0 0 ${width} ${svgHeight}`}
            preserveAspectRatio="none"
            className="w-full h-full block overflow-visible outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-sm"
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setHoveredIndex(null)}
            onTouchMove={handleTouchMove}
            onTouchEnd={() => setHoveredIndex(null)}
            onKeyDown={(e) =>
              handleChartKeyDown(
                e,
                data.length,
                hoveredIndex,
                setHoveredIndex,
                onSelect ? (idx) => data[idx] && onSelect(data[idx], idx) : undefined
              )
            }
            onClick={
              onSelect && hoveredIndex !== null
                ? () => {
                    const item = data[hoveredIndex];
                    if (item) onSelect(item, hoveredIndex);
                  }
                : undefined
            }
          >
            <defs>
              <pattern
                id={`bar-texture-striped-${chartId}`}
                width="8"
                height="8"
                patternTransform="rotate(45 0 0)"
                patternUnits="userSpaceOnUse"
              >
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="8"
                  stroke="white"
                  strokeOpacity="0.22"
                  strokeWidth="2.5"
                />
              </pattern>
              <pattern
                id={`bar-texture-dots-${chartId}`}
                width="8"
                height="8"
                patternUnits="userSpaceOnUse"
              >
                <circle
                  cx="4"
                  cy="4"
                  r="1.4"
                  fill="white"
                  fillOpacity="0.25"
                />
              </pattern>
              <pattern
                id={`bar-texture-grid-${chartId}`}
                width="8"
                height="8"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 8 0 L 0 0 0 8"
                  fill="none"
                  stroke="white"
                  strokeOpacity="0.2"
                  strokeWidth="1"
                />
              </pattern>
              <linearGradient
                id={`bar-texture-gradient-${chartId}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="white" stopOpacity="0.25" />
                <stop offset="100%" stopColor="black" stopOpacity="0.2" />
              </linearGradient>
            </defs>

            {showGrid && [0.25, 0.5, 0.75, 1].map((line, i) => (
              <line
                key={i}
                x1="0"
                y1={svgHeight * (1 - line)}
                x2={width}
                y2={svgHeight * (1 - line)}
                className="stroke-border"
                strokeWidth="1"
                strokeDasharray="4 4"
                vectorEffect="non-scaling-stroke"
              />
            ))}

            {data.map((d, dataIdx) => {
              let stackedOffset = 0;
              return (
                <g key={dataIdx}>
                  {validSeries.map((s, seriesIdx) => {
                    const value = Number(d[s.key]) || 0;
                    const barHeight = Math.max(0, (Math.abs(value) / range) * svgHeight);
                    const x = stacked
                      ? dataIdx * groupWidth + groupPadding
                      : dataIdx * groupWidth + groupPadding + seriesIdx * (barWidth + barGap);
                    const y = stacked
                      ? value >= 0
                        ? baselineY - stackedOffset - barHeight
                        : baselineY + stackedOffset
                      : value >= 0
                        ? baselineY - barHeight
                        : baselineY;
                    if (stacked) {
                      stackedOffset += barHeight;
                    }
                    const isTopStacked = !stacked || seriesIdx === validSeries.length - 1;
                    const rx = rounded && isTopStacked ? Math.min(barWidth / 2, 6) : 0;

                    return (
                      <Fragment key={s.key}>
                        {showTrack && (!stacked || seriesIdx === 0) && (
                          <rect
                            x={x}
                            y={0}
                            width={barWidth}
                            height={svgHeight}
                            rx={rounded ? Math.min(barWidth / 2, 6) : 0}
                            className="fill-muted/40 dark:fill-muted/20 pointer-events-none"
                          />
                        )}
                        <motion.rect
                          x={x}
                          initial={animate ? { y: baselineY, height: 0 } : false}
                          animate={{ y, height: barHeight }}
                          width={barWidth}
                          fill={s.color}
                          rx={rx}
                          className={cn(
                            'transition-opacity duration-200 cursor-pointer',
                            hoveredIndex !== null && hoveredIndex !== dataIdx && 'opacity-40'
                          )}
                          style={{ transformOrigin: 'bottom' }}
                          whileHover={stacked ? undefined : {
                            scaleY: 1.03,
                            transition: { duration: 0.2 }
                          }}
                          transition={{
                            duration: 0.8,
                            delay: (dataIdx / data.length) * 0.3 + seriesIdx * 0.05,
                            type: "spring",
                            damping: 15,
                            stiffness: 100
                          }}
                        />
                        {texture && texture !== 'none' && (
                          <motion.rect
                            x={x}
                            initial={animate ? { y: baselineY, height: 0 } : false}
                            animate={{ y, height: barHeight }}
                            width={barWidth}
                            fill={`url(#bar-texture-${texture}-${chartId})`}
                            rx={rx}
                            className="pointer-events-none"
                            style={{ transformOrigin: 'bottom' }}
                            whileHover={stacked ? undefined : {
                              scaleY: 1.03,
                              transition: { duration: 0.2 }
                            }}
                            transition={{
                              duration: 0.8,
                              delay: (dataIdx / data.length) * 0.3 + seriesIdx * 0.05,
                              type: "spring",
                              damping: 15,
                              stiffness: 100
                            }}
                          />
                        )}
                      </Fragment>
                    );
                  })}
                </g>
              );
            })}
          </svg>

          {showTooltip && hoveredItem && (
            <ChartTooltip
              tooltipRef={tooltipRef}
              title={hoveredItem[labelKey] ?? hoveredItem.label}
              items={validSeries.map((s) => ({
                key: s.key,
                label: s.label,
                color: s.color,
                value: Number(hoveredItem[s.key]) || 0,
              }))}
              pos={tooltipPos}
              isNearTop={isNearTop}
              valueFormatter={valueFormatter}
            />
          )}
        </div>
      </div>

      {showLabels && (
        <div className={cn('flex w-full mt-4 shrink-0 overflow-hidden', showYAxis && 'pl-10')}>
          {data.map((d, i) => {
            if (!visibleLabelIndices.has(i)) return null;
            return (
              <div key={i} className="flex-1 text-center min-w-0">
                <span
                  className={cn(
                    'text-[10px] font-bold uppercase tracking-widest text-muted-foreground transition-colors inline-block whitespace-nowrap',
                    hoveredIndex === i && 'text-foreground'
                  )}
                >
                  {d[labelKey] ?? d.label}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {showLegend && <ChartLegend items={validSeries} shape="square" />}
    </div>
  );
});

BarChart.displayName = 'BarChart';
