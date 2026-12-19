import * as React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../utils/cn';
import {
  DEFAULT_CHART_COLORS,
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

import { buildAreaLinePath, useAreaChart, type AreaChartSeries } from './useAreaChart';

export interface AreaChartProps extends Omit<React.ComponentPropsWithoutRef<'div'>, 'onSelect'> {
  data: Record<string, string | number>[];
  series: AreaChartSeries[];
  /** @default '100%' */
  height?: number | string;
  /** @default true */
  showGrid?: boolean;
  /** @default true */
  showLabels?: boolean;
  /** Maximum number of X-axis labels displayed before evenly thinning ticks. @default 8 */
  maxLabels?: number;
  /** @default true */
  showTooltip?: boolean;
  /** @default true */
  animate?: boolean;
  /** @default 'linear' */
  curve?: 'linear' | 'smooth';
  /** @default true */
  showDots?: boolean | 'hover';
  /** @default false */
  showYAxis?: boolean;
  /** @default false */
  showLegend?: boolean;
  /** Key in `data` items used for x-axis and tooltip labels. @default 'label' */
  labelKey?: string;
  /** Custom formatter for Y-axis ticks and tooltip values. */
  valueFormatter?: (value: number) => string;
  /** Accessible label for the chart SVG. @default 'Area chart' */
  ariaLabel?: string;
  /** Displays a loading skeleton instead of the chart. @default false */
  loading?: boolean;
  /** Optional content rendered when `data` is empty. */
  emptyText?: React.ReactNode;
  /** Fires when a data point is clicked or selected via keyboard. */
  onSelect?: (item: Record<string, string | number>, index: number) => void;
}

/**
 * Prop-driven (`data`, `series`) responsive SVG area chart with grid, labels, and interactive tooltips.
 *
 * @example
 * ```tsx
 * <AreaChart
 *   data={[{ label: 'Jan', revenue: 4200 }, { label: 'Feb', revenue: 5100 }]}
 *   series={[{ key: 'revenue', label: 'Revenue' }]}
 * />
 * ```
 */
export const AreaChart = React.forwardRef<HTMLDivElement, AreaChartProps>(function AreaChart(
  {
    data,
    series,
    height = '100%',
    className,
    style,
    showGrid = true,
    showLabels = true,
    maxLabels = 8,
    showTooltip = true,
    animate = true,
    curve = 'linear',
    showDots = true,
    showYAxis = false,
    showLegend = false,
    labelKey = 'label',
    valueFormatter = defaultChartFormatter,
    ariaLabel = 'Area chart',
    loading = false,
    emptyText,
    onSelect,
    ...props
  },
  ref
) {
  const chartId = React.useId().replace(/[^a-zA-Z0-9-_]/g, '');
  const {
    chartRef,
    tooltipRef,
    hoveredIndex,
    tooltipPos,
    allSeriesPoints,
    handleMouseMove,
    handleTouchMove,
    setHoveredIndex,
    isNearTop,
    minVal,
    maxVal,
    baselineY,
    width,
    svgHeight
  } = useAreaChart({
    data,
    series,
    defaultColors: DEFAULT_CHART_COLORS
  });

  if (loading) {
    return <ChartSkeleton slot="area-chart" height={height} className={className} style={style} />;
  }

  if (!data || data.length === 0 || !series || series.length === 0) {
    if (emptyText !== undefined) {
      return (
        <ChartEmptyState
          slot="area-chart"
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
  const hoverLineX =
    hoveredIndex !== null
      ? data.length === 1
        ? width / 2
        : (hoveredIndex / (data.length - 1)) * width
      : 0;
  const yTicks = [1, 0.75, 0.5, 0.25, 0];
  const valueRange = maxVal - minVal || 1;
  const visibleLabelIndices = getVisibleLabelIndices(data.length, maxLabels);

  return (
    <div
      ref={ref}
      data-slot="area-chart"
      className={cn("w-full flex-1 flex flex-col min-h-0 overflow-visible", className)}
      style={{ height: typeof height === 'number' ? `${height}px` : height, ...style }}
      {...props}
    >
      <div className="relative flex-1 flex min-h-0 w-full overflow-visible">
        {showYAxis && (
          <div className="flex flex-col shrink-0">
            <div className="relative flex-1 pr-3 select-none text-right">
              <div className="invisible flex flex-col" aria-hidden="true">
                {yTicks.map((ratio) => {
                  const tickVal = formatTickValue(minVal + valueRange * ratio, valueRange);
                  return (
                    <span
                      key={ratio}
                      data-tick={valueFormatter(tickVal)}
                      className="text-[10px] font-medium tabular-nums leading-none whitespace-nowrap before:content-[attr(data-tick)]"
                    />
                  );
                })}
              </div>
              {yTicks.map((ratio) => {
                const tickVal = formatTickValue(minVal + valueRange * ratio, valueRange);
                return (
                  <span
                    key={ratio}
                    style={{ top: `${(1 - ratio) * 100}%` }}
                    className="absolute right-3 -translate-y-1/2 text-[10px] font-medium tabular-nums text-muted-foreground leading-none whitespace-nowrap"
                  >
                    {valueFormatter(tickVal)}
                  </span>
                );
              })}
            </div>
            {showLabels && <div className="mt-3 h-4 shrink-0" aria-hidden="true" />}
          </div>
        )}

        <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-visible">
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
                {animate && (
                  <clipPath id={`reveal-${chartId}`}>
                    <motion.rect
                      x={-10}
                      y={-10}
                      height={svgHeight + 20}
                      initial={{ width: 0 }}
                      animate={{ width: width + 20 }}
                      transition={{ duration: 1.1, ease: 'easeOut' }}
                    />
                  </clipPath>
                )}
                {allSeriesPoints.map(s => (
                  <linearGradient key={`grad-${s.key}-${chartId}`} id={`grad-${s.key}-${chartId}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={s.color} stopOpacity={s.fillOpacity} style={{ stopColor: s.color }} />
                    <stop offset="100%" stopColor={s.color} stopOpacity={0} style={{ stopColor: s.color }} />
                  </linearGradient>
                ))}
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

              {showTooltip && hoveredItem && (
                <line
                  x1={hoverLineX}
                  y1="0"
                  x2={hoverLineX}
                  y2={svgHeight}
                  className="stroke-border"
                  strokeWidth="1"
                  vectorEffect="non-scaling-stroke"
                />
              )}

              {allSeriesPoints.map((s) => {
                const linePath = buildAreaLinePath(s.points, curve, svgHeight);
                const firstX = s.points[0]?.x ?? 0;
                const lastX = s.points[s.points.length - 1]?.x ?? width;
                const areaPath = `${linePath} L ${lastX} ${baselineY} L ${firstX} ${baselineY} Z`;

                return (
                  <React.Fragment key={s.key}>
                    <motion.path
                      d={areaPath}
                      fill={`url(#grad-${s.key}-${chartId})`}
                      initial={animate ? { opacity: 0 } : false}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 1 }}
                    />
                    <motion.path
                      d={linePath}
                      fill="none"
                      stroke={s.color}
                      strokeWidth={s.strokeWidth}
                      strokeDasharray={s.strokeDasharray}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      clipPath={animate ? `url(#reveal-${chartId})` : undefined}
                      initial={animate ? { opacity: 0 } : false}
                      animate={animate ? { opacity: 1 } : undefined}
                      transition={{ duration: 0.4, ease: 'easeOut' }}
                      vectorEffect="non-scaling-stroke"
                    />
                  </React.Fragment>
                );
              })}
            </svg>

            {showDots !== false && (
              <div className="absolute inset-0 pointer-events-none touch-none">
                {allSeriesPoints.map((s) => (
                  s.points.map((p, i) => {
                    const isActive = hoveredIndex === i;
                    if (showDots === 'hover' && !isActive) return null;

                    return (
                      <motion.div
                        key={`${s.key}-${i}`}
                        className="absolute rounded-full border-2 transition-[width,height,background-color] duration-200"
                        style={{
                          left: `${(p.x / width) * 100}%`,
                          top: `${(p.y / svgHeight) * 100}%`,
                          width: isActive ? 12 : 8,
                          height: isActive ? 12 : 8,
                          x: "-50%",
                          y: "-50%",
                          backgroundColor: isActive ? s.color : 'var(--color-card, #fff)',
                          borderColor: s.color,
                        }}
                        initial={animate && showDots === true ? { scale: 0, opacity: 0 } : false}
                        animate={{
                          scale: 1,
                          opacity: 1,
                        }}
                        transition={showDots === 'hover' ? { duration: 0.12 } : { delay: (i / data.length) * 0.5 + 1 }}
                      />
                    );
                  })
                ))}
              </div>
            )}

            {showTooltip && hoveredItem && (
              <ChartTooltip
                tooltipRef={tooltipRef}
                title={hoveredItem[labelKey] ?? hoveredItem.label}
                items={allSeriesPoints.map((s) => ({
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

          {showLabels && (
            <div className="flex justify-between gap-2 mt-3 shrink-0 overflow-hidden">
              {visibleLabelIndices.map((idx) => {
                const d = data[idx];
                if (!d) return null;
                return (
                  <span
                    key={idx}
                    className={cn(
                      "text-[10px] font-bold uppercase tracking-widest text-muted-foreground transition-colors whitespace-nowrap",
                      hoveredIndex === idx && "text-foreground"
                    )}
                  >
                    {d[labelKey] ?? d.label}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {showLegend && <ChartLegend items={allSeriesPoints} shape="circle" />}
    </div>
  );
});

AreaChart.displayName = 'AreaChart';
