import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Code } from './Code';

describe('Code', () => {
  it('highlights TypeScript keywords, strings, and comments', () => {
    const { container } = render(
      <Code
        title="hello.ts"
        language="ts"
        code={`// greet user\nconst msg = "hello";`}
      />
    );

    expect(screen.getByText('hello.ts')).toBeInTheDocument();
    expect(screen.getByText('ts')).toBeInTheDocument();
    expect(container.querySelector('[data-token="comment"]')?.textContent).toBe('// greet user');
    expect(container.querySelector('[data-token="keyword"]')?.textContent).toBe('const');
    expect(container.querySelector('[data-token="string"]')?.textContent).toBe('"hello"');
  });

  it('highlights HTML, JSON, Bash, and CSS snippets', () => {
    const { container, rerender } = render(
      <Code language="html" code={`<div class="box">Hi</div>`} />
    );
    expect(container.querySelector('[data-token="tag"]')?.textContent).toBe('<div');
    expect(container.querySelector('[data-token="attr"]')?.textContent).toBe('class');

    rerender(<Code language="json" code={`{"ok": true, "count": 3}`} />);
    expect(container.querySelector('[data-token="property"]')?.textContent).toBe('"ok"');
    expect(container.querySelector('[data-token="number"]')?.textContent).toBe('3');

    rerender(<Code language="bash" code={`bunx dashkit add code`} />);
    expect(container.querySelector('[data-token="keyword"]')?.textContent).toBe('bunx');

    rerender(<Code language="css" code={`.card { color: var(--ds-primary); }`} />);
    expect(container.querySelector('[data-token="property"]')?.textContent).toBe('color');
    expect(container.querySelector('[data-token="variable"]')?.textContent).toBe('--ds-primary');
  });

  it('renders line numbers and highlighted lines', () => {
    const { container } = render(
      <Code
        language="ts"
        showLineNumbers
        highlightLines={[2]}
        code={`const a = 'x';\nconst b = 'y';`}
      />
    );

    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    const lines = container.querySelectorAll('[data-slot="code-line"]');
    expect(lines[1]).toHaveAttribute('data-highlighted', 'true');
  });

  it('supports word-wrap mode vs horizontal scroll', () => {
    const { container, rerender } = render(
      <Code language="ts" code="const x = 'very long line';" />
    );
    expect(container.querySelector('[data-slot="code-pre"]')).toHaveClass('overflow-x-auto');

    rerender(<Code language="ts" wrap code="const x = 'very long line';" />);
    expect(container.querySelector('[data-slot="code-pre"]')).toHaveClass('whitespace-pre-wrap');
  });

  it('copies code to clipboard and supports string children', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    const onCopy = vi.fn();

    render(<Code language="bash" onCopy={onCopy}>echo "hi"</Code>);

    fireEvent.click(screen.getByRole('button', { name: 'Copy code' }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('echo "hi"');
      expect(onCopy).toHaveBeenCalledWith('echo "hi"');
      expect(screen.getByText('Copied!')).toBeInTheDocument();
    });
  });
});
