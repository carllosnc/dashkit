import * as React from 'react';
import { buildChartPath, clampTooltipX } from '../utils/chartMath';

export interface AreaChartSeries {
  key: string;
  label: string;
  color?: string;
  strokeDasharray?: string;
  strokeWidth?: number;
  fillOpacity?: number;
}

export interface UseAreaChartProps {
  data: Record<string, string | number>[];
  series: AreaChartSeries[];
  width?: number;
  svgHeight?: number;
  defaultColors?: string[];
}

export const buildAreaLinePath = buildChartPath;

export function useAreaChart({
  data,
  series,
  width = 1000,
  svgHeight = 400,
  defaultColors = []
}: UseAreaChartProps) {
  const chartRef = React.useRef<SVGSVGElement>(null);
  const tooltipRef = React.useRef<HTMLDivElement>(null);
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = React.useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const { minVal, maxVal } = React.useMemo(() => {
    const values = data.flatMap((d) => series.map((s) => Number(d[s.key]) || 0));
    const rawMax = Math.max(...values, 0);
    const rawMin = Math.min(...values, 0);
    if (rawMax === 0 && rawMin === 0) {
      return { minVal: 0, maxVal: 1 };
    }
    return {
      minVal: rawMin < 0 ? rawMin * 1.1 : 0,
      maxVal: rawMax > 0 ? rawMax * 1.1 : 0,
    };
  }, [data, series]);

  const range = maxVal - minVal || 1;
  const baselineY = svgHeight - ((0 - minVal) / range) * svgHeight;

  const getSeriesPoints = React.useCallback((seriesKey: string) => {
    return data.map((d, i) => {
      const value = Number(d[seriesKey]) || 0;
      const x = data.length === 1 ? width / 2 : (i / (data.length - 1)) * width;
      const y = svgHeight - ((value - minVal) / range) * svgHeight;
      return { x, y, value };
    });
  }, [data, width, svgHeight, range, minVal]);

  const allSeriesPoints = React.useMemo(() => {
    return series.map((s, i) => ({
      ...s,
      color: s.color || defaultColors[i % defaultColors.length] || 'var(--color-primary)',
      fillOpacity: s.fillOpacity ?? 0.2,
      strokeWidth: s.strokeWidth ?? 2,
      strokeDasharray: s.strokeDasharray,
      points: getSeriesPoints(s.key)
    }));
  }, [series, defaultColors, getSeriesPoints]);

  const setTooltipForIndex = React.useCallback((index: number | null) => {
    setHoveredIndex(index);
    if (index === null) return;
    const svg = chartRef.current;
    if (!svg || data.length === 0) return;

    const rect = svg.getBoundingClientRect();
    if (rect.width === 0) return;

    const highestY = Math.min(
      ...allSeriesPoints.map((s) => s.points[index]?.y ?? svgHeight)
    );
    const rawX =
      data.length === 1
        ? rect.width / 2
        : (index / (data.length - 1)) * rect.width;

    setTooltipPos({
      x: clampTooltipX(rawX, rect.width, tooltipRef.current),
      y: (highestY / svgHeight) * rect.height
    });
  }, [allSeriesPoints, data.length, svgHeight]);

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

    setTooltipForIndex(clampedIndex);
  }, [data.length, setTooltipForIndex]);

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
    tooltipRef,
    hoveredIndex,
    tooltipPos,
    allSeriesPoints,
    handleMouseMove,
    handleTouchMove,
    setHoveredIndex: setTooltipForIndex,
    isNearTop,
    minVal,
    maxVal,
    baselineY,
    width,
    svgHeight
  };
}
