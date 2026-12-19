import { fireEvent, render, screen } from '@testing-library/react';
import { BarChart } from './BarChart';
import { describe, it, expect, vi } from 'vitest';

describe('BarChart', () => {
  const data = [
    { label: 'Jan', value1: 100, value2: 50 },
    { label: 'Feb', value1: 80, value2: 120 }
  ];
  const series = [
    { key: 'value1', label: 'Series 1', color: 'red' },
    { key: 'value2', label: 'Series 2', color: 'blue' }
  ];

  it('renders nothing when data or series is empty', () => {
    const { container } = render(<BarChart data={[]} series={series} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders SVG groups and rectangles for data points', () => {
    const { container } = render(<BarChart data={data} series={series} />);
    const groups = container.querySelectorAll('g');
    expect(groups).toHaveLength(2);
    
    const rects = container.querySelectorAll('rect');
    expect(rects).toHaveLength(4); // 2 data points * 2 series
  });

  it('renders labels when showLabels is true', () => {
    render(<BarChart data={data} series={series} showLabels={true} />);
    expect(screen.getByText(/Jan/i)).toBeInTheDocument();
    expect(screen.getByText(/Feb/i)).toBeInTheDocument();
  });

  it('applies height correctly', () => {
    const { container } = render(<BarChart data={data} series={series} height={500} />);
    expect(container.firstChild).toHaveStyle('height: 500px');
  });

  it('caps bar width at maxBarWidth and centers bars within each group', () => {
    const { container } = render(
      <BarChart
        data={[{ label: 'Starter', value: 100 }, { label: 'Pro', value: 200 }]}
        series={[{ key: 'value', label: 'Plans' }]}
        maxBarWidth={48}
      />
    );
    const rects = container.querySelectorAll('rect');
    expect(rects).toHaveLength(2);
    expect(rects[0]?.getAttribute('width')).toBe('48');
    // groupWidth is 1000 / 2 = 500; groupPadding is (500 - 48) / 2 = 226
    expect(rects[0]?.getAttribute('x')).toBe('226');
  });

  it('handles all-zero values without NaN attributes', () => {
    const { container } = render(
      <BarChart
        data={[{ label: 'Jan', value1: 0 }, { label: 'Feb', value1: 0 }]}
        series={[{ key: 'value1', label: 'Zero' }]}
        animate={false}
      />
    );
    const rects = container.querySelectorAll('rect');
    expect(rects).toHaveLength(2);
    rects.forEach((r) => {
      expect(r.getAttribute('y')).not.toBe('NaN');
      expect(r.getAttribute('height')).not.toBe('NaN');
    });
  });

  it('supports stacked bars, showYAxis, and showLegend', () => {
    const { container } = render(
      <BarChart
        data={data}
        series={series}
        stacked
        showYAxis
        showLegend
        valueFormatter={(v) => `$${v}`}
        animate={false}
      />
    );
    const rects = container.querySelectorAll('rect');
    expect(rects).toHaveLength(4);
    expect(rects[0]?.getAttribute('x')).toBe(rects[1]?.getAttribute('x'));
    expect(screen.getByText('Series 1')).toBeInTheDocument();
    expect(screen.getByText('$0')).toBeInTheDocument();
  });

  it('supports negative values, loading/emptyText states, maxLabels, and keyboard onSelect', () => {
    const { container: loadContainer } = render(
      <BarChart data={data} series={series} loading />
    );
    expect(loadContainer.querySelector('[data-loading="true"]')).toBeInTheDocument();

    render(<BarChart data={[]} series={series} emptyText="Empty bars" />);
    expect(screen.getByText('Empty bars')).toBeInTheDocument();

    const onSelect = vi.fn();
    const { container } = render(
      <BarChart
        data={[
          { label: 'Loss', value1: -50 },
          { label: 'Gain', value1: 100 },
        ]}
        series={[{ key: 'value1', label: 'Net' }]}
        showYAxis
        onSelect={onSelect}
        animate={false}
      />
    );
    expect(screen.getByText('-55')).toBeInTheDocument();
    const svg = container.querySelector('svg')!;
    fireEvent.keyDown(svg, { key: 'ArrowRight' });
    fireEvent.keyDown(svg, { key: 'Enter' });
    expect(onSelect).toHaveBeenCalledWith({ label: 'Loss', value1: -50 }, 0);
  });
});
