import { forwardRef, useEffect, type ComponentPropsWithoutRef } from 'react';
import { cn } from '../utils/cn';
import { IconButton } from '../IconButton/IconButton';
import { useModalContext } from './useModal';

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export interface ModalHeaderProps extends ComponentPropsWithoutRef<'div'> {
  onClose?: () => void;
}

export const ModalHeader = forwardRef<HTMLDivElement, ModalHeaderProps>(
  function ModalHeader({ children, className, onClose, id, ...props }, ref) {
    const modalContext = useModalContext();
    const resolvedId = id ?? modalContext?.titleId;

    useEffect(() => {
      if (!modalContext || !resolvedId) return;
      return modalContext.registerTitle(resolvedId);
    }, [modalContext, resolvedId]);

    return (
      <div
        ref={ref}
        data-slot="modal-header"
        className={cn('flex items-start justify-between px-6 pt-6', className)}
        {...props}
      >
        <div id={resolvedId} className="flex flex-col gap-1.5 flex-1">
          {children}
        </div>
        {onClose && (
          <IconButton
            icon={<CloseIcon />}
            variant="ghost"
            onClick={onClose}
            className="-mr-2 text-muted-foreground hover:text-foreground"
            aria-label="Close modal"
          />
        )}
      </div>
    );
  }
);

ModalHeader.displayName = 'ModalHeader';
