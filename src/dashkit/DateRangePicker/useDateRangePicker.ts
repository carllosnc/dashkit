import { useState, useRef, useEffect, useCallback } from 'react';
import { getPortalThemeAttrs, type PortalThemeAttrs } from '../utils/portalTheme';

export interface DateRange {
  from: Date | null;
  to: Date | null;
}

export interface DateRangePreset {
  label: string;
  range: {
    from: Date;
    to: Date;
  };
}

export function createDefaultDateRangePresets(referenceDate = new Date()): DateRangePreset[] {
  const end = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());
  const daysAgo = (days: number) =>
    new Date(end.getFullYear(), end.getMonth(), end.getDate() - days);

  return [
    { label: 'Today', range: { from: end, to: end } },
    { label: 'Last 7 days', range: { from: daysAgo(6), to: end } },
    { label: 'Last 30 days', range: { from: daysAgo(29), to: end } },
    { label: 'Last 90 days', range: { from: daysAgo(89), to: end } },
  ];
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function isSameDay(a: Date | null | undefined, b: Date | null | undefined): boolean {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export interface UseDateRangePickerProps {
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (range: DateRange) => void;
  minDate?: Date;
  maxDate?: Date;
  locale?: string;
  disabled?: boolean;
}

export function useDateRangePicker({
  value,
  defaultValue,
  onChange,
  minDate,
  maxDate,
  locale = 'en-US',
  disabled,
}: UseDateRangePickerProps) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState<DateRange>(
    defaultValue ?? { from: null, to: null }
  );
  const selectedRange = isControlled ? value : internalValue;

  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState<Date>(
    selectedRange.from ?? new Date()
  );
  const [hoveredDate, setHoveredDate] = useState<Date | null>(null);
  const [triggerRect, setTriggerRect] = useState<DOMRect | null>(null);
  const [portalThemeAttrs, setPortalThemeAttrs] = useState<PortalThemeAttrs>({});
  const [position, setPosition] = useState<'bottom' | 'top'>('bottom');

  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);

  const updateRange = useCallback(
    (next: DateRange) => {
      if (!isControlled) {
        setInternalValue(next);
      }
      onChange?.(next);
    },
    [isControlled, onChange]
  );

  const toggleOpen = () => {
    if (disabled) return;

    if (!isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const spaceBelow = viewportHeight - rect.bottom;
      const pickerHeight = 360;

      if (spaceBelow < pickerHeight && rect.top > pickerHeight) {
        setPosition('top');
      } else {
        setPosition('bottom');
      }
      setTriggerRect(rect);
      setPortalThemeAttrs(getPortalThemeAttrs(buttonRef.current));
    }
    setIsOpen((prev) => !prev);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const menu = portalRef.current;
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node) &&
        (!menu || !menu.contains(event.target as Node))
      ) {
        setIsOpen(false);
      }
    };

    const handleScroll = () => {
      if (isOpen) setIsOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
      window.addEventListener('scroll', handleScroll, true);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [isOpen]);

  const prevMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  const isDateDisabled = useCallback(
    (date: Date) => {
      const d = startOfDay(date).getTime();
      if (minDate && d < startOfDay(minDate).getTime()) return true;
      if (maxDate && d > startOfDay(maxDate).getTime()) return true;
      return false;
    },
    [minDate, maxDate]
  );

  const handleDateSelect = (date: Date) => {
    if (isDateDisabled(date)) return;
    const normalized = startOfDay(date);

    if (!selectedRange.from || (selectedRange.from && selectedRange.to)) {
      updateRange({ from: normalized, to: null });
      setHoveredDate(null);
      return;
    }

    const fromTime = startOfDay(selectedRange.from).getTime();
    const clickedTime = normalized.getTime();
    if (clickedTime < fromTime) {
      updateRange({ from: normalized, to: startOfDay(selectedRange.from) });
    } else {
      updateRange({ from: startOfDay(selectedRange.from), to: normalized });
    }
    setHoveredDate(null);
    setIsOpen(false);
  };

  const handlePresetSelect = (preset: DateRangePreset) => {
    const next = {
      from: startOfDay(preset.range.from),
      to: startOfDay(preset.range.to),
    };
    updateRange(next);
    setViewDate(next.from);
    setHoveredDate(null);
    setIsOpen(false);
  };

  const isInRange = (date: Date) => {
    if (!selectedRange.from) return false;
    const end = selectedRange.to ?? hoveredDate;
    if (!end) return false;

    const target = startOfDay(date).getTime();
    const start = startOfDay(selectedRange.from).getTime();
    const finish = startOfDay(end).getTime();
    const min = Math.min(start, finish);
    const max = Math.max(start, finish);
    return target > min && target < max;
  };

  const formatDate = useCallback(
    (date: Date) =>
      date.toLocaleDateString(locale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
    [locale]
  );

  const formatRange = useCallback(
    (range: DateRange) => {
      if (!range.from) return '';
      if (!range.to) return formatDate(range.from);
      if (isSameDay(range.from, range.to)) return formatDate(range.from);
      return `${formatDate(range.from)} – ${formatDate(range.to)}`;
    },
    [formatDate]
  );

  return {
    selectedRange,
    isOpen,
    setIsOpen,
    triggerRect,
    portalThemeAttrs,
    position,
    containerRef,
    buttonRef,
    portalRef,
    toggleOpen,
    viewDate,
    prevMonth,
    nextMonth,
    hoveredDate,
    setHoveredDate,
    isDateDisabled,
    handleDateSelect,
    handlePresetSelect,
    isInRange,
    formatDate,
    formatRange,
  };
}
