import { createContext, forwardRef, useContext, type ReactNode, type ButtonHTMLAttributes, type HTMLAttributes } from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../utils/cn';

export type ButtonGroupVariant = 'segmented' | 'outline';

const ButtonGroupContext = createContext<ButtonGroupVariant>('segmented');

const buttonGroupVariants = cva(
  'inline-flex isolate',
  {
    variants: {
      variant: {
        segmented: 'p-1 gap-0.5 bg-secondary/80 dark:bg-ds-900/90 border border-border/80 ds-border-width rounded-[10px]',
        outline: 'ds-rounded overflow-hidden',
      },
      vertical: {
        true: 'flex-col',
        false: 'flex-row',
      },
    },
    compoundVariants: [
      {
        variant: 'outline',
        vertical: true,
        className: '-space-y-px [&>*:first-child]:!rounded-b-none [&>*:last-child]:!rounded-t-none [&>*:not(:first-child):not(:last-child)]:!rounded-none',
      },
      {
        variant: 'outline',
        vertical: false,
        className: '-space-x-px [&>*:first-child]:!rounded-r-none [&>*:last-child]:!rounded-l-none [&>*:not(:first-child):not(:last-child)]:!rounded-none',
      },
    ],
    defaultVariants: {
      variant: 'segmented',
      vertical: false,
    },
  }
);

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
  /** @default 'segmented' */
  variant?: ButtonGroupVariant;
  /** @default false */
  vertical?: boolean;
}

/**
 * Compound segmented button container (`children` with `ButtonGroupItem`).
 *
 * @example
 * ```tsx
 * <ButtonGroup>
 *   <ButtonGroupItem selected>Day</ButtonGroupItem>
 *   <ButtonGroupItem>Week</ButtonGroupItem>
 * </ButtonGroup>
 * ```
 */
export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(
  function ButtonGroup(
    { children, className, variant = 'segmented', vertical = false, role = 'group', ...props },
    ref
  ) {
    return (
      <ButtonGroupContext.Provider value={variant}>
        <div
          ref={ref}
          data-slot="button-group"
          data-variant={variant}
          role={role}
          className={cn(buttonGroupVariants({ variant, vertical }), className)}
          {...props}
        >
          {children}
        </div>
      </ButtonGroupContext.Provider>
    );
  }
);

export interface ButtonGroupItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** @default false */
  selected?: boolean;
}

export const ButtonGroupItem = forwardRef<HTMLButtonElement, ButtonGroupItemProps>(
  function ButtonGroupItem(
    {
      children,
      className,
      selected = false,
      type = 'button',
      ...props
    },
    ref
  ) {
    const variant = useContext(ButtonGroupContext);

    return (
      <button
        ref={ref}
        data-slot="button-group-item"
        type={type}
        aria-pressed={selected}
        className={cn(
          'relative inline-flex items-center justify-center font-medium text-sm transition-[color,background-color,box-shadow] duration-150 cursor-pointer',
          'focus:outline-none focus:z-10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          variant === 'segmented'
            ? [
                'h-8 px-3.5 rounded-[6px]',
                selected
                  ? 'bg-card dark:bg-ds-800 text-foreground ring-1 ring-inset ring-black/5 dark:ring-white/10 shadow-xs z-10'
                  : 'bg-transparent text-muted-foreground hover:text-foreground hover:bg-foreground/[0.05]',
              ]
            : [
                'ds-rounded h-9 px-4 border border-border ds-border-width',
                selected
                  ? 'bg-secondary text-foreground font-semibold z-10 shadow-xs dark:bg-ds-700/90 dark:text-foreground'
                  : 'bg-card text-muted-foreground hover:text-foreground hover:bg-secondary/70 dark:hover:bg-muted/60',
              ],
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

ButtonGroup.displayName = 'ButtonGroup';
ButtonGroupItem.displayName = 'ButtonGroupItem';
