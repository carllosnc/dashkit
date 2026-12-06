import { useId, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { FiCalendar, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { cn } from '../utils/cn';
import { daysOfWeek, months } from '../DatePicker/useDatePicker';
import {
  isSameDay,
  useDateRangePicker,
  type DateRange,
  type DateRangePreset,
} from './useDateRangePicker';

export interface DateRangePickerProps {
  label?: string;
  description?: string;
  /** @default 'Select date range' */
  placeholder?: string;
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (range: DateRange) => void;
  presets?: DateRangePreset[];
  minDate?: Date;
  maxDate?: Date;
  /** Number of calendar months displayed side-by-side. @default 2 */
  numberOfMonths?: 1 | 2;
  /** BCP 47 locale tag used to format dates. @default 'en-US' */
  locale?: string;
  className?: string;
  disabled?: boolean;
}

/**
 * Prop-driven (`value`, `onChange`, `presets`) calendar popover for selecting a start and end date range.
 *
 * @example
 * ```tsx
 * <DateRangePicker
 *   label="Reporting Period"
 *   value={range}
 *   onChange={setRange}
 *   presets={createDefaultDateRangePresets()}
 * />
 * ```
 */
export function DateRangePicker({
  label,
  description,
  placeholder = 'Select date range',
  value,
  defaultValue,
  onChange,
  presets,
  minDate,
  maxDate,
  numberOfMonths = 2,
  locale = 'en-US',
  className,
  disabled,
}: DateRangePickerProps) {
  const {
    selectedRange,
    isOpen,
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
    setHoveredDate,
    isDateDisabled,
    handleDateSelect,
    handlePresetSelect,
    isInRange,
    formatRange,
  } = useDateRangePicker({
    value,
    defaultValue,
    onChange,
    minDate,
    maxDate,
    locale,
    disabled,
  });

  const triggerId = useId();
  const descriptionId = description ? `${triggerId}-description` : undefined;

  const calendarMonths = useMemo(() => {
    return Array.from({ length: numberOfMonths }, (_, offset) => {
      const monthDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + offset, 1);
      const year = monthDate.getFullYear();
      const month = monthDate.getMonth();
      const daysInMonth = new Date(year, month + 1, 0).getDate();
      const firstDay = new Date(year, month, 1).getDay();
      return {
        year,
        month,
        days: Array.from({ length: daysInMonth }, (_, i) => i + 1),
        emptyDays: Array.from({ length: firstDay }, (_, i) => i),
      };
    });
  }, [viewDate, numberOfMonths]);

  const formattedValue = formatRange(selectedRange);
  const today = new Date();

  return (
    <div data-slot="root" className="flex flex-col gap-1.5 w-full font-sans" ref={containerRef}>
      {label && (
        <label
          htmlFor={triggerId}
          data-slot="label"
          className="text-[13px] font-semibold text-foreground ml-1 tracking-tight"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <button
          id={triggerId}
          ref={buttonRef}
          data-slot="trigger"
          type="button"
          disabled={disabled}
          onClick={toggleOpen}
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-describedby={descriptionId}
          className={cn(
            'w-full px-4 h-9 text-sm bg-input-bg text-input-fg border border-input-border ds-input-surface ds-rounded outline-none transition-all duration-200 text-left flex items-center justify-between gap-2 focus-visible:border-input-focus focus-visible:ring-2 focus-visible:ring-input-focus/20 disabled:cursor-not-allowed disabled:opacity-50',
            className
          )}
        >
          <span className={cn('truncate tabular-nums', !formattedValue && 'text-muted-foreground')}>
            {formattedValue || placeholder}
          </span>
          <FiCalendar className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        </button>

        {isOpen &&
          triggerRect &&
          createPortal(
            <div
              ref={portalRef}
              {...portalThemeAttrs}
              data-slot="content"
              style={{
                position: 'fixed',
                top: position === 'bottom' ? triggerRect.bottom + 8 : triggerRect.top - 8,
                left: triggerRect.left,
                zIndex: 9999,
                transform: position === 'top' ? 'translateY(-100%)' : 'none',
              }}
            >
              <div
                role="dialog"
                aria-label="Date range calendar"
                className={cn(
                  'bg-popover text-popover-fg border border-popover-border ds-border-width ds-popover-shadow ds-rounded overflow-hidden flex flex-col sm:flex-row',
                  position === 'top' ? 'origin-bottom' : 'origin-top'
                )}
              >
                {presets && presets.length > 0 && (
                  <div
                    data-slot="presets"
                    className="flex sm:flex-col gap-1 p-3 border-b sm:border-b-0 sm:border-r border-border bg-muted/20 overflow-x-auto sm:w-40 shrink-0"
                  >
                    {presets.map((preset) => {
                      const isActive =
                        isSameDay(selectedRange.from, preset.range.from) &&
                        isSameDay(selectedRange.to, preset.range.to);
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => handlePresetSelect(preset)}
                          className={cn(
                            'px-2.5 py-1.5 text-xs font-medium rounded-md text-left whitespace-nowrap transition-colors cursor-pointer',
                            isActive
                              ? 'bg-primary text-primary-foreground'
                              : 'text-popover-fg hover:bg-popover-item'
                          )}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="p-4 flex flex-col sm:flex-row gap-6">
                  {calendarMonths.map((cal, calIndex) => (
                    <div key={`${cal.year}-${cal.month}`} className="w-[248px]">
                      <div className="flex items-center justify-between mb-4">
                        {calIndex === 0 ? (
                          <button
                            type="button"
                            onClick={prevMonth}
                            className="p-1.5 rounded-md transition-colors text-muted-foreground hover:bg-popover-item hover:text-popover-fg"
                            aria-label="Previous month"
                          >
                            <FiChevronLeft className="size-4" />
                          </button>
                        ) : (
                          <div className="size-7" aria-hidden="true" />
                        )}
                        <div className="text-sm font-bold tracking-tight text-popover-fg">
                          {months[cal.month]} {cal.year}
                        </div>
                        {calIndex === calendarMonths.length - 1 ? (
                          <button
                            type="button"
                            onClick={nextMonth}
                            className="p-1.5 rounded-md transition-colors text-muted-foreground hover:bg-popover-item hover:text-popover-fg"
                            aria-label="Next month"
                          >
                            <FiChevronRight className="size-4" />
                          </button>
                        ) : (
                          <div className="size-7" aria-hidden="true" />
                        )}
                      </div>

                      <div className="grid grid-cols-7 mb-2">
                        {daysOfWeek.map((day) => (
                          <div
                            key={day}
                            className="text-[10px] uppercase font-bold text-muted-foreground text-center"
                          >
                            {day}
                          </div>
                        ))}
                      </div>

                      <div className="grid grid-cols-7 gap-y-1">
                        {cal.emptyDays.map((i) => (
                          <div key={`empty-${i}`} />
                        ))}
                        {cal.days.map((day) => {
                          const cellDate = new Date(cal.year, cal.month, day);
                          const isStart = isSameDay(cellDate, selectedRange.from);
                          const isEnd = isSameDay(cellDate, selectedRange.to);
                          const isSelected = isStart || isEnd;
                          const inRange = isInRange(cellDate);
                          const isCurrentDay = isSameDay(cellDate, today);
                          const dayDisabled = isDateDisabled(cellDate);

                          return (
                            <button
                              key={day}
                              type="button"
                              disabled={dayDisabled}
                              onClick={() => handleDateSelect(cellDate)}
                              onMouseEnter={() => {
                                if (selectedRange.from && !selectedRange.to && !dayDisabled) {
                                  setHoveredDate(cellDate);
                                }
                              }}
                              aria-label={`${months[cal.month]} ${day}, ${cal.year}`}
                              aria-pressed={isSelected}
                              aria-current={isCurrentDay ? 'date' : undefined}
                              className={cn(
                                'size-8 text-xs tabular-nums flex items-center justify-center transition-colors font-medium text-popover-fg',
                                !isSelected && !inRange && !dayDisabled && 'rounded-lg hover:bg-popover-item',
                                inRange && !isSelected && 'bg-primary/12 text-foreground',
                                isSelected &&
                                  'rounded-lg ds-primary-gradient text-primary-foreground font-bold shadow-sm',
                                isCurrentDay &&
                                  !isSelected &&
                                  !inRange &&
                                  'rounded-lg text-foreground border border-border bg-muted',
                                dayDisabled && 'opacity-40 cursor-not-allowed'
                              )}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>,
            document.body
          )}
      </div>
      {description && (
        <p id={descriptionId} data-slot="description" className="text-xs text-muted-foreground ml-1">
          {description}
        </p>
      )}
    </div>
  );
}

DateRangePicker.displayName = 'DateRangePicker';
