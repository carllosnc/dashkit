import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('renders title, description, icon, and action slot with default variant', () => {
    const onCreate = vi.fn();
    render(
      <EmptyState
        icon={<span data-testid="empty-icon">I</span>}
        title="No projects yet"
        description="Create your first workspace to begin."
        action={<button type="button" onClick={onCreate}>New Project</button>}
      />
    );

    const root = screen.getByText('No projects yet').closest('[data-slot="empty-state"]');
    expect(root).toHaveAttribute('data-variant', 'default');
    expect(root).toHaveClass('bg-card', 'border-border');
    expect(screen.getByTestId('empty-icon')).toBeInTheDocument();
    expect(screen.getByText('Create your first workspace to begin.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'New Project' }));
    expect(onCreate).toHaveBeenCalledTimes(1);
  });

  it('applies dashed variant styling', () => {
    render(<EmptyState variant="dashed" title="No results" />);

    const root = screen.getByText('No results').closest('[data-slot="empty-state"]');
    expect(root).toHaveAttribute('data-variant', 'dashed');
    expect(root).toHaveClass('border-dashed');
  });

  it('applies compact variant styling and supports children for actions', () => {
    render(
      <EmptyState variant="compact" title="No recent events">
        <a href="/docs">View setup guide</a>
      </EmptyState>
    );

    const root = screen.getByText('No recent events').closest('[data-slot="empty-state"]');
    expect(root).toHaveAttribute('data-variant', 'compact');
    expect(root).toHaveClass('py-8');
    expect(screen.getByRole('link', { name: 'View setup guide' })).toBeInTheDocument();
  });
});
