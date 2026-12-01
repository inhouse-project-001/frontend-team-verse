import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test/renderWithProviders';
import { Button, ButtonLink } from './Button';

describe('Button', () => {
  it('fires onClick', () => {
    const onClick = vi.fn();
    renderWithProviders(<Button onClick={onClick}>Save</Button>);
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
  it('is disabled and busy while loading', () => {
    const onClick = vi.fn();
    renderWithProviders(<Button loading onClick={onClick}>Save</Button>);
    const btn = screen.getByRole('button', { name: 'Save' });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('aria-busy', 'true');
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });
  it('defaults to type="button" so it never submits a form by accident', () => {
    renderWithProviders(<Button>Go</Button>);
    expect(screen.getByRole('button', { name: 'Go' })).toHaveAttribute('type', 'button');
  });
  it('ButtonLink renders a router link', () => {
    renderWithProviders(<ButtonLink to="/teams" variant="secondary">Browse</ButtonLink>);
    expect(screen.getByRole('link', { name: 'Browse' })).toHaveAttribute('href', '/teams');
  });
});
