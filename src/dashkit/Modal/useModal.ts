import { createContext, useContext, useEffect } from 'react';
import { lockBodyScroll } from '../utils/scrollLock';

export interface UseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export interface ModalContextValue {
  titleId: string;
  registerTitle: (id: string) => () => void;
}

export const ModalContext = createContext<ModalContextValue | null>(null);

export function useModalContext() {
  return useContext(ModalContext);
}

const modalStack: symbol[] = [];

export function useModal({ isOpen, onClose }: UseModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    return lockBodyScroll();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const modalId = Symbol('modal');
    modalStack.push(modalId);

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && modalStack[modalStack.length - 1] === modalId) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('keydown', handleEsc);
      const idx = modalStack.lastIndexOf(modalId);
      if (idx !== -1) {
        modalStack.splice(idx, 1);
      }
    };
  }, [isOpen, onClose]);
}
