import * as React from 'react';
import { type LineChartSeries } from './LineChart';

export interface UseLineChartProps {
  data: Record<string, string | number>[];
  series: LineChartSeries[];
  width?: number;
  svgHeight?: number;
}

export function buildLineChartPath(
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

export function useLineChart({
  data,
  series,
  width = 1000,
  svgHeight = 400
}: UseLineChartProps) {
  const chartRef = React.useRef<SVGSVGElement>(null);
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = React.useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const maxVal = React.useMemo(() => {
    if (!data || data.length === 0 || !series || series.length === 0) return 1;
    const rawMax = Math.max(
      ...data.flatMap((d) => series.map((s) => Number(d[s.key]) || 0)),
      0
    );
    return rawMax === 0 ? 1 : rawMax * 1.1;
  }, [data, series]);

  const minVal = 0;
  const range = maxVal - minVal || 1;

  const allSeriesPoints = React.useMemo(() => {
    if (!data || data.length === 0 || !series || series.length === 0) return [];
    return series.map((s) => ({
      ...s,
      points: data.map((d, i) => {
        const value = Number(d[s.key]) || 0;
        const x = data.length === 1 ? width / 2 : (i / (data.length - 1)) * width;
        const y = svgHeight - ((value - minVal) / range) * svgHeight;
        return { x, y, value };
      })
    }));
  }, [data, series, width, svgHeight, range, minVal]);

  const updateHoverFromClientX = React.useCallback((clientX: number) => {
    const svg = chartRef.current;
    if (!svg || data.length === 0) return;

    const rect = svg.getBoundingClientRect();
    if (rect.width === 0) return;

    const x = clientX - rect.left;
    const clampedIndex =
      data.length === 1
        ? 0
        : Math.max(
            0,
            Math.min(
              data.length - 1,
              Math.round((x / rect.width) * (data.length - 1))
            )
          );

    setHoveredIndex(clampedIndex);

    const highestY = Math.min(
      ...allSeriesPoints.map((s) => s.points[clampedIndex]?.y ?? svgHeight)
    );

    const tooltipWidth = 140;
    const rawX =
      data.length === 1
        ? rect.width / 2
        : (clampedIndex / (data.length - 1)) * rect.width;
    const clampedX = Math.max(
      tooltipWidth / 2 + 8,
      Math.min(rect.width - tooltipWidth / 2 - 8, rawX)
    );

    setTooltipPos({
      x: clampedX,
      y: (highestY / svgHeight) * rect.height
    });
  }, [allSeriesPoints, data.length, svgHeight]);

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    updateHoverFromClientX(e.clientX);
  };

  const handleTouchMove = (e: React.TouchEvent<SVGSVGElement>) => {
    const touch = e.touches[0];
    if (touch) {
      updateHoverFromClientX(touch.clientX);
    }
  };

  const isNearTop = tooltipPos.y < 100;

  return {
    chartRef,
    hoveredIndex,
    setHoveredIndex,
    tooltipPos,
    allSeriesPoints,
    handleMouseMove,
    handleTouchMove,
    isNearTop,
    maxVal,
    width,
    svgHeight
  };
}
