import { render, screen } from '@testing-library/react';
import {
  PageHeader,
  PageHeaderTitle,
  PageHeaderDescription,
  PageHeaderActions,
} from './PageHeader';

describe('PageHeader', () => {
  it('renders prop-driven title, description, breadcrumb, actions, and divider', () => {
    render(
      <PageHeader
        breadcrumb={<nav aria-label="Breadcrumb">Home / Analytics</nav>}
        title="Analytics"
        description="Real-time traffic and conversion metrics."
        actions={<button type="button">Export CSV</button>}
        divider
      />
    );

    const header = screen.getByRole('banner');
    expect(header).toHaveAttribute('data-slot', 'page-header');
    expect(header).toHaveClass('border-b', 'border-border');
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'Analytics' })).toHaveAttribute('data-slot', 'title');
    expect(screen.getByText('Real-time traffic and conversion metrics.')).toHaveAttribute('data-slot', 'description');
    expect(screen.getByRole('button', { name: 'Export CSV' }).parentElement).toHaveAttribute('data-slot', 'actions');
  });

  it('supports compound composition with PageHeaderTitle, PageHeaderDescription, and PageHeaderActions', () => {
    render(
      <PageHeader>
        <div className="flex items-center justify-between gap-4">
          <div>
            <PageHeaderTitle>Billing</PageHeaderTitle>
            <PageHeaderDescription>Manage plans and invoices.</PageHeaderDescription>
          </div>
          <PageHeaderActions>
            <button type="button">Upgrade</button>
          </PageHeaderActions>
        </div>
      </PageHeader>
    );

    const header = screen.getByRole('banner');
    expect(header).not.toHaveClass('border-b');
    expect(screen.getByRole('heading', { level: 1, name: 'Billing' })).toBeInTheDocument();
    expect(screen.getByText('Manage plans and invoices.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Upgrade' })).toBeInTheDocument();
  });
});
