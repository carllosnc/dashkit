import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import {
  Sidebar,
  SidebarHeader,
  SidebarFooter,
  SidebarSection,
  SidebarItem,
  SidebarSubList,
  SidebarSubItem,
  SidebarContent,
  SidebarTrigger,
  SidebarProvider,
} from './Sidebar';
import { useSidebar } from './SidebarContext';
import { FiLayout } from 'react-icons/fi';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

describe('Sidebar', () => {
  it('renders the sidebar children correctly', () => {
    render(
      <Sidebar>
        <SidebarHeader>My App</SidebarHeader>
        <SidebarSection title="General">
          <SidebarItem>Home</SidebarItem>
        </SidebarSection>
        <SidebarFooter>Logout</SidebarFooter>
      </Sidebar>
    );

    expect(screen.getByText('My App')).toBeInTheDocument();
    expect(screen.getByText('General')).toBeInTheDocument();
    expect(screen.getByText('Home')).toBeInTheDocument();
    expect(screen.getByText('Logout')).toBeInTheDocument();
  });

  it('renders an icon in SidebarItem', () => {
    render(
      <Sidebar>
        <SidebarItem icon={<FiLayout data-testid="sidebar-icon" />}>
          Dashboard
        </SidebarItem>
      </Sidebar>
    );
    expect(screen.getByTestId('sidebar-icon')).toBeInTheDocument();
  });

  it('applies active styles to SidebarItem', () => {
    render(
      <Sidebar>
        <SidebarItem active>
          Active Item
        </SidebarItem>
      </Sidebar>
    );
    const button = screen.getByRole('button', { name: /active item/i });
    expect(button).toHaveClass('bg-secondary/80');
    expect(button).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('Active Item')).toHaveAttribute('title', 'Active Item');
  });

  it('triggers onClick when an item is clicked', () => {
    const handleClick = vi.fn();
    render(
      <Sidebar>
        <SidebarItem onClick={handleClick}>
          Click me
        </SidebarItem>
      </Sidebar>
    );
    fireEvent.click(screen.getByText('Click me'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('sets aria-expanded and toggles desktop state via SidebarTrigger', () => {
    render(
      <SidebarProvider defaultOpen={true}>
        <SidebarTrigger />
        <Sidebar>
          <div>Content</div>
        </Sidebar>
      </SidebarProvider>
    );
    const toggleButton = screen.getByRole('button', { name: /collapse sidebar/i });
    expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
    expect(toggleButton).toHaveAttribute('data-state', 'open');

    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-expanded', 'false');
    expect(toggleButton).toHaveAttribute('data-state', 'closed');
    expect(toggleButton).toHaveAttribute('aria-label', 'Expand sidebar');
  });

  it('does not render a built-in floating collapse button on the sidebar rail', () => {
    const { container } = render(
      <Sidebar defaultOpen={true}>
        <div>Nav</div>
      </Sidebar>
    );

    expect(container.querySelector('[data-slot="sidebar-collapse-button"]')).toBeNull();
  });

  it('supports custom collapse triggers via SidebarTrigger asChild', () => {
    const handleCustomClick = vi.fn();
    render(
      <SidebarProvider defaultOpen={true}>
        <SidebarTrigger asChild>
          <button type="button" onClick={handleCustomClick} className="custom-toggle">
            Toggle Navigation
          </button>
        </SidebarTrigger>
        <Sidebar>
          <div>Nav</div>
        </Sidebar>
      </SidebarProvider>
    );

    const customButton = screen.getByRole('button', { name: /collapse sidebar/i });
    expect(customButton).toHaveClass('custom-toggle');
    expect(customButton).toHaveAttribute('data-slot', 'sidebar-trigger');
    expect(customButton).toHaveAttribute('aria-expanded', 'true');
    expect(customButton).toHaveAttribute('data-state', 'open');

    fireEvent.click(customButton);
    expect(handleCustomClick).toHaveBeenCalledTimes(1);
    expect(customButton).toHaveAttribute('aria-expanded', 'false');
    expect(customButton).toHaveAttribute('data-state', 'closed');
  });

  it('exposes a working setIsOpen via useSidebar (not a no-op)', () => {
    function Probe() {
      const { isOpen, setIsOpen } = useSidebar();
      return (
        <div>
          <span data-testid="state">{isOpen ? 'open' : 'closed'}</span>
          <button onClick={() => setIsOpen(false)}>Close</button>
        </div>
      );
    }

    render(
      <Sidebar defaultOpen={true}>
        <Probe />
      </Sidebar>
    );

    expect(screen.getByTestId('state')).toHaveTextContent('open');
    fireEvent.click(screen.getByText('Close'));
    expect(screen.getByTestId('state')).toHaveTextContent('closed');
  });

  it('calls onOpenChange when setIsOpen is used', () => {
    const handleOpenChange = vi.fn();
    function Probe() {
      const { setIsOpen } = useSidebar();
      return <button onClick={() => setIsOpen(false)}>Close</button>;
    }

    render(
      <Sidebar defaultOpen={true} onOpenChange={handleOpenChange}>
        <Probe />
      </Sidebar>
    );

    fireEvent.click(screen.getByText('Close'));
    expect(handleOpenChange).toHaveBeenCalledWith(false);
  });

  it('renders nested sub-items when subItems prop is provided and toggles', () => {
    render(
      <Sidebar defaultOpen={true}>
        <SidebarItem
          defaultOpen={true}
          subItems={[
            { label: 'Overview', active: true },
            { label: 'Reports' },
          ]}
        >
          Analytics
        </SidebarItem>
      </Sidebar>
    );

    expect(screen.getByText('Analytics')).toBeInTheDocument();
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Reports')).toBeInTheDocument();

    const overviewBtn = screen.getByText('Overview').closest('button');
    expect(overviewBtn).toHaveClass('font-medium');
  });

  it('renders composable SidebarSubList and SidebarSubItem correctly', () => {
    const handleSubClick = vi.fn();
    render(
      <Sidebar defaultOpen={true}>
        <SidebarSubList>
          <SidebarSubItem onClick={handleSubClick}>Conversions</SidebarSubItem>
        </SidebarSubList>
      </Sidebar>
    );

    const subItem = screen.getByText('Conversions');
    expect(subItem).toBeInTheDocument();
    fireEvent.click(subItem);
    expect(handleSubClick).toHaveBeenCalledTimes(1);
  });

  it('renders SidebarContent correctly', () => {
    render(
      <Sidebar defaultOpen={true}>
        <SidebarContent data-testid="sidebar-content">
          <span>Items list</span>
        </SidebarContent>
      </Sidebar>
    );

    const content = screen.getByTestId('sidebar-content');
    expect(content).toBeInTheDocument();
    expect(content).toHaveClass('overflow-y-auto');
    expect(screen.getByText('Items list')).toBeInTheDocument();
  });

  it('renders SidebarTrigger and triggers toggle', () => {
    render(
      <SidebarProvider defaultOpen={true}>
        <SidebarTrigger data-testid="sidebar-trigger" />
        <Sidebar>
          <div>Nav body</div>
        </Sidebar>
      </SidebarProvider>
    );

    const trigger = screen.getByTestId('sidebar-trigger');
    expect(trigger).toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-label', 'Collapse sidebar');
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-label', 'Expand sidebar');
  });

  describe('Mobile Drawer Mode', () => {
    const originalMatchMedia = window.matchMedia;

    beforeEach(() => {
      // Mock mobile matchMedia (< 768px matches true)
      window.matchMedia = vi.fn().mockImplementation((query: string) => ({
        matches: query.includes('max-width'),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));
    });

    afterEach(() => {
      window.matchMedia = originalMatchMedia;
    });

    it('renders mobile drawer as a dialog portal when openMobile is true', () => {
      render(
        <SidebarProvider defaultOpenMobile={true}>
          <Sidebar>
            <SidebarHeader>Mobile Logo</SidebarHeader>
            <SidebarItem>Mobile Link</SidebarItem>
          </Sidebar>
        </SidebarProvider>
      );

      const dialog = screen.getByRole('dialog', { name: /navigation sidebar/i });
      expect(dialog).toBeInTheDocument();
      expect(dialog).toHaveClass('fixed', 'shadow-2xl');
      expect(screen.getByText('Mobile Logo')).toBeInTheDocument();
      expect(screen.getByText('Mobile Link')).toBeInTheDocument();
    });

    it('closes mobile drawer when clicking close button in SidebarHeader', async () => {
      render(
        <SidebarProvider defaultOpenMobile={true}>
          <Sidebar>
            <SidebarHeader>Mobile Logo</SidebarHeader>
          </Sidebar>
        </SidebarProvider>
      );

      const closeBtn = screen.getByRole('button', { name: /close navigation/i });
      expect(closeBtn).toBeInTheDocument();
      fireEvent.click(closeBtn);

      await waitFor(() => {
        expect(screen.queryByRole('dialog', { name: /navigation sidebar/i })).not.toBeInTheDocument();
      });
    });

    it('closes mobile drawer when clicking a leaf SidebarItem', async () => {
      const handleItemClick = vi.fn();
      render(
        <SidebarProvider defaultOpenMobile={true}>
          <Sidebar>
            <SidebarItem onClick={handleItemClick}>Dashboard</SidebarItem>
          </Sidebar>
        </SidebarProvider>
      );

      const item = screen.getByText('Dashboard');
      fireEvent.click(item);
      expect(handleItemClick).toHaveBeenCalledTimes(1);

      await waitFor(() => {
        expect(screen.queryByRole('dialog', { name: /navigation sidebar/i })).not.toBeInTheDocument();
      });
    });

    it('toggles mobile drawer with SidebarTrigger', async () => {
      render(
        <SidebarProvider defaultOpenMobile={false}>
          <SidebarTrigger data-testid="mobile-trigger" />
          <Sidebar>
            <div>Mobile Content</div>
          </Sidebar>
        </SidebarProvider>
      );

      expect(screen.queryByRole('dialog', { name: /navigation sidebar/i })).not.toBeInTheDocument();

      const trigger = screen.getByTestId('mobile-trigger');
      fireEvent.click(trigger);

      expect(screen.getByRole('dialog', { name: /navigation sidebar/i })).toBeInTheDocument();
      expect(screen.getByText('Mobile Content')).toBeInTheDocument();
    });

    it('closes mobile drawer when clicking backdrop overlay', async () => {
      render(
        <SidebarProvider defaultOpenMobile={true}>
          <Sidebar>
            <div>Mobile Content</div>
          </Sidebar>
        </SidebarProvider>
      );

      const backdrop = screen.getByTestId('backdrop-overlay');
      expect(backdrop).toBeInTheDocument();
      fireEvent.click(backdrop);

      await waitFor(() => {
        expect(screen.queryByRole('dialog', { name: /navigation sidebar/i })).not.toBeInTheDocument();
      });
    });
  });

  describe('Collapsed desktop header centering', () => {
    it('centers content in SidebarHeader when sidebar is collapsed', () => {
      render(
        <Sidebar defaultOpen={false}>
          <SidebarHeader>
            <span data-testid="collapsed-logo">AI</span>
          </SidebarHeader>
        </Sidebar>
      );

      const logo = screen.getByTestId('collapsed-logo');
      expect(logo).toBeInTheDocument();
      const container = logo.parentElement;
      expect(container).toHaveClass('justify-center');
    });
  });

  describe('Header, active icon, and collapse button polish (#117, #118, #121)', () => {
    it('lets SidebarItem icon inherit parent foreground color when active', () => {
      render(
        <Sidebar defaultOpen={true}>
          <SidebarItem active icon={<span data-testid="nav-icon" />}>
            Overview
          </SidebarItem>
        </Sidebar>
      );

      const iconWrapper = screen.getByTestId('nav-icon').parentElement;
      expect(iconWrapper).toHaveAttribute('data-slot', 'sidebar-item-icon');
      expect(iconWrapper).toHaveClass('text-current');
      expect(iconWrapper).not.toHaveClass('text-muted-foreground');
    });

    it('uses min-h-16 without vertical clipping in SidebarHeader', () => {
      render(
        <Sidebar defaultOpen={true}>
          <SidebarHeader>
            <div data-testid="multi-row-header">
              <div>Brand</div>
              <div>Workspace Switcher</div>
            </div>
          </SidebarHeader>
        </Sidebar>
      );

      const header = screen.getByTestId('multi-row-header').closest('[data-slot="sidebar-header"]');
      expect(header).toHaveClass('min-h-16');
      expect(header).not.toHaveClass('h-16');
      expect(header).not.toHaveClass('overflow-hidden');
    });

    it('keeps SidebarTrigger accessible when placed inside SidebarHeader', () => {
      render(
        <Sidebar defaultOpen={true}>
          <SidebarHeader>
            <SidebarTrigger />
          </SidebarHeader>
          <div>Nav</div>
        </Sidebar>
      );

      const trigger = screen.getByRole('button', { name: /collapse sidebar/i });
      expect(trigger).toHaveAttribute('data-slot', 'sidebar-trigger');
      expect(trigger).toHaveAttribute('aria-expanded', 'true');

      fireEvent.click(trigger);
      expect(trigger).toHaveAttribute('aria-label', 'Expand sidebar');
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    });
  });

  describe('SidebarItem asChild (#116)', () => {
    it('renders a custom router link preserving styling, aria-current, icon, badge, and composed onClick', () => {
      const handleItemClick = vi.fn();
      const handleLinkClick = vi.fn((e: React.MouseEvent) => e.preventDefault());

      render(
        <Sidebar defaultOpen={true}>
          <SidebarItem
            asChild
            active
            icon={<span data-testid="custom-link-icon" />}
            badgeSlot={<span data-testid="custom-link-badge">New</span>}
            onClick={handleItemClick}
          >
            <a href="/analytics" data-router-link="true" className="custom-link" onClick={handleLinkClick}>
              Analytics
            </a>
          </SidebarItem>
        </Sidebar>
      );

      const link = screen.getByRole('link', { name: /analytics/i });
      expect(link).toHaveAttribute('href', '/analytics');
      expect(link).toHaveAttribute('data-router-link', 'true');
      expect(link).toHaveAttribute('aria-current', 'page');
      expect(link).toHaveClass('text-foreground', 'custom-link');
      expect(screen.getByTestId('custom-link-icon')).toBeInTheDocument();
      expect(screen.getByTestId('custom-link-badge')).toBeInTheDocument();

      fireEvent.click(link);
      expect(handleItemClick).toHaveBeenCalledTimes(1);
      expect(handleLinkClick).toHaveBeenCalledTimes(1);
    });

    it('renders collapsed tooltip with label text instead of nesting the link element', async () => {
      render(
        <Sidebar defaultOpen={false}>
          <SidebarItem asChild icon={<span data-testid="collapsed-link-icon" />}>
            <a href="/settings">Settings</a>
          </SidebarItem>
        </Sidebar>
      );

      const link = screen.getByRole('link', { name: /settings/i });
      expect(link).toHaveAttribute('href', '/settings');
      fireEvent.focus(link);

      const tooltip = await screen.findByRole('tooltip');
      expect(tooltip).toHaveTextContent('Settings');
      expect(tooltip.querySelector('a')).toBeNull();
    });
  });
});
