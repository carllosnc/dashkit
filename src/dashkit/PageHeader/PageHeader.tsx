import * as React from 'react';
import { cn } from '../utils/cn';

export interface PageHeaderProps
  extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  /** Primary page heading rendered as an `<h1>`. */
  title?: React.ReactNode;
  /** Optional subtitle or metadata displayed below the title. */
  description?: React.ReactNode;
  /** Optional breadcrumb trail rendered above the title row. */
  breadcrumb?: React.ReactNode;
  /** Optional right-aligned slot for primary actions, status badges, or global filters. */
  actions?: React.ReactNode;
  /** Adds a subtle bottom divider separating the header from page content. @default false */
  divider?: boolean;
}

export const PageHeaderTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(function PageHeaderTitle({ className, ...props }, ref) {
  return (
    <h1
      ref={ref}
      data-slot="title"
      className={cn(
        'text-2xl font-bold tracking-tight text-foreground leading-tight',
        className
      )}
      {...props}
    />
  );
});
PageHeaderTitle.displayName = 'PageHeaderTitle';

export const PageHeaderDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(function PageHeaderDescription({ className, ...props }, ref) {
  return (
    <p
      ref={ref}
      data-slot="description"
      className={cn('text-sm text-muted-foreground leading-relaxed', className)}
      {...props}
    />
  );
});
PageHeaderDescription.displayName = 'PageHeaderDescription';

export const PageHeaderActions = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(function PageHeaderActions({ className, ...props }, ref) {
  return (
    <div
      ref={ref}
      data-slot="actions"
      className={cn('flex flex-wrap items-center gap-2 shrink-0', className)}
      {...props}
    />
  );
});
PageHeaderActions.displayName = 'PageHeaderActions';

/**
 * Dashboard page header layout primitive (`title`, `description`, `breadcrumb`, `actions`, `divider`).
 * Supports both prop-driven and compound (`PageHeaderTitle`, `PageHeaderDescription`, `PageHeaderActions`) usage.
 *
 * @example
 * ```tsx
 * <PageHeader
 *   title="Analytics"
 *   description="Monitor traffic, conversions, and edge latency."
 *   actions={<Button>Export CSV</Button>}
 *   divider
 * />
 * ```
 */
export const PageHeader = React.forwardRef<HTMLElement, PageHeaderProps>(
  function PageHeader(
    {
      title,
      description,
      breadcrumb,
      actions,
      divider = false,
      className,
      children,
      ...props
    },
    ref
  ) {
    const hasHeadingContent = Boolean(title || description);

    return (
      <header
        ref={ref}
        data-slot="page-header"
        data-divider={divider ? 'true' : undefined}
        className={cn(
          'flex flex-col gap-3 w-full',
          divider && 'pb-5 border-b border-border',
          className
        )}
        {...props}
      >
        {breadcrumb && (
          <div data-slot="breadcrumb" className="min-w-0">
            {breadcrumb}
          </div>
        )}

        {(hasHeadingContent || actions) && (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {hasHeadingContent && (
              <div className="min-w-0 flex flex-col gap-1">
                {title && <PageHeaderTitle>{title}</PageHeaderTitle>}
                {description && <PageHeaderDescription>{description}</PageHeaderDescription>}
              </div>
            )}
            {actions && <PageHeaderActions>{actions}</PageHeaderActions>}
          </div>
        )}

        {children}
      </header>
    );
  }
);
PageHeader.displayName = 'PageHeader';
