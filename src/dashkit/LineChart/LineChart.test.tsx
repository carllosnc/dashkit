import { fireEvent, render, screen } from '@testing-library/react';
import { LineChart } from './LineChart';
import { describe, it, expect, vi } from 'vitest';

describe('LineChart', () => {
  const data = [
    { label: 'Jan', value1: 100 },
    { label: 'Feb', value1: 80 }
  ];
  const series = [
    { key: 'value1', label: 'Series 1', color: 'red' }
  ];

  it('renders nothing when data or series is empty', () => {
    const { container } = render(<LineChart data={[]} series={series} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders SVG path for series', () => {
    const { container } = render(<LineChart data={data} series={series} />);
    const path = container.querySelector('path');
    expect(path).toBeInTheDocument();
    expect(path).toHaveAttribute('stroke', 'red');
  });

  it('renders data points as HTML dots', () => {
    const { container } = render(<LineChart data={data} series={series} />);
    const dots = container.querySelectorAll('.rounded-full');
    expect(dots).toHaveLength(2);
  });

  it('renders labels when showLabels is true', () => {
    render(<LineChart data={data} series={series} showLabels={true} />);
    expect(screen.getByText(/Jan/i)).toBeInTheDocument();
    expect(screen.getByText(/Feb/i)).toBeInTheDocument();
  });

  it('handles single data point and all-zero values without NaN', () => {
    const { container } = render(
      <LineChart
        data={[{ label: 'Only', value1: 0 }]}
        series={series}
        animate={false}
      />
    );
    const path = container.querySelector('path');
    expect(path).toBeInTheDocument();
    expect(path?.getAttribute('d')).not.toContain('NaN');
  });

  it('applies height, showYAxis, showLegend, and showDots="hover"', () => {
    const { container } = render(
      <LineChart
        data={data}
        series={series}
        height={300}
        showYAxis
        showLegend
        showDots="hover"
        valueFormatter={(v) => `${v}ms`}
        animate={false}
      />
    );
    expect(container.firstChild).toHaveStyle('height: 300px');
    expect(screen.getByText('Series 1')).toBeInTheDocument();
    expect(screen.getByText('0ms')).toBeInTheDocument();
    expect(container.querySelectorAll('.rounded-full')).toHaveLength(1); // only legend dot
  });

  it('animates stroke via clipPath instead of pathLength to avoid non-scaling-stroke truncation', () => {
    const { container } = render(
      <LineChart data={data} series={series} animate={true} />
    );
    const clipPath = container.querySelector('clipPath');
    expect(clipPath).toBeInTheDocument();
    const linePath = container.querySelector('path[fill="none"]');
    expect(linePath).toBeInTheDocument();
    expect(linePath).not.toHaveAttribute('pathLength');
    expect(linePath).not.toHaveAttribute('stroke-dasharray');
  });

  it('supports negative values, maxLabels, loading/emptyText, and keyboard onSelect', () => {
    const { container: loadContainer } = render(
      <LineChart data={data} series={series} loading />
    );
    expect(loadContainer.querySelector('[data-loading="true"]')).toBeInTheDocument();

    render(<LineChart data={[]} series={series} emptyText="No trend" />);
    expect(screen.getByText('No trend')).toBeInTheDocument();

    const onSelect = vi.fn();
    const { container } = render(
      <LineChart
        data={[
          { label: 'P1', value1: -20 },
          { label: 'P2', value1: 40 },
          { label: 'P3', value1: 80 },
        ]}
        series={series}
        showYAxis
        maxLabels={2}
        onSelect={onSelect}
        animate={false}
      />
    );
    expect(screen.getByText('-22')).toBeInTheDocument();
    expect(screen.getByText('P1')).toBeInTheDocument();
    expect(screen.getByText('P3')).toBeInTheDocument();
    expect(screen.queryByText('P2')).not.toBeInTheDocument();

    const svg = container.querySelector('svg')!;
    fireEvent.keyDown(svg, { key: 'ArrowRight' });
    fireEvent.keyDown(svg, { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith({ label: 'P1', value1: -20 }, 0);
  });
});
