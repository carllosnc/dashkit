import {
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
} from 'react';
import { FiCheck, FiCopy } from 'react-icons/fi';
import { cn } from '../utils/cn';
import { CODE_TOKEN_CLASSES, highlightCode } from './highlight';

export interface CodeProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onCopy' | 'children'> {
  /** Source code string to display and highlight. */
  code?: string;
  /** Alternative string children when `code` prop is omitted. */
  children?: string;
  /** Optional header label or filename (e.g. `app.tsx` or `config.json`). */
  title?: string;
  /** Language used for syntax highlighting and badge display (e.g. `tsx`, `ts`, `html`, `json`, `bash`, `css`). */
  language?: string;
  /** Shows an integrated copy-to-clipboard button. @default true */
  copyable?: boolean;
  /** Displays line numbers along the left gutter. @default false */
  showLineNumbers?: boolean;
  /** Wraps long lines instead of scrolling horizontally. @default false */
  wrap?: boolean;
  /** Optional 1-based line numbers to emphasize with a subtle background tint. */
  highlightLines?: number[];
  /** Optional max height for scrollable code blocks (number in px or CSS length). */
  maxHeight?: number | string;
  /** Callback invoked after the code is copied to the clipboard. */
  onCopy?: (code: string) => void;
}

/**
 * Syntax-highlighted code viewer with light/dark semantic tokens, optional copy action,
 * language badge, line numbers, and word-wrap / horizontal scroll support.
 *
 * @example
 * ```tsx
 * <Code
 *   title="Button.tsx"
 *   language="tsx"
 *   showLineNumbers
 *   code={`export function Hello() {\n  return <span>Hello</span>;\n}`}
 * />
 * ```
 */
export const Code = forwardRef<HTMLDivElement, CodeProps>(function Code(
  {
    code,
    children,
    title,
    language,
    copyable = true,
    showLineNumbers = false,
    wrap = false,
    highlightLines,
    maxHeight,
    onCopy,
    className,
    ...props
  },
  ref
) {
  const source = code ?? (typeof children === 'string' ? children : '');
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const highlightedLines = useMemo(
    () => highlightCode(source, language),
    [source, language]
  );

  const highlightedSet = useMemo(
    () => new Set(highlightLines ?? []),
    [highlightLines]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(source);
      setCopied(true);
      onCopy?.(source);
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
  const resolvedMaxHeight =
    typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight;

  const copyButton = copyable ? (
    <button
      type="button"
      data-slot="code-copy"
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
      data-slot="code"
      data-language={language}
      className={cn(
        'relative w-full overflow-hidden border border-border bg-card ds-rounded-lg font-sans',
        className
      )}
      {...props}
    >
      {hasHeader && (
        <div
          data-slot="code-header"
          className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-border bg-muted/40"
        >
          <div className="flex items-center gap-2 min-w-0">
            {title && (
              <span
                data-slot="code-title"
                className="text-xs font-medium text-foreground truncate font-mono"
              >
                {title}
              </span>
            )}
            {language && (
              <span
                data-slot="code-language"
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
          data-slot="code-pre"
          style={resolvedMaxHeight ? { maxHeight: resolvedMaxHeight } : undefined}
          className={cn(
            'm-0 py-3.5 text-[13px] leading-relaxed font-mono text-foreground',
            wrap ? 'whitespace-pre-wrap break-words overflow-x-hidden' : 'overflow-x-auto',
            resolvedMaxHeight && 'overflow-y-auto',
            !hasHeader && copyButton && 'pr-20'
          )}
        >
          <code className="block min-w-full">
            {highlightedLines.map((tokens, lineIndex) => {
              const lineNumber = lineIndex + 1;
              const isHighlighted = highlightedSet.has(lineNumber);
              return (
                <div
                  key={lineIndex}
                  data-slot="code-line"
                  data-highlighted={isHighlighted || undefined}
                  className={cn(
                    'flex px-4',
                    isHighlighted && 'bg-primary/8'
                  )}
                >
                  {showLineNumbers && (
                    <span
                      aria-hidden="true"
                      className="select-none shrink-0 w-8 pr-4 text-right text-muted-foreground/60 tabular-nums"
                    >
                      {lineNumber}
                    </span>
                  )}
                  <span className={cn('flex-1 min-w-0', wrap && 'break-words')}>
                    {tokens.length === 0 ? (
                      ' '
                    ) : (
                      tokens.map((token, tokenIndex) => (
                        <span
                          key={tokenIndex}
                          data-token={token.type}
                          className={CODE_TOKEN_CLASSES[token.type]}
                        >
                          {token.value}
                        </span>
                      ))
                    )}
                  </span>
                </div>
              );
            })}
          </code>
        </pre>
      </div>
    </div>
  );
});

Code.displayName = 'Code';
