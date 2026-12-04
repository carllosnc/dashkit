import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { AlertDialog } from './AlertDialog';

describe('AlertDialog', () => {
  it('renders role="alertdialog" with aria-labelledby and aria-describedby when open', () => {
    render(
      <AlertDialog
        open={true}
        onOpenChange={vi.fn()}
        intent="danger"
        title="Delete project?"
        description="This action cannot be undone."
        confirmLabel="Delete"
        onConfirm={vi.fn()}
      />
    );

    const dialog = screen.getByRole('alertdialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('data-intent', 'danger');

    const title = screen.getByText('Delete project?');
    const description = screen.getByText('This action cannot be undone.');
    expect(dialog).toHaveAttribute('aria-labelledby', title.id);
    expect(dialog).toHaveAttribute('aria-describedby', description.id);
  });

  it('focuses Cancel by default and invokes onOpenChange(false) when cancelled', async () => {
    const onOpenChange = vi.fn();
    render(
      <AlertDialog
        open={true}
        onOpenChange={onOpenChange}
        intent="danger"
        title="Revoke key?"
        onConfirm={vi.fn()}
      />
    );

    const cancelBtn = screen.getByRole('button', { name: 'Cancel' });
    await waitFor(() => {
      expect(cancelBtn).toHaveFocus();
    });

    fireEvent.click(cancelBtn);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('locks backdrop click by default and allows closing when closeOnBackdrop is true', () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <AlertDialog
        open={true}
        onOpenChange={onOpenChange}
        title="Delete workspace?"
        onConfirm={vi.fn()}
      />
    );

    fireEvent.click(screen.getByTestId('backdrop-overlay'));
    expect(onOpenChange).not.toHaveBeenCalled();

    rerender(
      <AlertDialog
        open={true}
        onOpenChange={onOpenChange}
        title="Delete workspace?"
        closeOnBackdrop={true}
        onConfirm={vi.fn()}
      />
    );

    fireEvent.click(screen.getByTestId('backdrop-overlay'));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('invokes onConfirm and blocks dismissal while loading', () => {
    const onOpenChange = vi.fn();
    const onConfirm = vi.fn();

    const { rerender } = render(
      <AlertDialog
        open={true}
        onOpenChange={onOpenChange}
        title="Confirm action"
        confirmLabel="Proceed"
        onConfirm={onConfirm}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Proceed' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);

    rerender(
      <AlertDialog
        open={true}
        onOpenChange={onOpenChange}
        title="Confirm action"
        confirmLabel="Proceed"
        loading={true}
        onConfirm={onConfirm}
      />
    );

    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
