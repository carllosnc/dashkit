import * as React from 'react';
import { cn } from '../utils/cn';

export type SpinnerTokenColor = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
export type SpinnerColor = SpinnerTokenColor | 'currentColor' | `#${string}` | `var(--${string})`;

export interface SpinnerProps extends Omit<React.SVGAttributes<SVGSVGElement>, 'color'> {
  /** @default 24 */
  size?: number | string;
  /** @default 'currentColor' */
  color?: SpinnerColor;
  /** @default 2.5 */
  thickness?: number;
  className?: string;
}

const COLOR_MAP: Record<SpinnerTokenColor, string> = {
  primary: 'var(--color-primary)',
  success: 'var(--color-success)',
  warning: 'var(--color-warning)',
  danger: 'var(--color-danger)',
  info: 'var(--color-info)',
  neutral: 'var(--color-muted-foreground)',
};

const SVG_CLASSES = 'drop-shadow-sm animate-spin [animation-duration:1.5s]';
const TRACK_CIRCLE_OPACITY = 0.15;

/**
 * Animated SVG loading indicator (`size`, `color`, `thickness`).
 *
 * @example
 * ```tsx
 * <Spinner size={24} color="primary" />
 * ```
 */
export const Spinner = React.forwardRef<SVGSVGElement, SpinnerProps>(function Spinner(
  {
    size = 24,
    color = 'currentColor',
    thickness = 2.5,
    className,
    'aria-hidden': ariaHidden,
    role,
    'aria-label': ariaLabel,
    ...props
  },
  ref
) {
  const spinnerSize = typeof size === 'number' ? `${size}px` : size;
  const strokeColor = color in COLOR_MAP ? COLOR_MAP[color as SpinnerTokenColor] : color;
  const isDecorative = ariaHidden === true || ariaHidden === 'true';

  return (
    <svg
      ref={ref}
      role={isDecorative ? undefined : (role ?? 'status')}
      aria-label={isDecorative ? undefined : (ariaLabel ?? 'Loading')}
      aria-hidden={ariaHidden}
      data-slot="spinner"
      xmlns="http://www.w3.org/2000/svg"
      width={spinnerSize}
      height={spinnerSize}
      viewBox="0 0 24 24"
      fill="none"
      stroke={strokeColor}
      strokeWidth={thickness}
      strokeLinecap="round"
      className={cn(SVG_CLASSES, className)}
      {...props}
    >
      <circle cx="12" cy="12" r="10" strokeOpacity={TRACK_CIRCLE_OPACITY} />
      <circle
        cx="12"
        cy="12"
        r="10"
        strokeOpacity="1"
        className="animate-spinner"
      />
    </svg>
  );
});

Spinner.displayName = 'Spinner';
