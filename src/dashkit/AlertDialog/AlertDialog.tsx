import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, type HTMLMotionProps } from 'framer-motion';
import { FiAlertTriangle, FiAlertCircle, FiInfo } from 'react-icons/fi';
import { cn } from '../utils/cn';
import { getPortalThemeAttrs } from '../utils/portalTheme';
import { lockBodyScroll } from '../utils/scrollLock';
import { useFocusTrap } from '../utils/useFocusTrap';
import { Backdrop } from '../Backdrop/Backdrop';
import { Button } from '../Button/Button';

export type AlertDialogIntent = 'default' | 'warning' | 'danger';

export interface AlertDialogProps
  extends Omit<HTMLMotionProps<'div'>, 'title' | 'children'> {
  /** Controls whether the alert dialog is visible. */
  open: boolean;
  /** Called when the dialog requests to open or close. */
  onOpenChange: (open: boolean) => void;
  /** Primary heading announcing the confirmation action. */
  title: ReactNode;
  /** Supporting explanation of the action and its consequences. */
  description?: ReactNode;
  /** Label for the confirm button. @default 'Confirm' */
  confirmLabel?: ReactNode;
  /** Label for the cancel button. @default 'Cancel' */
  cancelLabel?: ReactNode;
  /** Visual severity and confirm button tone. @default 'default' */
  intent?: AlertDialogIntent;
  /** Shows a loading spinner on the confirm button and prevents accidental dismissal. @default false */
  loading?: boolean;
  /** Disables the confirm button (e.g. while awaiting typed confirmation). @default false */
  confirmDisabled?: boolean;
  /** Whether clicking the backdrop closes the dialog. @default false */
  closeOnBackdrop?: boolean;
  /** Custom icon node, or `false` to hide the default intent icon. */
  icon?: ReactNode | false;
  /** Callback invoked when the user confirms. */
  onConfirm: () => void | Promise<void>;
  /** Optional extra body content (e.g. a confirmation input). */
  children?: ReactNode;
}

const intentIconStyles: Record<AlertDialogIntent, string> = {
  default: 'bg-primary/10 text-ds-primary-600 dark:text-ds-primary-400',
  warning: 'bg-ds-warning-500/12 text-ds-warning-600 dark:bg-ds-warning-400/12 dark:text-ds-warning-300',
  danger: 'bg-ds-danger-500/10 text-ds-danger-600 dark:bg-ds-danger-400/12 dark:text-ds-danger-300',
};

const defaultIntentIcons: Record<AlertDialogIntent, ReactNode> = {
  default: <FiInfo className="size-5" aria-hidden="true" />,
  warning: <FiAlertTriangle className="size-5" aria-hidden="true" />,
  danger: <FiAlertCircle className="size-5" aria-hidden="true" />,
};

/**
 * Accessible confirmation dialog (`role="alertdialog"`) tailored for destructive and critical actions.
 * Focuses the Cancel button by default, locks backdrop dismissal unless `closeOnBackdrop` is enabled,
 * and supports async `loading` state on the confirm button.
 *
 * @example
 * ```tsx
 * <AlertDialog
 *   open={open}
 *   onOpenChange={setOpen}
 *   intent="danger"
 *   title="Delete project?"
 *   description="This action permanently removes all events and API keys."
 *   confirmLabel="Delete project"
 *   onConfirm={handleDelete}
 * />
 * ```
 */
export const AlertDialog = forwardRef<HTMLDivElement, AlertDialogProps>(
  function AlertDialog(
    {
      open,
      onOpenChange,
      title,
      description,
      confirmLabel = 'Confirm',
      cancelLabel = 'Cancel',
      intent = 'default',
      loading = false,
      confirmDisabled = false,
      closeOnBackdrop = false,
      icon,
      onConfirm,
      children,
      className,
      ...props
    },
    ref
  ) {
    const titleId = useId();
    const descriptionId = useId();
    const contentRef = useFocusTrap<HTMLDivElement>(open);
    const cancelRef = useRef<HTMLButtonElement>(null);

    const isMounted = useSyncExternalStore(
      () => () => {},
      () => true,
      () => false
    );

    const handleClose = useCallback(() => {
      if (loading) return;
      onOpenChange(false);
    }, [loading, onOpenChange]);

    useEffect(() => {
      if (!open) return;
      return lockBodyScroll();
    }, [open]);

    useEffect(() => {
      if (!open) return;
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          handleClose();
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, [open, handleClose]);

    // Ensure safe default focus lands on the Cancel button when opened.
    useEffect(() => {
      if (!open) return;
      const frame = requestAnimationFrame(() => {
        cancelRef.current?.focus();
      });
      return () => cancelAnimationFrame(frame);
    }, [open]);

    const setDialogRef = useCallback(
      (node: HTMLDivElement | null) => {
        contentRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      },
      [contentRef, ref]
    );

    if (!isMounted || typeof document === 'undefined') {
      return null;
    }

    const resolvedIcon = icon === false ? null : (icon ?? defaultIntentIcons[intent]);
    const confirmColor = intent === 'danger' ? 'danger' : 'primary';

    return createPortal(
      <AnimatePresence>
        {open && (
          <div
            {...getPortalThemeAttrs()}
            data-slot="alert-dialog-portal"
            className="fixed inset-0 z-[1100] isolate flex items-center justify-center p-6"
          >
            <Backdrop
              show={true}
              fixed={false}
              onClick={closeOnBackdrop ? handleClose : undefined}
            />

            <motion.div
              ref={setDialogRef}
              data-slot="alert-dialog"
              data-intent={intent}
              role="alertdialog"
              aria-modal="true"
              aria-labelledby={titleId}
              aria-describedby={description ? descriptionId : undefined}
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className={cn(
                'relative z-[1110] w-full max-w-md bg-popover text-popover-fg border border-popover-border ds-border-width shadow-2xl ds-rounded-xl overflow-hidden flex flex-col font-sans',
                className
              )}
              {...props}
            >
              <div data-slot="alert-dialog-body" className="p-6 flex items-start gap-4">
                {resolvedIcon && (
                  <div
                    data-slot="alert-dialog-icon"
                    className={cn(
                      'size-10 rounded-full flex items-center justify-center shrink-0',
                      intentIconStyles[intent]
                    )}
                  >
                    {resolvedIcon}
                  </div>
                )}

                <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                  <h2
                    id={titleId}
                    data-slot="alert-dialog-title"
                    className="text-base font-semibold tracking-tight text-foreground leading-snug"
                  >
                    {title}
                  </h2>
                  {description && (
                    <p
                      id={descriptionId}
                      data-slot="alert-dialog-description"
                      className="text-sm text-muted-foreground leading-relaxed"
                    >
                      {description}
                    </p>
                  )}
                  {children && <div className="pt-2">{children}</div>}
                </div>
              </div>

              <div
                data-slot="alert-dialog-footer"
                className="px-6 py-4 border-t border-border bg-muted/30 flex items-center justify-end gap-2.5"
              >
                <Button
                  ref={cancelRef}
                  type="button"
                  variant="outlined"
                  size="sm"
                  disabled={loading}
                  onClick={handleClose}
                  data-slot="alert-dialog-cancel"
                >
                  {cancelLabel}
                </Button>
                <Button
                  type="button"
                  variant="filled"
                  color={confirmColor}
                  size="sm"
                  loading={loading}
                  disabled={confirmDisabled}
                  onClick={onConfirm}
                  data-slot="alert-dialog-confirm"
                >
                  {confirmLabel}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>,
      document.body
    );
  }
);
AlertDialog.displayName = 'AlertDialog';
