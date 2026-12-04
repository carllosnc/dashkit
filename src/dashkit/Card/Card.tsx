import * as React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { cva } from 'class-variance-authority';
import { cn } from '../utils/cn';
import type { StrictVariantProps } from '../utils/types';

const cardVariants = cva(
  'relative bg-card text-card-foreground p-5 ds-rounded-xl gap-5 flex flex-col font-sans',
  {
    variants: {
      bordered: {
        true: 'border border-border ds-border-width',
        false: 'border-border ds-card-border',
      },
      shadowed: {
        true: 'shadow-sm',
        false: 'ds-card-shadow',
      },
    },
    defaultVariants: {
      bordered: false,
      shadowed: false,
    },
  }
);

export type CardProps = Omit<HTMLMotionProps<'div'>, 'title'> &
  StrictVariantProps<typeof cardVariants> & {
    /** @default false */
    animate?: boolean;
  };

/**
 * Compound surface container (`children` with `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`).
 *
 * @example
 * ```tsx
 * <Card>
 *   <CardHeader>
 *     <CardTitle>Summary</CardTitle>
 *   </CardHeader>
 *   <CardContent>Body</CardContent>
 * </Card>
 * ```
 */
export const Card = React.forwardRef<HTMLDivElement, CardProps>(function Card(
  {
    children,
    animate = false,
    bordered = false,
    shadowed = false,
    className,
    ...props
  },
  ref
) {
  return (
    <motion.div
      data-slot="card"
      {...props}
      ref={ref}
      initial={animate ? { opacity: 0, y: 10 } : undefined}
      animate={animate ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={cn(cardVariants({ bordered, shadowed }), className)}
    >
      {children as React.ReactNode}
    </motion.div>
  );
});

Card.displayName = 'Card';
