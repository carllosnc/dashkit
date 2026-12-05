import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../utils/cn';
import type { StrictVariantProps } from '../utils/types';

const surfaceVariants = cva(
  'ds-rounded-md text-foreground transition-colors duration-200',
  {
    variants: {
      variant: {
        default: 'bg-secondary/80 dark:bg-muted/85',
        info: 'bg-info/10 dark:bg-info/15',
        success: 'bg-success/10 dark:bg-success/15',
        warning: 'bg-warning/12 dark:bg-warning/15',
        danger: 'bg-danger/10 dark:bg-danger/15',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export type SurfaceVariant = 'default' | 'info' | 'success' | 'warning' | 'danger';

export interface SurfaceProps
  extends React.HTMLAttributes<HTMLDivElement>,
    StrictVariantProps<typeof surfaceVariants> {
  children?: React.ReactNode;
}

/**
 * Compound semantic callout/container (`children`) with `variant="default" | "info" | "success" | "warning" | "danger"`.
 *
 * @example
 * ```tsx
 * <Surface variant="info" className="p-4">Changes apply immediately.</Surface>
 * ```
 */
export const Surface = React.forwardRef<HTMLDivElement, SurfaceProps>(
  function Surface({ variant, className, children, ...props }, ref) {
    return (
      <div
        ref={ref}
        data-slot="surface"
        className={cn(surfaceVariants({ variant }), className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Surface.displayName = 'Surface';
