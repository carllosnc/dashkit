import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DateRangePicker } from './DateRangePicker';
import { createDefaultDateRangePresets } from './useDateRangePicker';

describe('DateRangePicker', () => {
  it('renders label, placeholder, and description', () => {
    render(
      <DateRangePicker
        label="Reporting period"
        placeholder="Pick a range"
        description="Includes both start and end dates"
      />
    );
    expect(screen.getByText('Reporting period')).toBeInTheDocument();
    expect(screen.getByText('Pick a range')).toBeInTheDocument();
    expect(screen.getByText('Includes both start and end dates')).toBeInTheDocument();
  });

  it('selects a start and end date across clicks and calls onChange', () => {
    const onChange = vi.fn();
    render(
      <DateRangePicker
        defaultValue={{ from: new Date(2026, 5, 1), to: null }}
        onChange={onChange}
        numberOfMonths={1}
      />
    );

    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'June 10, 2026' }));
    expect(onChange).toHaveBeenCalledTimes(1);
    const range = onChange.mock.calls[0]![0];
    expect(range.from).toEqual(new Date(2026, 5, 1));
    expect(range.to).toEqual(new Date(2026, 5, 10));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('applies a preset range and updates the formatted trigger', () => {
    const presets = createDefaultDateRangePresets(new Date(2026, 5, 15));
    const onChange = vi.fn();
    render(
      <DateRangePicker
        presets={presets}
        onChange={onChange}
      />
    );

    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByRole('button', { name: 'Last 7 days' }));

    expect(onChange).toHaveBeenCalledWith({
      from: new Date(2026, 5, 9),
      to: new Date(2026, 5, 15),
    });
    expect(screen.getByText(/Jun 9, 2026\s+–\s+Jun 15, 2026/)).toBeInTheDocument();
  });

  it('respects minDate and maxDate constraints', () => {
    render(
      <DateRangePicker
        defaultValue={{ from: new Date(2026, 5, 10), to: new Date(2026, 5, 12) }}
        minDate={new Date(2026, 5, 5)}
        maxDate={new Date(2026, 5, 20)}
        numberOfMonths={1}
      />
    );

    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button', { name: 'June 4, 2026' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'June 21, 2026' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'June 15, 2026' })).not.toBeDisabled();
  });

  it('renders two months side-by-side when numberOfMonths is 2', () => {
    render(
      <DateRangePicker
        defaultValue={{ from: new Date(2026, 5, 1), to: new Date(2026, 5, 5) }}
        numberOfMonths={2}
      />
    );

    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByText('June 2026')).toBeInTheDocument();
    expect(screen.getByText('July 2026')).toBeInTheDocument();
  });

  it('does not open when disabled', () => {
    render(<DateRangePicker disabled placeholder="Locked" />);
    const trigger = screen.getByRole('button');
    expect(trigger).toBeDisabled();
    fireEvent.click(trigger);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
