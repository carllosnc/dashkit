import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../utils/cn';
import type { StrictVariantProps } from '../utils/types';

const emptyStateVariants = cva(
  'flex flex-col items-center justify-center text-center w-full transition-colors duration-200',
  {
    variants: {
      variant: {
        default: 'py-12 px-6 bg-card border border-border ds-rounded-lg gap-4',
        dashed: 'py-12 px-6 bg-card/60 dark:bg-muted/20 border border-dashed border-muted-foreground/25 dark:border-border ds-rounded-lg gap-4',
        compact: 'py-8 px-4 gap-3',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export type EmptyStateVariant = 'default' | 'dashed' | 'compact';

export interface EmptyStateProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>,
    StrictVariantProps<typeof emptyStateVariants> {
  /** Optional leading icon rendered inside a subtle container. */
  icon?: React.ReactNode;
  /** Primary empty-state heading. */
  title: React.ReactNode;
  /** Supporting explanation telling the user what to do next. */
  description?: React.ReactNode;
  /** Primary/secondary CTA slot (e.g. a `Button` or group of actions). */
  action?: React.ReactNode;
}

/**
 * Reusable zero-data and onboarding placeholder (`variant="default" | "dashed" | "compact"`).
 *
 * @example
 * ```tsx
 * <EmptyState
 *   variant="dashed"
 *   icon={<FiInbox className="size-5" />}
 *   title="No projects yet"
 *   description="Create your first project to start tracking events."
 *   action={<Button>Create project</Button>}
 * />
 * ```
 */
export const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  function EmptyState(
    {
      variant = 'default',
      icon,
      title,
      description,
      action,
      children,
      className,
      ...props
    },
    ref
  ) {
    const isCompact = variant === 'compact';

    return (
      <div
        ref={ref}
        data-slot="empty-state"
        data-variant={variant}
        className={cn(emptyStateVariants({ variant }), className)}
        {...props}
      >
        {icon && (
          <div
            data-slot="empty-state-icon"
            className={cn(
              'flex items-center justify-center rounded-full bg-secondary/80 dark:bg-muted text-muted-foreground shrink-0',
              isCompact ? 'size-10' : 'size-12'
            )}
          >
            {icon}
          </div>
        )}

        <div className="flex flex-col items-center gap-1 max-w-sm">
          <h3
            data-slot="empty-state-title"
            className={cn(
              'font-semibold tracking-tight text-foreground',
              isCompact ? 'text-sm' : 'text-base'
            )}
          >
            {title}
          </h3>
          {description && (
            <p
              data-slot="empty-state-description"
              className={cn(
                'text-muted-foreground leading-relaxed text-balance',
                isCompact ? 'text-xs' : 'text-sm'
              )}
            >
              {description}
            </p>
          )}
        </div>

        {(action || children) && (
          <div
            data-slot="empty-state-actions"
            className="flex flex-wrap items-center justify-center gap-2 pt-1"
          >
            {action}
            {children}
          </div>
        )}
      </div>
    );
  }
);
EmptyState.displayName = 'EmptyState';
