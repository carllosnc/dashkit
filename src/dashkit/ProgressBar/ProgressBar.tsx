import * as React from 'react';
import { useId } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../utils/cn';
import { useProgressBar } from './useProgressBar';

export type ProgressBarColor = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'base';
export type ProgressBarSize = 'xs' | 'sm' | 'md' | 'lg';

const progressTrackVariants = cva(
  'bg-ds-200 dark:bg-ds-800 rounded-full ds-pill overflow-hidden',
  {
    variants: {
      position: {
        top: 'w-full',
        side: 'flex-1',
      },
      size: {
        xs: 'h-1',
        sm: 'h-1.5',
        md: 'h-2.5',
        lg: 'h-4',
      },
    },
    defaultVariants: {
      position: 'top',
      size: 'sm',
    },
  }
);

const progressFillVariants = cva('h-full rounded-full ds-pill', {
  variants: {
    color: {
      primary: 'bg-primary',
      success: 'bg-ds-success-600 dark:bg-ds-success-500',
      warning: 'bg-ds-warning-500 dark:bg-ds-warning-500',
      danger: 'bg-ds-danger-600 dark:bg-ds-danger-500',
      info: 'bg-ds-info-600 dark:bg-ds-info-500',
      neutral: 'bg-ds-500 dark:bg-ds-400',
      base: 'bg-foreground',
    },
  },
  defaultVariants: {
    color: 'primary',
  },
});

export interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  /** @default 100 */
  max?: number;
  /** @default false */
  showLabel?: boolean;
  /** @default 'top' */
  labelPosition?: 'top' | 'side';
  /** @default 'primary' */
  color?: ProgressBarColor;
  /** @default 'sm' */
  size?: ProgressBarSize;
  /** @default true */
  animate?: boolean;
  label?: React.ReactNode;
}

/**
 * Prop-driven (`value`) linear progress bar with semantic color variants.
 *
 * @example
 * ```tsx
 * <ProgressBar value={68} color="primary" showLabel />
 * ```
 */
export const ProgressBar = React.forwardRef<HTMLDivElement, ProgressBarProps>(
  ({
    value,
    max = 100,
    showLabel = false,
    labelPosition = 'top',
    color = 'primary',
    size = 'sm',
    animate = true,
    label,
    className,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    ...props
  }, ref) => {
    const { percentage } = useProgressBar({ value, max });
    const labelId = useId();

    const BarContainer = (
      <div
        role="progressbar"
        aria-valuenow={Math.round(percentage)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy ?? (label ? labelId : undefined)}
        data-testid="progress-bar-track"
        className={cn(progressTrackVariants({ position: labelPosition, size }))}
      >
        <div
          className={cn(
            progressFillVariants({ color }),
            animate && 'transition-[width] duration-500 ease-out'
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    );

    if (labelPosition === 'side') {
      return (
        <div
          ref={ref}
          data-slot="progress-bar"
          className={cn('w-full flex items-center gap-3', className)}
          {...props}
        >
          {BarContainer}
          {(showLabel || label) && (
            <div className="flex items-center gap-2 shrink-0 min-w-0">
              {label && <span id={labelId} className="text-xs font-medium text-muted-foreground truncate">{label}</span>}
              {showLabel && (
                <span className="text-xs font-bold text-foreground tracking-tight tabular-nums min-w-[3.5ch] text-right whitespace-nowrap">
                  {Math.round(percentage)}%
                </span>
              )}
            </div>
          )}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        data-slot="progress-bar"
        className={cn('w-full flex flex-col gap-2', className)}
        {...props}
      >
        {(showLabel || label) && (
          <div className="flex items-center justify-between gap-4 min-w-0">
            {label && <span id={labelId} className="text-xs font-medium text-muted-foreground truncate">{label}</span>}
            {showLabel && (
              <span className="text-xs font-bold text-foreground ml-auto tracking-tight tabular-nums whitespace-nowrap">
                {Math.round(percentage)}%
              </span>
            )}
          </div>
        )}
        {BarContainer}
      </div>
    );
  }
);

ProgressBar.displayName = 'ProgressBar';
