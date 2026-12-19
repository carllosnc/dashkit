import * as React from 'react';
import { type LineChartSeries } from './LineChart';
import { buildChartPath, clampTooltipX } from '../utils/chartMath';

export interface UseLineChartProps {
  data: Record<string, string | number>[];
  series: LineChartSeries[];
  width?: number;
  svgHeight?: number;
}

export const buildLineChartPath = buildChartPath;

export function useLineChart({
  data,
  series,
  width = 1000,
  svgHeight = 400
}: UseLineChartProps) {
  const chartRef = React.useRef<SVGSVGElement>(null);
  const tooltipRef = React.useRef<HTMLDivElement>(null);
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = React.useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const { minVal, maxVal } = React.useMemo(() => {
    if (!data || data.length === 0 || !series || series.length === 0) {
      return { minVal: 0, maxVal: 1 };
    }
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
    setHoveredIndex: setTooltipForIndex,
    tooltipPos,
    allSeriesPoints,
    handleMouseMove,
    handleTouchMove,
    isNearTop,
    minVal,
    maxVal,
    baselineY,
    width,
    svgHeight
  };
}
