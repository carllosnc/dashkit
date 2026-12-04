import { render, screen } from '@testing-library/react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './index';
import { describe, it, expect } from 'vitest';

describe('Card', () => {
  it('renders card with header, content and footer', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Card Title</CardTitle>
          <CardDescription>Card Description</CardDescription>
        </CardHeader>
        <CardContent>Card Content</CardContent>
        <CardFooter>Card Footer</CardFooter>
      </Card>
    );

    expect(screen.getByText('Card Title')).toBeInTheDocument();
    expect(screen.getByText('Card Description')).toBeInTheDocument();
    expect(screen.getByText('Card Content')).toBeInTheDocument();
    expect(screen.getByText('Card Footer')).toBeInTheDocument();
  });

  it('defaults to borderless theme-driven elevation and supports explicit bordered/shadowed props', () => {
    const { unmount } = render(<Card>Default Content</Card>);
    const defaultCard = screen.getByText('Default Content');
    expect(defaultCard).toHaveClass('ds-card-border');
    expect(defaultCard).toHaveClass('ds-card-shadow');
    expect(defaultCard).not.toHaveClass('shadow-sm');
    expect(defaultCard).not.toHaveClass('border');
    unmount();

    render(<Card bordered shadowed={false}>Bordered Content</Card>);
    const card = screen.getByText('Bordered Content');
    expect(card).toHaveClass('border');
    expect(card).toHaveClass('ds-border-width');
    expect(card).toHaveClass('ds-card-shadow');
  });

  it('applies shadow when shadowed prop is true', () => {
    render(<Card shadowed>Shadowed Content</Card>);
    const card = screen.getByText('Shadowed Content');
    expect(card).toHaveClass('shadow-sm');
  });

  it('renders left icon in header', () => {
    const TestIcon = () => <span data-testid="test-icon">Icon</span>;
    render(
      <CardHeader leftIcon={<TestIcon />}>
        <CardTitle>Title</CardTitle>
      </CardHeader>
    );
    expect(screen.getByTestId('test-icon')).toBeInTheDocument();
  });
});
