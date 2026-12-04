import { createRef } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Select } from './Select';

const options = [
  { value: '1', label: 'Option 1' },
  { value: '2', label: 'Option 2' },
];

describe('Select', () => {
  it('renders with label and placeholder', () => {
    render(<Select label="My Select" placeholder="Select something" options={options} />);
    expect(screen.getByText(/My Select/i)).toBeInTheDocument();
    expect(screen.getByText(/Select something/i)).toBeInTheDocument();
  });

  it('opens dropdown when clicked', () => {
    render(<Select options={options} />);
    const trigger = screen.getByRole('button');
    
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    fireEvent.click(trigger);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getByText('Option 1')).toBeInTheDocument();
  });

  it('calls onChange and closes when an option is selected', () => {
    const handleChange = vitest.fn();
    render(<Select options={options} onChange={handleChange} />);
    
    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByText('Option 2'));
    
    expect(handleChange).toHaveBeenCalledWith('2');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('displays the selected option label', () => {
    render(<Select options={options} value="1" />);
    expect(screen.getByText('Option 1')).toBeInTheDocument();
    expect(screen.queryByText('Select an option')).not.toBeInTheDocument();
  });

  it('is disabled when disabled prop is true', () => {
    render(<Select options={options} disabled />);
    const trigger = screen.getByRole('button');
    expect(trigger).toBeDisabled();
    
    fireEvent.click(trigger);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('applies size modifiers correctly', () => {
    const { container, rerender } = render(<Select options={options} size="sm" />);
    expect(container.firstChild).toHaveAttribute('data-size', 'sm');

    rerender(<Select options={options} size="lg" />);
    expect(container.firstChild).toHaveAttribute('data-size', 'lg');

    rerender(<Select options={options} />);
    expect(container.firstChild).toHaveAttribute('data-size', 'md');
  });

  it('renders error message and applies error styles', () => {
    render(<Select options={options} error="Please select a value" />);
    const errorEl = screen.getByRole('alert');
    expect(errorEl).toHaveTextContent('Please select a value');
    const trigger = screen.getByRole('button');
    expect(trigger).toHaveAttribute('aria-invalid', 'true');
    expect(trigger).toHaveAttribute('aria-describedby', errorEl.id);
    expect(trigger).toHaveClass('border-ds-danger-500/50');
  });

  it('forwards ref and native button attributes and sets type="button" on options', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Select ref={ref} id="country-select" name="country" options={options} />);
    const trigger = screen.getByRole('button');
    expect(ref.current).toBe(trigger);
    expect(trigger).toHaveAttribute('id', 'country-select');
    expect(trigger).toHaveAttribute('name', 'country');

    fireEvent.click(trigger);
    const optionButtons = screen.getAllByRole('option');
    for (const option of optionButtons) {
      expect(option).toHaveAttribute('type', 'button');
    }
  });

  it('inherits scoped theme attributes from trigger ancestors in the portaled listbox', () => {
    render(
      <div data-primary="emerald" data-base="slate">
        <Select options={options} />
      </div>
    );
    fireEvent.click(screen.getByRole('button'));
    const listbox = screen.getByRole('listbox');
    expect(listbox).toHaveAttribute('data-primary', 'emerald');
    expect(listbox).toHaveAttribute('data-base', 'slate');
  });
});
