import * as React from 'react';
import { cva } from 'class-variance-authority';
import {
  FiInfo,
  FiCheckCircle,
  FiAlertTriangle,
  FiAlertCircle,
  FiX,
} from 'react-icons/fi';
import { cn } from '../utils/cn';
import type { StrictVariantProps } from '../utils/types';

const alertVariants = cva(
  'relative flex items-start gap-3 p-4 ds-rounded-md border text-sm transition-colors duration-200',
  {
    variants: {
      color: {
        neutral: '',
        info: '',
        success: '',
        warning: '',
        danger: '',
      },
      variant: {
        soft: '',
        outlined: 'bg-card',
      },
    },
    compoundVariants: [
      {
        color: 'neutral',
        variant: 'soft',
        className: 'bg-muted/60 border-border text-foreground',
      },
      {
        color: 'neutral',
        variant: 'outlined',
        className: 'border-border text-foreground',
      },
      {
        color: 'info',
        variant: 'soft',
        className: 'bg-ds-info-50/75 border-ds-info-200 dark:bg-ds-info-500/[0.06] dark:border-ds-info-400/15 text-foreground',
      },
      {
        color: 'info',
        variant: 'outlined',
        className: 'border-ds-info-300 dark:border-ds-info-400/25 text-foreground',
      },
      {
        color: 'success',
        variant: 'soft',
        className: 'bg-ds-success-50/75 border-ds-success-200 dark:bg-ds-success-500/[0.06] dark:border-ds-success-400/15 text-foreground',
      },
      {
        color: 'success',
        variant: 'outlined',
        className: 'border-ds-success-300 dark:border-ds-success-400/25 text-foreground',
      },
      {
        color: 'warning',
        variant: 'soft',
        className: 'bg-ds-warning-50/80 border-ds-warning-200 dark:bg-ds-warning-500/[0.06] dark:border-ds-warning-400/15 text-foreground',
      },
      {
        color: 'warning',
        variant: 'outlined',
        className: 'border-ds-warning-300 dark:border-ds-warning-400/25 text-foreground',
      },
      {
        color: 'danger',
        variant: 'soft',
        className: 'bg-ds-danger-50/75 border-ds-danger-200 dark:bg-ds-danger-500/[0.06] dark:border-ds-danger-400/15 text-foreground',
      },
      {
        color: 'danger',
        variant: 'outlined',
        className: 'border-ds-danger-300 dark:border-ds-danger-400/25 text-foreground',
      },
    ],
    defaultVariants: {
      color: 'info',
      variant: 'soft',
    },
  }
);

const alertIconColorClasses: Record<AlertColor, string> = {
  neutral: 'text-muted-foreground',
  info: 'text-ds-info-600 dark:text-ds-info-400',
  success: 'text-ds-success-600 dark:text-ds-success-400',
  warning: 'text-ds-warning-600 dark:text-ds-warning-300',
  danger: 'text-ds-danger-600 dark:text-ds-danger-300',
};

const defaultIcons: Record<AlertColor, React.ReactNode> = {
  neutral: <FiInfo className="size-4" aria-hidden="true" />,
  info: <FiInfo className="size-4" aria-hidden="true" />,
  success: <FiCheckCircle className="size-4" aria-hidden="true" />,
  warning: <FiAlertTriangle className="size-4" aria-hidden="true" />,
  danger: <FiAlertCircle className="size-4" aria-hidden="true" />,
};

export type AlertColor = 'neutral' | 'info' | 'success' | 'warning' | 'danger';
export type AlertVariant = 'soft' | 'outlined';

export interface AlertProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'color'>,
    StrictVariantProps<typeof alertVariants> {
  /** Optional heading rendered above the description/children. */
  title?: React.ReactNode;
  /** Optional supporting copy. */
  description?: React.ReactNode;
  /** Custom icon node, or `false` to hide the default semantic icon. */
  icon?: React.ReactNode | false;
  /** Optional trailing action slot (e.g. a compact `Button`). */
  action?: React.ReactNode;
  /** When `true`, renders a dismiss button that hides the alert. @default false */
  dismissible?: boolean;
  /** Callback invoked when the alert is dismissed. */
  onDismiss?: () => void;
  /** Accessible label for the dismiss button. @default 'Dismiss alert' */
  dismissLabel?: string;
}

export const AlertTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(function AlertTitle({ className, ...props }, ref) {
  return (
    <p
      ref={ref}
      data-slot="alert-title"
      className={cn('font-semibold leading-snug tracking-tight text-foreground', className)}
      {...props}
    />
  );
});
AlertTitle.displayName = 'AlertTitle';

export const AlertDescription = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(function AlertDescription({ className, ...props }, ref) {
  return (
    <div
      ref={ref}
      data-slot="alert-description"
      className={cn('text-xs leading-relaxed text-muted-foreground', className)}
      {...props}
    />
  );
});
AlertDescription.displayName = 'AlertDescription';

/**
 * Inline contextual feedback banner (`color="neutral" | "info" | "success" | "warning" | "danger"`, `variant="soft" | "outlined"`).
 * Supports both prop-driven (`title`, `description`, `action`, `dismissible`) and compound (`AlertTitle`, `AlertDescription`) usage.
 *
 * @example
 * ```tsx
 * <Alert color="warning" title="Sandbox mode" description="API requests will not be billed." />
 * ```
 */
export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  function Alert(
    {
      color = 'info',
      variant = 'soft',
      title,
      description,
      icon,
      action,
      dismissible = false,
      onDismiss,
      dismissLabel = 'Dismiss alert',
      role,
      className,
      children,
      ...props
    },
    ref
  ) {
    const [dismissed, setDismissed] = React.useState(false);

    if (dismissed) return null;

    const resolvedColor: AlertColor = color ?? 'info';
    const resolvedRole =
      role ?? (resolvedColor === 'danger' || resolvedColor === 'warning' ? 'alert' : 'status');
    const resolvedIcon = icon === false ? null : (icon ?? defaultIcons[resolvedColor]);

    const handleDismiss = () => {
      setDismissed(true);
      onDismiss?.();
    };

    return (
      <div
        ref={ref}
        role={resolvedRole}
        data-slot="alert"
        data-color={resolvedColor}
        data-variant={variant}
        className={cn(alertVariants({ color: resolvedColor, variant }), className)}
        {...props}
      >
        {resolvedIcon && (
          <span
            data-slot="alert-icon"
            className={cn('shrink-0 mt-0.5 flex items-center justify-center', alertIconColorClasses[resolvedColor])}
          >
            {resolvedIcon}
          </span>
        )}

        <div data-slot="alert-content" className="flex-1 min-w-0 flex flex-col gap-1">
          {title && <AlertTitle>{title}</AlertTitle>}
          {description && <AlertDescription>{description}</AlertDescription>}
          {children}
        </div>

        {action && (
          <div data-slot="alert-action" className="shrink-0 self-center">
            {action}
          </div>
        )}

        {dismissible && (
          <button
            type="button"
            data-slot="alert-dismiss"
            aria-label={dismissLabel}
            onClick={handleDismiss}
            className="shrink-0 -m-1 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <FiX className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
    );
  }
);
Alert.displayName = 'Alert';
