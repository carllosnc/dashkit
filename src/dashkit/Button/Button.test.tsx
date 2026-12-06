import { render, screen } from '@testing-library/react';
import { Button } from './Button';
import { FiDownload } from 'react-icons/fi';

describe('Button', () => {
  it('renders the button with children', () => {
    render(<Button>Click Me</Button>);
    expect(screen.getByRole('button', { name: "Click Me" })).toBeInTheDocument();
  });

  it('renders a left icon when passed', () => {
    render(<Button leftIcon={<FiDownload data-testid="left-icon" />}>Download</Button>);
    expect(screen.getByTestId('left-icon')).toBeInTheDocument();
  });

  it('renders a right icon when passed', () => {
    render(<Button rightIcon={<FiDownload data-testid="right-icon" />}>Download</Button>);
    expect(screen.getByTestId('right-icon')).toBeInTheDocument();
  });

  it('applies standard variant by default', () => {
    render(<Button>Click Me</Button>);
    const button = screen.getByRole('button', { name: /click me/i });
    expect(button).toHaveClass('ds-primary-gradient');
  });

  it('applies outlined variant when passed', () => {
    render(<Button variant="outlined">Click Me</Button>);
    const button = screen.getByRole('button', { name: /click me/i });
    expect(button).toHaveClass('bg-card');
  });

  it('applies soft variant when passed', () => {
    render(<Button variant="soft">Click Me</Button>);
    const button = screen.getByRole('button', { name: /click me/i });
    expect(button).toHaveClass('bg-secondary');
  });

  it('applies ghost variant when passed', () => {
    render(<Button variant="ghost">Click Me</Button>);
    const button = screen.getByRole('button', { name: /click me/i });
    expect(button).toHaveClass('hover:bg-accent');
  });

  it('passes generic attributes to button element', () => {
    render(<Button disabled>Click Me</Button>);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
  });

  it('shows loading spinner and disables when loading state is enabled', () => {
    const { container } = render(<Button loading>Submit</Button>);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    expect(container.querySelector('svg.drop-shadow-sm')).toBeInTheDocument();
  });

  it('applies non-full rounded class when rounded is false', () => {
    const { rerender } = render(<Button rounded={false}>Click Me</Button>);
    let button = screen.getByRole('button');
    expect(button).toHaveClass('rounded-md');

    rerender(<Button>Click Me</Button>);
    button = screen.getByRole('button');
    expect(button).toHaveClass('ds-button-radius');
  });

  it('forwards props and disables links when asChild and disabled are set', () => {
    render(
      <Button asChild disabled data-testid="disabled-link">
        <a href="/delete">Delete</a>
      </Button>
    );
    const link = screen.getByTestId('disabled-link');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('tabindex', '-1');
  });

  it('applies softened dark-mode danger classes on outlined, soft, and ghost variants', () => {
    const { rerender } = render(
      <Button variant="outlined" color="danger">
        Delete
      </Button>
    );
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveClass(
      'dark:border-ds-danger-400/45',
      'dark:text-ds-danger-300'
    );

    rerender(
      <Button variant="soft" color="danger">
        Delete
      </Button>
    );
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveClass(
      'dark:bg-ds-danger-500/15',
      'dark:text-ds-danger-300'
    );

    rerender(
      <Button variant="ghost" color="danger">
        Delete
      </Button>
    );
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveClass(
      'dark:text-ds-danger-300'
    );
  });
});
