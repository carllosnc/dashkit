import { useState, useRef, useEffect, forwardRef, useId } from 'react';
import { Input } from '../Input/Input';
import { IconButton } from '../IconButton/IconButton';
import { cn } from '../utils/cn';
import { toast } from '../Toast/useToast';

const MAX_TOAST_DESC_LENGTH = 80;

function CopyIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

export interface CopyFieldProps {
  label?: string;
  description?: string;
  value: string;
  className?: string;
  /** @default true */
  showToast?: boolean;
  onCopy?: (value: string) => void;
}

/**
 * Prop-driven (`value`) read-only input with one-click clipboard copy feedback.
 *
 * @example
 * ```tsx
 * <CopyField label="API Key" value="dk_live_123456" />
 * ```
 */
export const CopyField = forwardRef<HTMLDivElement, CopyFieldProps>(
  function CopyField({ label, description, value, className, showToast = true, onCopy }, ref) {
    const [copied, setCopied] = useState(false);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const inputId = useId();

    useEffect(() => {
      return () => {
        if (timeoutRef.current !== null) {
          clearTimeout(timeoutRef.current);
        }
      };
    }, []);

    const handleCopy = async (e: React.MouseEvent) => {
      e.stopPropagation();
      try {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        onCopy?.(value);
        if (showToast) {
          const preview =
            value.length > MAX_TOAST_DESC_LENGTH
              ? `${value.slice(0, MAX_TOAST_DESC_LENGTH)}…`
              : value;
          toast({
            title: 'Copied to clipboard',
            description: preview,
            type: 'success',
            duration: 2000,
            invert: true
          });
        }
        if (timeoutRef.current !== null) {
          clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => {
          setCopied(false);
          timeoutRef.current = null;
        }, 2000);
      } catch (err) {
        console.error('Failed to copy text: ', err);
      }
    };

    return (
      <div
        ref={ref}
        data-slot="root"
        className={cn('flex flex-col gap-1.5 w-full font-sans', className)}
      >
        {label && (
          <label data-slot="label" htmlFor={inputId} className="text-xs font-semibold text-foreground ml-1 tracking-tight">
            {label}
          </label>
        )}
        <Input
          id={inputId}
          value={value}
          readOnly
          helperText={description}
          className="font-mono"
          onFocus={(e) => e.target.select()}
          rightIcon={
            <IconButton
              icon={copied ? (
                <CheckIcon className="text-ds-success-600 dark:text-ds-success-400 duration-300" />
              ) : (
                <CopyIcon className="opacity-70 transition-opacity group-hover:opacity-100" />
              )}
              onClick={handleCopy}
              variant="ghost"
              className="group pointer-events-auto size-8 h-8 -mr-2.5 transition-all active:scale-95"
              aria-label="Copy to clipboard"
            />
          }
        />
      </div>
    );
  }
);

CopyField.displayName = 'CopyField';
