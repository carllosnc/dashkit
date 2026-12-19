import { fireEvent, render, screen } from '@testing-library/react';
import { PieChart } from './PieChart';
import { describe, it, expect, vi } from 'vitest';

describe('PieChart', () => {
  const data = [
    { label: 'Category A', value: 400, color: 'red' },
    { label: 'Category B', value: 300, color: 'blue' },
    { label: 'Category C', value: 300, color: 'green' }
  ];

  it('renders nothing when data is empty', () => {
    const { container } = render(<PieChart data={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders SVG paths for slices', () => {
    const { container } = render(<PieChart data={data} />);
    const paths = container.querySelectorAll('path');
    expect(paths).toHaveLength(3);
  });

  it('applies color to slices', () => {
    const { container } = render(<PieChart data={data} />);
    const paths = container.querySelectorAll('path');
    expect(paths[0]).toHaveAttribute('fill', 'red');
    expect(paths[1]).toHaveAttribute('fill', 'blue');
    expect(paths[2]).toHaveAttribute('fill', 'green');
  });

  it('renders legend when showLabels is true', () => {
    render(<PieChart data={data} showLabels={true} />);
    expect(screen.getByText(/Category A/i)).toBeInTheDocument();
    expect(screen.getByText(/Category B/i)).toBeInTheDocument();
    expect(screen.getByText(/Category C/i)).toBeInTheDocument();
  });

  it('handles percentage-based innerRadius without overflow', () => {
    const { container } = render(<PieChart data={data} innerRadius={55} />);
    const paths = container.querySelectorAll('path');
    expect(paths).toHaveLength(3);
  });

  it('renders texture overlay paths when global or per-slice texture is set', () => {
    const { container } = render(
      <PieChart
        data={[
          { label: 'A', value: 50, color: 'red', texture: 'striped' },
          { label: 'B', value: 50, color: 'blue' },
        ]}
      />
    );
    const paths = container.querySelectorAll('path');
    // 2 base slice paths + 1 texture overlay path for slice A
    expect(paths).toHaveLength(3);
    expect(paths[1]?.getAttribute('fill')).toMatch(/^url\(#pie-texture-striped-/);
  });

  it('renders a full-circle slice when one item represents 100%', () => {
    const { container } = render(
      <PieChart
        data={[{ label: 'Only', value: 100, color: 'purple' }]}
        innerRadius={0.5}
        animate={false}
      />
    );
    const paths = container.querySelectorAll('path');
    expect(paths).toHaveLength(1);
    expect(paths[0]?.getAttribute('d')).not.toContain('NaN');
    expect(paths[0]?.getAttribute('d')).toContain('A ');
  });

  it('handles zero-total data safely without NaN', () => {
    const { container } = render(
      <PieChart data={[{ label: 'Empty', value: 0 }]} animate={false} />
    );
    expect(container.querySelector('svg')).toBeInTheDocument();
    expect(container.querySelectorAll('path')).toHaveLength(0);
  });

  it('supports loading, emptyText, and keyboard onSelect', () => {
    const { container: loadContainer } = render(<PieChart data={data} loading />);
    expect(loadContainer.querySelector('[data-loading="true"]')).toBeInTheDocument();

    render(<PieChart data={[]} emptyText="No breakdown" />);
    expect(screen.getByText('No breakdown')).toBeInTheDocument();

    const onSelect = vi.fn();
    const { container } = render(<PieChart data={data} onSelect={onSelect} animate={false} />);
    const svg = container.querySelector('svg')!;
    fireEvent.keyDown(svg, { key: 'ArrowRight' });
    fireEvent.keyDown(svg, { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith(data[0], 0);
  });
});
