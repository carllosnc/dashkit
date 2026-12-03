import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createPortal } from 'react-dom';
import { useToast, type ToastData, type ToastType, removeToast, pauseToastTimer, resumeToastTimer, type ToastPosition, setToastDefaultPosition } from './useToast';
import { cn } from '../utils/cn';
import { getPortalThemeAttrs } from '../utils/portalTheme';

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function CheckCircleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

function AlertCircleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function AlertTriangleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function InfoIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}

export type { ToastOptions, ToastType, ToastData, ToastPosition } from './useToast';

const POSITIONS: ToastPosition[] = [
  'top-left', 'top-right', 'top-center',
  'bottom-left', 'bottom-right', 'bottom-center'
];

const viewportPositionClasses: Record<ToastPosition, string> = {
  'top-left': 'top-8 left-8 items-start',
  'top-right': 'top-8 right-8 items-end',
  'top-center': 'top-8 left-1/2 -translate-x-1/2 items-center',
  'bottom-left': 'bottom-8 left-8 items-start',
  'bottom-right': 'bottom-8 right-8 items-end',
  'bottom-center': 'bottom-8 left-1/2 -translate-x-1/2 items-center',
};

export interface ToastProviderProps {
  children: React.ReactNode;
  /** @default 'bottom-right' */
  position?: ToastPosition;
  /** @default false */
  invert?: boolean;
}

/**
 * Compound notification provider (`ToastProvider`) paired with the `useToast()` hook.
 *
 * @example
 * ```tsx
 * <ToastProvider position="bottom-right">
 *   <App />
 * </ToastProvider>
 * ```
 */
export function ToastProvider({
  children,
  position = 'bottom-right',
  invert = false
}: ToastProviderProps) {
  const { toasts } = useToast();
  const isMounted = React.useSyncExternalStore(
    React.useCallback(() => () => {}, []),
    () => true,
    () => false
  );

  React.useEffect(() => {
    setToastDefaultPosition(position);
  }, [position]);

  return (
    <>
      {children}
      {isMounted && typeof document !== 'undefined' && createPortal(
        <>
          {POSITIONS.map((pos) => {
            const posToasts = toasts.filter(t => t.position === pos);
            if (posToasts.length === 0) return null;

            return (
              <div
                key={pos}
                {...getPortalThemeAttrs()}
                aria-live="polite"
                data-slot="toast-viewport"
                data-testid="toast-viewport"
                data-position={pos}
                className={cn(
                  'fixed z-[1200] flex flex-col pointer-events-none w-[380px] max-w-[calc(100vw-4rem)] gap-3',
                  viewportPositionClasses[pos]
                )}
              >
                <AnimatePresence mode="popLayout">
                  {posToasts.map((t, index) => (
                    <ToastItem
                      key={t.id}
                      toast={t}
                      index={index}
                      total={posToasts.length}
                      position={pos}
                      invert={t.invert ?? invert}
                    />
                  ))}
                </AnimatePresence>
              </div>
            );
          })}
        </>,
        document.body
      )}
    </>
  );
}

const TYPE_ICONS: Record<ToastType, React.ReactNode> = {
  success: <CheckCircleIcon className="text-ds-success-600 dark:text-ds-success-400" />,
  error: <AlertCircleIcon className="text-ds-danger-600 dark:text-ds-danger-400" />,
  warning: <AlertTriangleIcon className="text-ds-warning-500 dark:text-ds-warning-400" />,
  info: <InfoIcon className="text-ds-info-600 dark:text-ds-info-400" />,
  default: null
};

interface ToastItemProps {
  toast: ToastData;
  index: number;
  total: number;
  position: ToastPosition;
  invert?: boolean;
}

function ToastItem({
  toast,
  index,
  total,
  position,
  invert
}: ToastItemProps) {
  const isTop = position.startsWith('top');
  const isUrgent = toast.type === 'error' || toast.type === 'warning';

  const offset = index * 12;
  const scale = 1 - index * 0.05;
  const isHidden = index >= 3;
  const opacity = isHidden ? 0 : 1;
  const iconNode = toast.icon || TYPE_ICONS[toast.type];

  return (
    <motion.div
      layout
      data-slot="toast"
      role={isUrgent ? 'alert' : 'status'}
      aria-atomic="true"
      aria-hidden={isHidden || undefined}
      initial={{ opacity: 0, y: isTop ? -20 : 20, scale: 0.95 }}
      animate={{
        opacity: opacity > 0 ? opacity : 0,
        y: isTop ? offset : -offset,
        scale,
        zIndex: total - index,
      }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', damping: 20, stiffness: 300 }}
      onMouseEnter={() => pauseToastTimer(toast.id)}
      onMouseLeave={() => resumeToastTimer(toast.id)}
      onFocus={() => pauseToastTimer(toast.id)}
      onBlur={() => resumeToastTimer(toast.id)}
      className={cn(
        'group absolute w-full border ds-border-width ds-rounded ds-card-shadow shadow-2xl p-4 flex items-center gap-4 transition-shadow',
        isHidden ? 'pointer-events-none' : 'pointer-events-auto',
        invert
          ? 'bg-ds-950 text-ds-50 border-ds-800 dark:bg-ds-0 dark:text-ds-950 dark:border-ds-200'
          : 'bg-card text-card-foreground border-border',
        isTop ? 'top-0 origin-top' : 'bottom-0 origin-bottom'
      )}
    >
      {iconNode && (
        <div data-slot="toast-icon" className="shrink-0 text-xl">
          {iconNode}
        </div>
      )}

      <div className="flex flex-col gap-1 flex-1 overflow-hidden">
        {toast.title && (
          <h4 data-slot="toast-title" className={cn('text-sm font-bold leading-tight', invert ? 'text-ds-50 dark:text-ds-950' : 'text-foreground')}>
            {toast.title}
          </h4>
        )}
        {toast.description && (
          <p data-slot="toast-description" className={cn('text-xs leading-relaxed', invert ? 'text-ds-300 dark:text-ds-600' : 'text-muted-foreground')}>
            {toast.description}
          </p>
        )}
      </div>

      <button
        type="button"
        data-slot="toast-close"
        aria-label="Dismiss notification"
        tabIndex={isHidden ? -1 : undefined}
        onClick={() => removeToast(toast.id)}
        className={cn(
          'shrink-0 h-fit p-1.5 rounded-md transition-all opacity-70 hover:opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 focus-visible:opacity-100 focus:opacity-100',
          invert
            ? 'text-ds-400 hover:text-ds-50 hover:bg-ds-800 dark:text-ds-500 dark:hover:text-ds-950 dark:hover:bg-ds-200'
            : 'text-ds-600 dark:text-ds-400 hover:text-foreground hover:bg-muted'
        )}
      >
        <CloseIcon />
      </button>
    </motion.div>
  );
}
