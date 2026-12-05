import { forwardRef, useMemo, type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '../utils/cn';

export interface BarListItem {
  id?: string;
  name: string;
  value: number;
  secondaryValue?: number | string;
  icon?: ReactNode;
  href?: string;
}

export type BarListColor = 'primary' | 'info' | 'success' | 'warning' | 'danger' | 'neutral';
export type BarListVariant = 'fill' | 'underline';

export interface BarListProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onSelect' | 'color'> {
  /** Ranked breakdown items to visualize. */
  data: BarListItem[];
  /** Formats primary numeric values. @default (v) => v.toLocaleString() */
  valueFormatter?: (value: number) => string;
  /** Formats optional secondary values (e.g. conversion rate or share). */
  secondaryValueFormatter?: (value: number | string) => string;
  /** Currently selected item key (`item.id ?? item.name`) for interactive cross-filtering. */
  activeKey?: string;
  /** Makes rows interactive and fires when a row is clicked. */
  onSelect?: (item: BarListItem) => void;
  /** Bar visual style: proportional background fill or bottom underline bar. @default 'fill' */
  variant?: BarListVariant;
  /** Semantic color tone of the proportional bar. @default 'primary' */
  color?: BarListColor;
  /** Optional sort order applied to items. @default 'none' */
  sortOrder?: 'descending' | 'ascending' | 'none';
  /** Displays skeleton placeholder rows while loading. @default false */
  loading?: boolean;
  /** Number of skeleton rows shown when `loading` is true. @default 5 */
  loadingRows?: number;
  /** Content shown when `data` is empty and not loading. @default 'No data available' */
  emptyText?: ReactNode;
}

const fillBarColorClasses: Record<BarListColor, string> = {
  primary: 'bg-primary/15 dark:bg-primary/20',
  info: 'bg-info/15 dark:bg-info/20',
  success: 'bg-success/15 dark:bg-success/20',
  warning: 'bg-warning/18 dark:bg-warning/20',
  danger: 'bg-danger/15 dark:bg-danger/20',
  neutral: 'bg-secondary/80 dark:bg-muted',
};

const underlineBarColorClasses: Record<BarListColor, string> = {
  primary: 'bg-primary',
  info: 'bg-info',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  neutral: 'bg-muted-foreground/60',
};

const defaultValueFormatter = (value: number) => value.toLocaleString();

/**
 * Prop-driven (`data`) ranked horizontal breakdown list with proportional bars,
 * `tabular-nums` values, interactive cross-filtering, and loading/empty states.
 *
 * @example
 * ```tsx
 * <BarList
 *   data={[
 *     { name: '/pricing', value: 4820 },
 *     { name: '/docs', value: 3190 },
 *   ]}
 *   onSelect={(item) => setFilter(item.name)}
 * />
 * ```
 */
export const BarList = forwardRef<HTMLDivElement, BarListProps>(
  function BarList(
    {
      data,
      valueFormatter = defaultValueFormatter,
      secondaryValueFormatter,
      activeKey,
      onSelect,
      variant = 'fill',
      color = 'primary',
      sortOrder = 'none',
      loading = false,
      loadingRows = 5,
      emptyText = 'No data available',
      className,
      ...props
    },
    ref
  ) {
    const sortedData = useMemo(() => {
      if (sortOrder === 'none') return data;
      return [...data].sort((a, b) =>
        sortOrder === 'descending' ? b.value - a.value : a.value - b.value
      );
    }, [data, sortOrder]);

    const maxValue = useMemo(() => {
      if (sortedData.length === 0) return 0;
      return Math.max(...sortedData.map((item) => Math.max(0, item.value)));
    }, [sortedData]);

    if (loading) {
      return (
        <div
          ref={ref}
          data-slot="bar-list"
          data-loading="true"
          aria-busy="true"
          className={cn('flex flex-col gap-2 w-full', className)}
          {...props}
        >
          {Array.from({ length: loadingRows }).map((_, index) => (
            <div
              key={index}
              className="h-9 w-full rounded-md bg-secondary/60 dark:bg-muted/50 animate-pulse flex items-center justify-between px-3"
            >
              <div
                className="h-3 rounded bg-secondary dark:bg-muted"
                style={{ width: `${Math.max(25, 70 - index * 10)}%` }}
              />
              <div className="h-3 w-10 rounded bg-secondary dark:bg-muted" />
            </div>
          ))}
        </div>
      );
    }

    if (sortedData.length === 0) {
      return (
        <div
          ref={ref}
          data-slot="bar-list"
          data-empty="true"
          className={cn(
            'py-8 px-4 text-center text-sm text-muted-foreground w-full',
            className
          )}
          {...props}
        >
          {emptyText}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        data-slot="bar-list"
        data-variant={variant}
        className={cn('flex flex-col gap-1.5 w-full font-sans', className)}
        {...props}
      >
        {sortedData.map((item, index) => {
          const itemKey = item.id ?? item.name;
          const isActive = activeKey !== undefined && activeKey === itemKey;
          const percent = maxValue > 0 ? Math.min(100, Math.max(0, (item.value / maxValue) * 100)) : 0;
          const formattedSecondary =
            item.secondaryValue !== undefined
              ? secondaryValueFormatter
                ? secondaryValueFormatter(item.secondaryValue)
                : String(item.secondaryValue)
              : null;

          const rowClasses = cn(
            'group relative w-full text-left rounded-md transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            variant === 'fill' ? 'min-h-9 px-3 py-1.5 overflow-hidden' : 'px-2 py-2',
            (onSelect || item.href) && 'cursor-pointer hover:bg-secondary/50 dark:hover:bg-muted/40',
            isActive && 'ring-1 ring-primary bg-primary/5'
          );

          const innerContent = (
            <>
              {variant === 'fill' && (
                <div
                  data-slot="bar-list-bar"
                  aria-hidden="true"
                  style={{ width: `${percent}%` }}
                  className={cn(
                    'absolute inset-y-0 left-0 rounded-md transition-all duration-300 pointer-events-none',
                    fillBarColorClasses[color]
                  )}
                />
              )}

              <div className="relative z-10 flex items-center justify-between gap-3 w-full">
                <div
                  data-slot="bar-list-label"
                  className="flex items-center gap-2 min-w-0 flex-1"
                >
                  {item.icon && (
                    <span className="shrink-0 flex items-center justify-center text-muted-foreground">
                      {item.icon}
                    </span>
                  )}
                  <span className="text-sm font-medium text-foreground truncate">
                    {item.name}
                  </span>
                </div>

                <div
                  data-slot="bar-list-value"
                  className="flex items-center gap-2 shrink-0 tabular-nums"
                >
                  {formattedSecondary && (
                    <span className="text-xs text-muted-foreground">
                      {formattedSecondary}
                    </span>
                  )}
                  <span className="text-sm font-semibold text-foreground">
                    {valueFormatter(item.value)}
                  </span>
                </div>
              </div>

              {variant === 'underline' && (
                <div
                  aria-hidden="true"
                  className="relative mt-1.5 h-1.5 w-full rounded-full bg-secondary/80 dark:bg-muted/70 overflow-hidden"
                >
                  <div
                    data-slot="bar-list-bar"
                    style={{ width: `${percent}%` }}
                    className={cn(
                      'h-full rounded-full transition-all duration-300',
                      underlineBarColorClasses[color]
                    )}
                  />
                </div>
              )}
            </>
          );

          if (onSelect) {
            return (
              <button
                key={`${itemKey}-${index}`}
                type="button"
                data-slot="bar-list-item"
                data-active={isActive ? 'true' : undefined}
                aria-pressed={isActive}
                onClick={() => onSelect(item)}
                className={rowClasses}
              >
                {innerContent}
              </button>
            );
          }

          if (item.href) {
            return (
              <a
                key={`${itemKey}-${index}`}
                href={item.href}
                data-slot="bar-list-item"
                data-active={isActive ? 'true' : undefined}
                className={cn('block no-underline', rowClasses)}
              >
                {innerContent}
              </a>
            );
          }

          return (
            <div
              key={`${itemKey}-${index}`}
              data-slot="bar-list-item"
              data-active={isActive ? 'true' : undefined}
              className={rowClasses}
            >
              {innerContent}
            </div>
          );
        })}
      </div>
    );
  }
);
BarList.displayName = 'BarList';
