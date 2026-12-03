import { forwardRef, useCallback, useId, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, type HTMLMotionProps } from 'framer-motion';
import { cva } from 'class-variance-authority';
import { cn } from '../utils/cn';
import type { StrictVariantProps } from '../utils/types';
import { getPortalThemeAttrs } from '../utils/portalTheme';
import { ModalContext, useModal } from './useModal';
import { useFocusTrap } from '../utils/useFocusTrap';
import { Backdrop } from '../Backdrop/Backdrop';

const modalContentVariants = cva(
  'w-full bg-card text-card-foreground ds-rounded-lg border border-border/80 ds-border-width ds-card-shadow shadow-2xl overflow-hidden flex flex-col dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06),0_25px_50px_-12px_rgba(0,0,0,0.7)]',
  {
    variants: {
      size: {
        sm: 'max-w-sm max-h-[calc(100dvh-3rem)]',
        md: 'max-w-md max-h-[calc(100dvh-3rem)]',
        lg: 'max-w-lg max-h-[calc(100dvh-3rem)]',
        xl: 'max-w-xl max-h-[calc(100dvh-3rem)]',
        '2xl': 'max-w-2xl max-h-[calc(100dvh-3rem)]',
        full: 'w-full h-full',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  }
);

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';

export interface ModalProps
  extends StrictVariantProps<typeof modalContentVariants>,
    Omit<HTMLMotionProps<'div'>, 'children' | 'size'> {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  labelledBy?: string;
  label?: string;
}

/**
 * Compound accessible dialog (`children` with `ModalHeader`, `ModalContent`, `ModalFooter`).
 *
 * @example
 * ```tsx
 * <Modal isOpen={open} onClose={() => setOpen(false)} size="md">
 *   <ModalHeader>Confirm</ModalHeader>
 *   <ModalContent>Proceed with action?</ModalContent>
 * </Modal>
 * ```
 */
export const Modal = forwardRef<HTMLDivElement, ModalProps>(function Modal(
  {
    isOpen,
    onClose,
    children,
    size = 'md',
    className,
    labelledBy,
    label,
    ...props
  },
  ref
) {
  useModal({ isOpen, onClose });
  const contentRef = useFocusTrap<HTMLDivElement>(isOpen);
  const generatedTitleId = useId();
  const [headerTitleId, setHeaderTitleId] = useState<string | undefined>(undefined);

  const isMounted = useSyncExternalStore(
    useCallback(() => () => {}, []),
    () => true,
    () => false
  );

  const registerTitle = useCallback((id: string) => {
    setHeaderTitleId(id);
    return () => {
      setHeaderTitleId((prev) => (prev === id ? undefined : prev));
    };
  }, []);

  const contextValue = useMemo(
    () => ({ titleId: generatedTitleId, registerTitle }),
    [generatedTitleId, registerTitle]
  );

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

  const resolvedLabelledBy = labelledBy ?? (label ? undefined : headerTitleId);

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          {...getPortalThemeAttrs()}
          data-slot="modal-portal"
          className="fixed inset-0 z-[1100] isolate flex items-center justify-center p-6"
        >
          <Backdrop show={true} fixed={false} onClick={onClose} />

          <ModalContext.Provider value={contextValue}>
            <motion.div
              ref={setDialogRef}
              data-slot="modal"
              role="dialog"
              aria-modal="true"
              aria-labelledby={resolvedLabelledBy}
              aria-label={label}
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className={cn(modalContentVariants({ size }), className)}
              {...props}
            >
              {children}
            </motion.div>
          </ModalContext.Provider>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
});

Modal.displayName = 'Modal';
