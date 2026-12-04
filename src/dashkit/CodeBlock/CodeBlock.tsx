import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
} from 'react';
import { FiCheck, FiCopy } from 'react-icons/fi';
import { cn } from '../utils/cn';

export interface CodeBlockProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onCopy'> {
  /** Source code string to display and copy. */
  code: string;
  /** Optional header label or filename (e.g. `install.sh` or `sdk.ts`). */
  title?: string;
  /** Optional language badge displayed in the header (e.g. `tsx`, `bash`, `json`). */
  language?: string;
  /** Shows an integrated copy-to-clipboard button. @default true */
  copyable?: boolean;
  /** Displays line numbers along the left gutter. @default false */
  showLineNumbers?: boolean;
  /** Optional max height for scrollable code blocks (number in px or CSS length). */
  maxHeight?: number | string;
  /** Callback invoked after the code is copied to the clipboard. */
  onCopy?: (code: string) => void;
}

/**
 * Multi-line monospace code viewer with optional header, language badge, line numbers,
 * and integrated copy-to-clipboard feedback.
 *
 * @example
 * ```tsx
 * <CodeBlock
 *   title="install.sh"
 *   language="bash"
 *   code="bunx carllosnc/dashkit add code-block"
 * />
 * ```
 */
export const CodeBlock = forwardRef<HTMLDivElement, CodeBlockProps>(
  function CodeBlock(
    {
      code,
      title,
      language,
      copyable = true,
      showLineNumbers = false,
      maxHeight,
      onCopy,
      className,
      ...props
    },
    ref
  ) {
    const [copied, setCopied] = useState(false);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
      return () => {
        if (timeoutRef.current !== null) {
          clearTimeout(timeoutRef.current);
        }
      };
    }, []);

    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(code);
        setCopied(true);
        onCopy?.(code);
        if (timeoutRef.current !== null) {
          clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => {
          setCopied(false);
          timeoutRef.current = null;
        }, 2000);
      } catch (err) {
        console.error('Failed to copy code: ', err);
      }
    };

    const hasHeader = Boolean(title || language);
    const lines = code.replace(/\n$/, '').split('\n');
    const resolvedMaxHeight =
      typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight;

    const copyButton = copyable ? (
      <button
        type="button"
        data-slot="code-block-copy"
        onClick={handleCopy}
        aria-label={copied ? 'Copied code' : 'Copy code'}
        className={cn(
          'inline-flex items-center gap-1.5 px-2 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          copied
            ? 'border-success/30 bg-success/10 text-success'
            : 'border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted/60'
        )}
      >
        {copied ? (
          <>
            <FiCheck className="size-3.5" aria-hidden="true" />
            <span>Copied!</span>
          </>
        ) : (
          <>
            <FiCopy className="size-3.5" aria-hidden="true" />
            <span>Copy</span>
          </>
        )}
      </button>
    ) : null;

    return (
      <div
        ref={ref}
        data-slot="code-block"
        data-language={language}
        className={cn(
          'relative w-full overflow-hidden border border-border bg-card ds-rounded-lg font-sans',
          className
        )}
        {...props}
      >
        {hasHeader && (
          <div
            data-slot="code-block-header"
            className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-border bg-muted/40"
          >
            <div className="flex items-center gap-2 min-w-0">
              {title && (
                <span
                  data-slot="code-block-title"
                  className="text-xs font-medium text-foreground truncate font-mono"
                >
                  {title}
                </span>
              )}
              {language && (
                <span
                  data-slot="code-block-language"
                  className="text-[11px] font-medium uppercase tracking-wider px-1.5 py-0.5 rounded bg-muted text-muted-foreground shrink-0"
                >
                  {language}
                </span>
              )}
            </div>
            {copyButton}
          </div>
        )}

        <div className="relative">
          {!hasHeader && copyButton && (
            <div className="absolute top-2.5 right-2.5 z-10">{copyButton}</div>
          )}

          <pre
            data-slot="code-block-pre"
            style={resolvedMaxHeight ? { maxHeight: resolvedMaxHeight } : undefined}
            className={cn(
              'overflow-auto p-4 text-xs leading-relaxed font-mono text-foreground bg-muted/20 m-0',
              !hasHeader && copyable && 'pr-24'
            )}
          >
            {showLineNumbers ? (
              <code className="grid">
                {lines.map((line, index) => (
                  <span key={index} className="table-row">
                    <span
                      aria-hidden="true"
                      className="table-cell pr-4 text-right select-none text-muted-foreground/60 tabular-nums w-8"
                    >
                      {index + 1}
                    </span>
                    <span className="table-cell whitespace-pre">{line || ' '}</span>
                  </span>
                ))}
              </code>
            ) : (
              <code className="whitespace-pre">{code}</code>
            )}
          </pre>
        </div>
      </div>
    );
  }
);
CodeBlock.displayName = 'CodeBlock';
