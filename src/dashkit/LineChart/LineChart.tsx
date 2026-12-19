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
import { buildLineChartPath, useLineChart } from './useLineChart';

export interface LineChartSeries {
  key: string;
  label: string;
  color?: string;
  strokeDasharray?: string;
  strokeWidth?: number;
}

export interface LineChartProps extends Omit<React.ComponentPropsWithoutRef<'div'>, 'onSelect'> {
  data: Record<string, string | number>[];
  series: LineChartSeries[];
  /** Optional explicit height. When omitted, defaults to a 2.5:1 aspect ratio. */
  height?: number | string;
  /** @default true */
  showGrid?: boolean;
  /** @default true */
  showLabels?: boolean;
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
  /** Maximum number of X-axis labels displayed before evenly thinning ticks. @default 8 */
  maxLabels?: number;
  /** Accessible label for the chart SVG. @default 'Line chart' */
  ariaLabel?: string;
  /** Displays a loading skeleton instead of the chart. @default false */
  loading?: boolean;
  /** Optional content rendered when `data` is empty. */
  emptyText?: React.ReactNode;
  /** Fires when a data point is clicked or selected via keyboard. */
  onSelect?: (item: Record<string, string | number>, index: number) => void;
}

/**
 * Prop-driven (`data`, `series`) multi-series SVG line chart with interactive hover tooltips.
 *
 * @example
 * ```tsx
 * <LineChart
 *   data={[{ label: 'Mon', visits: 320 }, { label: 'Tue', visits: 410 }]}
 *   series={[{ key: 'visits', label: 'Visits' }]}
 * />
 * ```
 */
export const LineChart = React.forwardRef<HTMLDivElement, LineChartProps>(function LineChart(
  {
    data,
    series,
    height,
    className,
    style,
    showGrid = true,
    showLabels = true,
    showTooltip = true,
    animate = true,
    curve = 'linear',
    showDots = true,
    showYAxis = false,
    showLegend = false,
    labelKey = 'label',
    valueFormatter = defaultChartFormatter,
    maxLabels = 8,
    ariaLabel = 'Line chart',
    loading = false,
    emptyText,
    onSelect,
    ...props
  },
  ref
) {
  const chartId = React.useId().replace(/:/g, '');
  const validSeries = React.useMemo(() => series.map((s, i) => ({
    ...s,
    color: s.color || DEFAULT_CHART_COLORS[i % DEFAULT_CHART_COLORS.length],
    strokeWidth: s.strokeWidth ?? 2.5,
  })), [series]);

  const {
    chartRef,
    tooltipRef,
    hoveredIndex,
    setHoveredIndex,
    tooltipPos,
    allSeriesPoints,
    handleMouseMove,
    handleTouchMove,
    isNearTop,
    minVal,
    maxVal,
    width,
    svgHeight
  } = useLineChart({ data, series: validSeries });

  if (loading) {
    return <ChartSkeleton slot="line-chart" height={height} className={className} style={style} />;
  }

  if (!data || data.length === 0 || !series || series.length === 0) {
    if (emptyText !== undefined) {
      return (
        <ChartEmptyState
          slot="line-chart"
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
      data-slot="line-chart"
      className={cn(
        'w-full flex flex-col relative overflow-visible',
        height !== undefined && 'flex-1 min-h-0',
        className
      )}
      style={
        height !== undefined
          ? { height: typeof height === 'number' ? `${height}px` : height, ...style }
          : style
      }
      {...props}
    >
      <div
        className={cn(
          'relative w-full flex overflow-visible',
          height !== undefined ? 'flex-1 min-h-0' : 'aspect-[2.5/1]'
        )}
      >
        {showYAxis && (
          <div className="flex flex-col justify-between pr-3 py-0.5 shrink-0 select-none text-right">
            {yTicks.map((ratio) => {
              const tickVal = formatTickValue(minVal + valueRange * ratio, valueRange);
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

        <div className="relative flex-1 w-full h-full min-h-0 overflow-visible">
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
            {animate && (
              <defs>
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
              </defs>
            )}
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
              const linePath = buildLineChartPath(s.points, curve, svgHeight);

              return (
                <motion.path
                  key={s.key}
                  d={linePath}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={s.strokeWidth}
                  strokeDasharray={s.strokeDasharray}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  clipPath={animate ? `url(#reveal-${chartId})` : undefined}
                  vectorEffect="non-scaling-stroke"
                  initial={animate ? { opacity: 0 } : false}
                  animate={animate ? { opacity: 1 } : undefined}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                />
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
                      className="absolute rounded-full border-2 transition-all duration-200"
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
        <div className={cn('flex justify-between gap-2 mt-4 shrink-0 overflow-hidden', showYAxis && 'pl-10')}>
          {visibleLabelIndices.map((idx) => {
            const d = data[idx];
            if (!d) return null;
            return (
              <span
                key={idx}
                className={cn(
                  'text-[10px] font-bold uppercase tracking-widest text-muted-foreground transition-colors whitespace-nowrap',
                  hoveredIndex === idx && 'text-foreground'
                )}
              >
                {d[labelKey] ?? d.label}
              </span>
            );
          })}
        </div>
      )}

      {showLegend && <ChartLegend items={validSeries} shape="circle" />}
    </div>
  );
});

LineChart.displayName = 'LineChart';
