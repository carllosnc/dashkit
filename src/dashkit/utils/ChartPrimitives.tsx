import type * as React from 'react';
import { cn } from './cn';

export interface ChartStateBoxProps {
  slot: string;
  height?: number | string;
  className?: string;
  style?: React.CSSProperties;
}

export function ChartSkeleton({
  slot,
  height = '100%',
  className,
  style,
}: ChartStateBoxProps) {
  return (
    <div
      data-slot={slot}
      data-loading="true"
      aria-busy="true"
      className={cn(
        'w-full flex-1 flex items-center justify-center rounded-lg bg-secondary/40 dark:bg-muted/30 animate-pulse min-h-[160px]',
        className
      )}
      style={{ height: typeof height === 'number' ? `${height}px` : height, ...style }}
    />
  );
}

export function ChartEmptyState({
  slot,
  height = '100%',
  emptyText,
  className,
  style,
}: ChartStateBoxProps & { emptyText: React.ReactNode }) {
  return (
    <div
      data-slot={slot}
      data-empty="true"
      className={cn(
        'w-full flex-1 flex items-center justify-center text-sm text-muted-foreground min-h-[160px] px-4 text-center',
        className
      )}
      style={{ height: typeof height === 'number' ? `${height}px` : height, ...style }}
    >
      {emptyText}
    </div>
  );
}

export interface ChartTooltipSeriesItem {
  key: string;
  label: string;
  color?: string;
  value: number;
}

export interface ChartTooltipProps {
  tooltipRef?: React.Ref<HTMLDivElement>;
  title: React.ReactNode;
  items: ChartTooltipSeriesItem[];
  pos: { x: number; y: number };
  isNearTop: boolean;
  valueFormatter: (value: number) => string;
}

export function ChartTooltip({
  tooltipRef,
  title,
  items,
  pos,
  isNearTop,
  valueFormatter,
}: ChartTooltipProps) {
  return (
    <div
      ref={tooltipRef}
      className={cn(
        'absolute z-50 pointer-events-none transform -translate-x-1/2 bg-popover text-popover-fg ds-rounded border border-border p-3 shadow-xl backdrop-blur-sm flex flex-col gap-2 min-w-[140px] transition-transform duration-200',
        isNearTop ? 'translate-y-4' : '-translate-y-full -mt-12'
      )}
      style={{
        left: pos.x,
        top: pos.y,
      }}
    >
      <div className="flex border-b border-border pb-1 mb-1">
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          {title}
        </span>
      </div>
      {items.map((item) => (
        <div key={item.key} className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="size-2 rounded-full" style={{ backgroundColor: item.color }} />
            <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
              {item.label}
            </span>
          </div>
          <span className="text-xs font-bold tabular-nums text-foreground">
            {valueFormatter(item.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

export interface ChartLegendProps {
  items: { key: string; label: string; color?: string }[];
  shape?: 'circle' | 'square';
}

export function ChartLegend({ items, shape = 'circle' }: ChartLegendProps) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mt-3 shrink-0">
      {items.map((item) => (
        <div key={item.key} className="flex items-center gap-2">
          <span
            className={cn('size-2.5 shrink-0', shape === 'circle' ? 'rounded-full' : 'rounded-sm')}
            style={{ backgroundColor: item.color }}
          />
          <span className="text-xs font-medium text-muted-foreground">{item.label}</span>
        </div>
      ))}
    </div>
  );
}
