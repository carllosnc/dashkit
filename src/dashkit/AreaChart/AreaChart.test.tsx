import { fireEvent, render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { AreaChart } from './AreaChart';

const testData = [
  { label: 'Jan', value: 10 },
  { label: 'Feb', value: 20 },
  { label: 'Mar', value: 15 },
];

const testSeries = [
  { key: 'value', label: 'Test Series', color: 'blue' }
];

describe('AreaChart', () => {
  it('renders data labels correctly', () => {
    render(<AreaChart data={testData} series={testSeries} />);
    expect(screen.getByText('Jan')).toBeInTheDocument();
  });

  it('renders nothing when data is empty', () => {
    const { container } = render(<AreaChart data={[]} series={testSeries} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders svg path for each series', () => {
    const { container } = render(<AreaChart data={testData} series={testSeries} animate={false} />);
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    // Line and area paths
    const paths = svg?.querySelectorAll('path');
    expect(paths?.length).toBeGreaterThanOrEqual(2);
  });

  it('resolves gradient stopColor even without explicit color on series', () => {
    const { container } = render(
      <AreaChart
        data={testData}
        series={[{ key: 'value', label: 'Default Color Series' }]}
        animate={false}
      />
    );
    const stop = container.querySelector('linearGradient stop');
    expect(stop).toBeInTheDocument();
    expect(stop?.getAttribute('stop-color')).toBeTruthy();
  });

  it('applies custom strokeDasharray and strokeWidth', () => {
    const { container } = render(
      <AreaChart
        data={testData}
        series={[{ key: 'value', label: 'Dashed Target', strokeDasharray: '5 5', strokeWidth: 3 }]}
        animate={false}
      />
    );
    const linePath = container.querySelector('path[stroke-dasharray="5 5"]');
    expect(linePath).toBeInTheDocument();
    expect(linePath?.getAttribute('stroke-width')).toBe('3');
  });

  it('handles single data point and zero values without NaN coordinates', () => {
    const { container } = render(
      <AreaChart
        data={[{ label: 'Only', value: 0 }]}
        series={[{ key: 'value', label: 'Series' }]}
        animate={false}
      />
    );
    const paths = container.querySelectorAll('path');
    expect(paths.length).toBeGreaterThanOrEqual(2);
    paths.forEach((p) => {
      expect(p.getAttribute('d')).not.toContain('NaN');
    });
  });

  it('supports smooth curves, Y-axis, legend, and custom labelKey', () => {
    render(
      <AreaChart
        data={[{ month: 'Apr', value: 100 }, { month: 'May', value: 200 }, { month: 'Jun', value: 150 }]}
        series={[{ key: 'value', label: 'Revenue' }]}
        curve="smooth"
        showYAxis
        showLegend
        showDots="hover"
        labelKey="month"
        valueFormatter={(v) => `$${v}`}
        animate={false}
      />
    );
    expect(screen.getByText('Apr')).toBeInTheDocument();
    expect(screen.getByText('Revenue')).toBeInTheDocument();
    expect(screen.getByText('$0')).toBeInTheDocument();
  });

  it('thins X-axis labels for dense datasets and keeps first and last labels', () => {
    const denseData = Array.from({ length: 90 }, (_, i) => ({
      label: `Day ${i + 1}`,
      value: i * 10,
    }));
    render(<AreaChart data={denseData} series={testSeries} maxLabels={8} animate={false} />);
    expect(screen.getByText('Day 1')).toBeInTheDocument();
    expect(screen.getByText('Day 90')).toBeInTheDocument();
    expect(screen.queryByText('Day 2')).not.toBeInTheDocument();
  });

  it('supports negative values and fractional Y-axis ticks without rounding to 0', () => {
    const { container } = render(
      <AreaChart
        data={[
          { label: 'A', value: -0.2 },
          { label: 'B', value: 0.4 },
          { label: 'C', value: 0.8 },
        ]}
        series={testSeries}
        showYAxis
        valueFormatter={(v) => `${v}`}
        animate={false}
      />
    );
    expect(container.querySelector('svg')).toBeInTheDocument();
    // Fractional Y ticks should include non-zero decimal values and negative minimum
    expect(screen.getByText('0.9')).toBeInTheDocument();
    expect(screen.getByText('-0.2')).toBeInTheDocument();
  });

  it('animates stroke via clipPath instead of pathLength to avoid non-scaling-stroke truncation', () => {
    const { container } = render(
      <AreaChart data={testData} series={testSeries} animate={true} />
    );
    const clipPath = container.querySelector('clipPath');
    expect(clipPath).toBeInTheDocument();
    const linePath = container.querySelector('path[fill="none"]');
    expect(linePath).toBeInTheDocument();
    expect(linePath).not.toHaveAttribute('pathLength');
    expect(linePath).not.toHaveAttribute('stroke-dasharray');
  });

  it('positions Y-axis tick labels at exact gridline percentages', () => {
    render(
      <AreaChart
        data={[{ label: 'A', value: 0 }, { label: 'B', value: 100 }]}
        series={testSeries}
        showYAxis
        valueFormatter={(v) => `${v}`}
        animate={false}
      />
    );
    const maxTick = screen.getByText('110');
    const midTick = screen.getByText('55');
    const zeroTick = screen.getByText('0');
    expect(maxTick).toHaveStyle({ top: '0%' });
    expect(midTick).toHaveStyle({ top: '50%' });
    expect(zeroTick).toHaveStyle({ top: '100%' });
    expect(maxTick).toHaveClass('-translate-y-1/2');
  });

  it('renders loading and emptyText states and supports keyboard navigation + onSelect', () => {
    const { container: loadContainer } = render(
      <AreaChart data={testData} series={testSeries} loading />
    );
    expect(loadContainer.querySelector('[data-loading="true"]')).toBeInTheDocument();

    render(<AreaChart data={[]} series={testSeries} emptyText="No metrics" />);
    expect(screen.getByText('No metrics')).toBeInTheDocument();

    const onSelect = vi.fn();
    const { container } = render(
      <AreaChart data={testData} series={testSeries} onSelect={onSelect} animate={false} />
    );
    const svg = container.querySelector('svg')!;
    fireEvent.keyDown(svg, { key: 'ArrowRight' });
    fireEvent.keyDown(svg, { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith(testData[0], 0);
  });
});
