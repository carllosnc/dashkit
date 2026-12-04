import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { BarList } from './BarList';

const sampleData = [
  { id: 'pricing', name: '/pricing', value: 1000, secondaryValue: '42%' },
  { id: 'docs', name: '/docs', value: 500, secondaryValue: '21%' },
];

describe('BarList', () => {
  it('renders items with proportional bar widths and formatted values', () => {
    const { container } = render(
      <BarList
        data={sampleData}
        valueFormatter={(v) => `${v} views`}
      />
    );

    expect(screen.getByText('/pricing')).toBeInTheDocument();
    expect(screen.getByText('1000 views')).toBeInTheDocument();
    expect(screen.getByText('42%')).toBeInTheDocument();

    const bars = container.querySelectorAll('[data-slot="bar-list-bar"]');
    expect(bars).toHaveLength(2);
    expect(bars[0]).toHaveStyle({ width: '100%' });
    expect(bars[1]).toHaveStyle({ width: '50%' });
  });

  it('supports interactive cross-filtering via activeKey and onSelect', () => {
    const onSelect = vi.fn();
    render(
      <BarList
        data={sampleData}
        activeKey="docs"
        onSelect={onSelect}
      />
    );

    const docsButton = screen.getByRole('button', { name: /\/docs/i });
    expect(docsButton).toHaveAttribute('aria-pressed', 'true');
    expect(docsButton).toHaveAttribute('data-active', 'true');

    fireEvent.click(screen.getByRole('button', { name: /\/pricing/i }));
    expect(onSelect).toHaveBeenCalledWith(sampleData[0]);
  });

  it('renders loading skeletons and empty state', () => {
    const { rerender, container } = render(
      <BarList data={[]} loading loadingRows={3} />
    );

    expect(container.querySelector('[data-loading="true"]')).toBeInTheDocument();
    expect(container.querySelectorAll('.animate-pulse')).toHaveLength(3);

    rerender(<BarList data={[]} emptyText="No pages recorded yet" />);
    expect(screen.getByText('No pages recorded yet')).toBeInTheDocument();
  });

  it('supports underline variant and link rows when href is provided', () => {
    render(
      <BarList
        variant="underline"
        data={[{ name: 'GitHub', value: 320, href: 'https://github.com' }]}
      />
    );

    const link = screen.getByRole('link', { name: /github/i });
    expect(link).toHaveAttribute('href', 'https://github.com');
  });
});
