import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ADMIN, renderWithProviders, signedInStore } from '@/test/renderWithProviders';
import AdminDashboardPage from './AdminDashboardPage';

const open = () => renderWithProviders(<AdminDashboardPage />, { store: signedInStore(ADMIN) });

describe('AdminDashboardPage', () => {
  it('shows the queue, stats and tasks', async () => {
    open();
    expect(await screen.findByRole('heading', { name: 'Hello, Neha' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Approve' })).toHaveLength(5);
    expect(screen.getByText('Manage master data')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to user home' })).toHaveAttribute('href', '/home');
  });
  it('approves a request and removes it from the queue', async () => {
    const user = userEvent.setup();
    open();
    const buttons = await screen.findAllByRole('button', { name: 'Approve' });
    await user.click(buttons[0]);
    await waitFor(() => expect(screen.getAllByRole('button', { name: 'Approve' })).toHaveLength(4));
  });
  it('requires a reason to reject, then rejects', async () => {
    const user = userEvent.setup();
    open();
    const rejects = await screen.findAllByRole('button', { name: 'Reject' });
    await user.click(rejects[0]);
    const dialog = await screen.findByRole('dialog', { name: 'Reject join request' });
    await user.click(within(dialog).getByRole('button', { name: 'Reject request' }));
    expect(await within(dialog).findByText(/Add a short reason/)).toBeInTheDocument();
    await user.type(within(dialog).getByLabelText('Reason'), 'The team is at capacity.');
    await user.click(within(dialog).getByRole('button', { name: 'Reject request' }));
    await waitFor(() => expect(screen.getAllByRole('button', { name: 'Approve' })).toHaveLength(4));
  });
  it('create team: validates and surfaces the "name taken" server error', async () => {
    const user = userEvent.setup();
    open();
    await user.click((await screen.findAllByRole('button', { name: /Create team/ }))[0]);
    const dialog = await screen.findByRole('dialog', { name: 'Create team' });
    await user.click(within(dialog).getByRole('button', { name: 'Create team' }));
    expect(await within(dialog).findByText(/Name needs at least 3 characters/)).toBeInTheDocument();
    await user.type(within(dialog).getByLabelText('Team name'), 'Platform Engineering');
    await user.type(within(dialog).getByLabelText('Domain'), 'Platform');
    await within(dialog).findByRole('option', { name: /Meera Iyer/ });
    await user.selectOptions(within(dialog).getByLabelText(/Team lead/), '3');
    await user.click(within(dialog).getByRole('button', { name: 'Create team' }));
    expect(await within(dialog).findByText('This name is taken.')).toBeInTheDocument();
  });
  it('delete user: shows the guard-rail message from the flow chart', async () => {
    const user = userEvent.setup();
    open();
    await user.click(await screen.findByRole('button', { name: /Delete user \(soft\)/ }));
    const dialog = await screen.findByRole('dialog', { name: 'Delete user' });
    await within(dialog).findByRole('option', { name: /Priya Nair/ });
    await user.selectOptions(within(dialog).getByLabelText('User'), '2');
    await user.click(within(dialog).getByRole('button', { name: 'Delete user' }));
    expect(await within(dialog).findByText(/leads “Platform Engineering”/)).toBeInTheDocument();
  });
});
