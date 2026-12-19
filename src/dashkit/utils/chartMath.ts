import type * as React from 'react';

export const DEFAULT_CHART_COLORS = [
  'var(--color-chart-1)',
  'var(--color-chart-2)',
  'var(--color-chart-3)',
  'var(--color-chart-4)',
  'var(--color-chart-5)',
];

export const defaultChartFormatter = (value: number) => value.toLocaleString();

export function formatTickValue(val: number, range: number): number {
  if (val === 0) return 0;
  if (range >= 10) return Math.round(val);
  if (range >= 1) return Number(val.toFixed(1));
  return Number(val.toFixed(2));
}

export function getVisibleLabelIndices(total: number, maxLabels: number): number[] {
  if (total <= 0) return [];
  if (maxLabels <= 0 || total <= maxLabels) {
    return Array.from({ length: total }, (_, i) => i);
  }
  if (maxLabels === 1) return [0];
  const indices: number[] = [];
  for (let i = 0; i < maxLabels; i++) {
    const idx = Math.round((i * (total - 1)) / (maxLabels - 1));
    if (indices[indices.length - 1] !== idx) {
      indices.push(idx);
    }
  }
  return indices;
}

export function buildChartPath(
  points: { x: number; y: number }[],
  curve: 'linear' | 'smooth' = 'linear',
  svgHeight = 400
): string {
  const first = points[0];
  if (!first) return '';
  if (points.length === 1) return `M ${first.x} ${first.y}`;
  if (curve === 'linear' || points.length === 2) {
    return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  }

  const clampY = (y: number) => Math.max(0, Math.min(svgHeight, y));
  let path = `M ${first.x} ${first.y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    if (!p0 || !p1 || !p2 || !p3) continue;

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = clampY(p1.y + (p2.y - p0.y) / 6);
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = clampY(p2.y - (p3.y - p1.y) / 6);

    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return path;
}

export function clampTooltipX(
  rawX: number,
  rectWidth: number,
  tooltipEl: HTMLElement | null,
  minWidth = 140
): number {
  const measuredWidth = tooltipEl?.offsetWidth ?? 0;
  const tooltipWidth = Math.max(minWidth, measuredWidth);
  if (tooltipWidth + 16 >= rectWidth) {
    return rectWidth / 2;
  }
  return Math.max(
    tooltipWidth / 2 + 8,
    Math.min(rectWidth - tooltipWidth / 2 - 8, rawX)
  );
}

export function handleChartKeyDown(
  e: React.KeyboardEvent,
  total: number,
  hoveredIndex: number | null,
  onHover: (index: number | null) => void,
  onSelect?: (index: number) => void
) {
  if (total <= 0) return;

  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    e.preventDefault();
    const next = hoveredIndex === null ? 0 : Math.min(total - 1, hoveredIndex + 1);
    onHover(next);
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    e.preventDefault();
    const prev = hoveredIndex === null ? total - 1 : Math.max(0, hoveredIndex - 1);
    onHover(prev);
  } else if (e.key === 'Home') {
    e.preventDefault();
    onHover(0);
  } else if (e.key === 'End') {
    e.preventDefault();
    onHover(total - 1);
  } else if (e.key === 'Escape') {
    onHover(null);
  } else if ((e.key === 'Enter' || e.key === ' ') && hoveredIndex !== null && onSelect) {
    e.preventDefault();
    onSelect(hoveredIndex);
  }
}
