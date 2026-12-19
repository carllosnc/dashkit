import * as React from 'react';
import type { BarChartSeries } from './BarChart';
import { clampTooltipX, DEFAULT_CHART_COLORS } from '../utils/chartMath';

interface UseBarChartProps {
  data: Record<string, string | number>[];
  series: BarChartSeries[];
  barGap: number;
  maxBarWidth: number;
  stacked?: boolean;
}

export function useBarChart({
  data,
  series,
  barGap,
  maxBarWidth,
  stacked = false
}: UseBarChartProps) {
  const chartRef = React.useRef<SVGSVGElement>(null);
  const tooltipRef = React.useRef<HTMLDivElement>(null);
  const [hoveredIndex, setHoveredIndex] = React.useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = React.useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const validSeries = React.useMemo(() =>
    series.map((s, i) => ({
      ...s,
      color: s.color || DEFAULT_CHART_COLORS[i % DEFAULT_CHART_COLORS.length]
    })), [series]
  );

  const { minVal, maxVal } = React.useMemo(() => {
    if (!data || data.length === 0 || validSeries.length === 0) {
      return { minVal: 0, maxVal: 1 };
    }
    const rawValues = stacked
      ? data.map((d) =>
          validSeries.reduce((sum, s) => sum + (Number(d[s.key]) || 0), 0)
        )
      : data.flatMap((d) => validSeries.map((s) => Number(d[s.key]) || 0));

    const rawMax = Math.max(...rawValues, 0);
    const rawMin = Math.min(...rawValues, 0);
    if (rawMax === 0 && rawMin === 0) {
      return { minVal: 0, maxVal: 1 };
    }
    return {
      minVal: rawMin < 0 ? rawMin * 1.1 : 0,
      maxVal: rawMax > 0 ? rawMax * 1.1 : 0,
    };
  }, [data, validSeries, stacked]);

  const range = maxVal - minVal || 1;
  const width = 1000;
  const svgHeight = 400;
  const baselineY = svgHeight - ((0 - minVal) / range) * svgHeight;

  const groupWidth = data.length > 0 ? width / data.length : 0;
  const maxBarsContainerWidth = groupWidth * 0.8;
  const rawBarWidth = stacked
    ? maxBarsContainerWidth
    : validSeries.length > 0
      ? (maxBarsContainerWidth - (validSeries.length - 1) * barGap) / validSeries.length
      : 0;
  const barWidth = Math.max(0, Math.min(rawBarWidth, maxBarWidth));
  const barsContainerWidth = stacked
    ? barWidth
    : validSeries.length > 0
      ? validSeries.length * barWidth + (validSeries.length - 1) * barGap
      : 0;
  const groupPadding = (groupWidth - barsContainerWidth) / 2;

  const setTooltipForIndex = React.useCallback((index: number | null) => {
    setHoveredIndex(index);
    if (index === null) return;
    const svg = chartRef.current;
    if (!svg || data.length === 0 || groupWidth === 0) return;

    const rect = svg.getBoundingClientRect();
    if (rect.width === 0) return;

    const centerX = index * groupWidth + groupWidth / 2;
    const rawX = (centerX / width) * rect.width;

    const point = data[index];
    const groupMaxVal = point
      ? stacked
        ? validSeries.reduce((sum, s) => sum + (Number(point[s.key]) || 0), 0)
        : Math.max(...validSeries.map((s) => Number(point[s.key]) || 0), 0)
      : 0;
    const highestY = svgHeight - ((groupMaxVal - minVal) / range) * svgHeight;

    setTooltipPos({
      x: clampTooltipX(rawX, rect.width, tooltipRef.current),
      y: (highestY / svgHeight) * rect.height
    });
  }, [data, groupWidth, minVal, range, stacked, svgHeight, validSeries]);

  const updateHoverFromClientX = React.useCallback((clientX: number) => {
    const svg = chartRef.current;
    if (!svg || data.length === 0 || groupWidth === 0) return;

    const rect = svg.getBoundingClientRect();
    if (rect.width === 0) return;

    const x = clientX - rect.left;
    const normalizedX = (x / rect.width) * width;

    const index = Math.floor(normalizedX / groupWidth);
    const clampedIndex = Math.max(0, Math.min(data.length - 1, index));

    setTooltipForIndex(clampedIndex);
  }, [data.length, groupWidth, setTooltipForIndex]);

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
    setHoveredIndex: setTooltipForIndex,
    validSeries,
    minVal,
    maxVal,
    range,
    baselineY,
    width,
    svgHeight,
    groupWidth,
    groupPadding,
    barWidth,
    handleMouseMove,
    handleTouchMove,
    isNearTop
  };
}
