import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderWithProviders, signedInStore } from '@/test/renderWithProviders';
import DashboardPage from './DashboardPage';

describe('DashboardPage', () => {
  it('shows a loading skeleton first, then data for the signed-in user', async () => {
    renderWithProviders(<DashboardPage />);
    expect(screen.getByRole('status', { name: 'Loading content' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Welcome back, Meera' })).toBeInTheDocument();
  });
  it('renders stats, teams, reporting line and requests from the API data', async () => {
    renderWithProviders(<DashboardPage />);
    await screen.findByRole('heading', { name: 'Welcome back, Meera' });
    const teams = screen.getByRole('region', { name: 'My teams' });
    expect(within(teams).getByText('Platform Engineering')).toBeInTheDocument();
    expect(within(teams).getByText('Frontend Guild')).toBeInTheDocument();
    const line = screen.getByRole('region', { name: 'My reporting line' });
    expect(within(line).getByText('Aarav Mehta')).toBeInTheDocument();
    expect(within(line).getByText(/Software Engineer · You/)).toBeInTheDocument();
    const requests = screen.getByRole('region', { name: 'My join requests' });
    expect(within(requests).getByText('Data Platform')).toBeInTheDocument();
    expect(within(requests).getByText('Rejected')).toBeInTheDocument();
  });
  it('lets the user cancel a pending request after confirming', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DashboardPage />);
    await screen.findByRole('heading', { name: 'Welcome back, Meera' });
    await user.click(screen.getByRole('button', { name: 'Cancel request' }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Cancel request' }));
    expect(await screen.findByText('Nothing waiting')).toBeInTheDocument();
  });
  it('is dynamic: a different user sees their own data', async () => {
    renderWithProviders(<DashboardPage />, { store: signedInStore({ id: 4, name: 'Dev Patel', email: 'dev.patel@company.com', role: 'member', avatarUrl: null, designationTitle: 'Senior Software Engineer' }) });
    expect(await screen.findByRole('heading', { name: 'Welcome back, Dev' })).toBeInTheDocument();
  });
});
