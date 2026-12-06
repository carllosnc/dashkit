import { render, screen } from '@testing-library/react';
import { StatsCard } from './StatsCard';
import { describe, it, expect } from 'vitest';

describe('StatsCard', () => {
  it('renders title and formatted value', () => {
    const { container } = render(<StatsCard title="Total Revenue" value={54200} prefix="$" />);
    expect(screen.getByText('Total Revenue')).toBeInTheDocument();
    expect(container.textContent).toContain('$54,200');
  });

  it('renders trend badge and label', () => {
    render(
      <StatsCard
        title="Active Users"
        value={1200}
        trend={12.5}
        trendLabel="vs last month"
        status="success"
      />
    );
    expect(screen.getByText('+12.5%')).toBeInTheDocument();
    expect(screen.getByText('vs last month')).toBeInTheDocument();
  });

  it('renders description and icon', () => {
    render(
      <StatsCard
        title="Conversion Rate"
        value={3.2}
        suffix="%"
        description="Average this quarter"
        icon={<span data-testid="stats-icon">Icon</span>}
      />
    );
    expect(screen.getByText('Average this quarter')).toBeInTheDocument();
    const iconEl = screen.getByTestId('stats-icon');
    expect(iconEl).toBeInTheDocument();
    expect(iconEl.parentElement).toHaveClass('flex', 'items-center');
  });

  it('renders chart sparkline with smooth cubic bezier path and non-scaling stroke', () => {
    const { container } = render(
      <StatsCard
        title="Visits"
        value={890}
        chart={{ data: [10, 20, 15, 30, 25, 40] }}
      />
    );
    const svg = container.querySelector('svg');
    expect(svg).toBeInTheDocument();
    const paths = svg?.querySelectorAll('path');
    expect(paths?.length).toBe(2);
    const strokePath = paths?.[1];
    expect(strokePath).toHaveAttribute('vector-effect', 'non-scaling-stroke');
    expect(strokePath).toHaveAttribute('stroke-width', '1.75');
    expect(strokePath?.getAttribute('d')).toContain(' C ');
    expect(strokePath).not.toHaveAttribute('pathLength');
    expect(strokePath).not.toHaveAttribute('stroke-dasharray');
    expect(svg?.querySelector('clipPath')).not.toBeInTheDocument();
  });

  it('animates sparkline stroke via clipPath instead of pathLength when animate is true', () => {
    const { container } = render(
      <StatsCard
        title="Visits"
        value={890}
        animate
        chart={{ data: [10, 20, 15, 30, 25, 40] }}
      />
    );
    const svg = container.querySelector('svg');
    const clipPath = svg?.querySelector('clipPath');
    expect(clipPath).toBeInTheDocument();
    const strokePath = svg?.querySelector('path[fill="none"]');
    expect(strokePath).toBeInTheDocument();
    expect(strokePath).toHaveAttribute('clip-path', `url(#${clipPath?.getAttribute('id')})`);
    expect(strokePath).not.toHaveAttribute('pathLength');
    expect(strokePath).not.toHaveAttribute('stroke-dasharray');
  });

  it('does not render invalid SVG path when chart.data is empty', () => {
    const { container } = render(
      <StatsCard title="Empty Chart" value={100} chart={{ data: [] }} />
    );
    expect(container.querySelector('svg')).not.toBeInTheDocument();
  });

  it('renders skeleton placeholders and preserves title when loading is true', () => {
    render(<StatsCard title="Revenue" loading />);
    expect(screen.getByText('Revenue')).toBeInTheDocument();
    expect(document.querySelector('[data-slot="stats-card"]')).toHaveAttribute('aria-busy', 'true');
    expect(document.querySelector('[data-slot="stats-card-skeleton"]')).toBeInTheDocument();
  });
});
