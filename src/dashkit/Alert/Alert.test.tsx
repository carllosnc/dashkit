import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { Alert, AlertTitle, AlertDescription } from './Alert';

describe('Alert', () => {
  it('renders prop-driven title, description, and default status role for info/success', () => {
    render(
      <Alert
        color="info"
        title="Scheduled maintenance"
        description="Read-only mode starts at 02:00 UTC."
      />
    );

    const alert = screen.getByRole('status');
    expect(alert).toHaveAttribute('data-slot', 'alert');
    expect(alert).toHaveAttribute('data-color', 'info');
    expect(screen.getByText('Scheduled maintenance')).toBeInTheDocument();
    expect(screen.getByText('Read-only mode starts at 02:00 UTC.')).toBeInTheDocument();
  });

  it('uses role="alert" automatically for warning and danger colors', () => {
    const { rerender } = render(
      <Alert color="warning" title="Rate limit approaching" />
    );
    expect(screen.getByRole('alert')).toHaveAttribute('data-color', 'warning');

    rerender(<Alert color="danger" title="API key revoked" />);
    expect(screen.getByRole('alert')).toHaveAttribute('data-color', 'danger');
  });

  it('supports compound AlertTitle and AlertDescription children', () => {
    render(
      <Alert color="success" variant="outlined">
        <AlertTitle>Deployment live</AlertTitle>
        <AlertDescription>All edge regions are healthy.</AlertDescription>
      </Alert>
    );

    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('data-variant', 'outlined');
    expect(status).toHaveClass('bg-card');
    expect(screen.getByText('Deployment live')).toHaveAttribute('data-slot', 'alert-title');
    expect(screen.getByText('All edge regions are healthy.')).toHaveAttribute('data-slot', 'alert-description');
  });

  it('supports hiding the icon and rendering an action slot', () => {
    render(
      <Alert
        color="neutral"
        icon={false}
        title="No icon"
        action={<button type="button">Retry</button>}
      />
    );

    const alert = screen.getByRole('status');
    expect(alert.querySelector('[data-slot="alert-icon"]')).toBeNull();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });

  it('dismisses the alert and invokes onDismiss when dismissible', () => {
    const onDismiss = vi.fn();
    render(
      <Alert
        color="danger"
        title="Connection failed"
        dismissible
        onDismiss={onDismiss}
      />
    );

    const dismissBtn = screen.getByRole('button', { name: /dismiss alert/i });
    fireEvent.click(dismissBtn);

    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
