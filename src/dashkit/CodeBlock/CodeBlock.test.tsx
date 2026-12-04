import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { CodeBlock } from './CodeBlock';

describe('CodeBlock', () => {
  it('renders code, optional title, language badge, and copies to clipboard', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const onCopy = vi.fn();

    render(
      <CodeBlock
        title="setup.ts"
        language="ts"
        code={'const client = createClient();\nclient.track("signup");'}
        onCopy={onCopy}
      />
    );

    expect(screen.getByText('setup.ts')).toBeInTheDocument();
    expect(screen.getByText('ts')).toBeInTheDocument();
    expect(screen.getByText(/createClient/)).toBeInTheDocument();

    const copyBtn = screen.getByRole('button', { name: /copy code/i });
    fireEvent.click(copyBtn);

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('const client = createClient();\nclient.track("signup");');
      expect(onCopy).toHaveBeenCalledTimes(1);
      expect(screen.getByText('Copied!')).toBeInTheDocument();
    });
  });

  it('renders line numbers when showLineNumbers is true and respects maxHeight', () => {
    render(
      <CodeBlock
        code={'line one\nline two\nline three'}
        showLineNumbers
        maxHeight={200}
        copyable={false}
      />
    );

    expect(screen.getByText('1')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /copy/i })).not.toBeInTheDocument();

    const pre = screen.getByText('line one').closest('pre');
    expect(pre).toHaveStyle({ maxHeight: '200px' });
  });
});
