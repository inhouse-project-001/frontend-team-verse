import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ADMIN, MEMBER, renderWithProviders, signedInStore } from '@/test/renderWithProviders';
import type { SessionUser } from '@/types/api';
import TeamPage from './TeamPage';

const LEAD: SessionUser = { id: 13, name: 'Arjun Menon', email: 'arjun.menon@company.com', role: 'member', avatarUrl: null, designationTitle: 'Cloud Architect' };
const page = (teamId: number, user: SessionUser = MEMBER) =>
  renderWithProviders(
    <Routes>
      <Route path="/teams/:teamId" element={<TeamPage />} />
      <Route path="/teams" element={<div>TEAMS LIST</div>} />
    </Routes>,
    { store: signedInStore(user), route: `/teams/${teamId}` },
  );

describe('TeamPage', () => {
  it('shows team info, the lead section, members and read-only modules for a non-member', async () => {
    page(4);
    expect(await screen.findByRole('heading', { name: 'Cloud Infrastructure', level: 1 })).toBeInTheDocument();
    const lead = screen.getByRole('region', { name: 'Team lead' });
    expect(within(lead).getByRole('heading', { name: 'Arjun Menon' })).toBeInTheDocument();
    expect(screen.getByText('Terraform in 30 minutes')).toBeInTheDocument();
    expect(screen.getByText(/Read-only for you/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Manage modules' })).toBeDisabled();
    expect(screen.getByText('Not a member yet · admin approval needed')).toBeInTheDocument();
  });
  it('request to join opens the modal', async () => {
    const user = userEvent.setup();
    page(4);
    await user.click(await screen.findByRole('button', { name: 'Request to join' }));
    expect(await screen.findByRole('dialog', { name: /Request to join Cloud Infrastructure/ })).toBeInTheDocument();
  });
  it('shows pending state with cancel for a pending request', async () => {
    page(5);
    expect(await screen.findByRole('button', { name: 'Request pending' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel request' })).toBeInTheDocument();
  });
  it('lets a member leave after confirming and returns to the list', async () => {
    const user = userEvent.setup();
    page(1);
    await user.click(await screen.findByRole('button', { name: 'Leave team' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Leave team' }));
    expect(await screen.findByText('TEAMS LIST')).toBeInTheDocument();
  });
  it('lead can manage modules; the leave button is disabled for a lead', async () => {
    page(4, LEAD);
    expect(await screen.findByRole('button', { name: 'Manage modules' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Leave team' })).toBeDisabled();
  });
  it('admin can manage modules of any team and add a module', async () => {
    const user = userEvent.setup();
    page(4, ADMIN);
    await user.click(await screen.findByRole('button', { name: 'Manage modules' }));
    const dialog = screen.getByRole('dialog', { name: 'Manage learning modules' });
    await user.click(within(dialog).getByRole('button', { name: 'Add module' }));
    await user.type(within(dialog).getByLabelText('Title'), 'Kubernetes basics');
    const url = within(dialog).getByLabelText('Link (URL)');
    await user.clear(url);
    await user.type(url, 'https://learn.company.com/k8s');
    await user.click(within(dialog).getByRole('button', { name: 'Add module' }));
    expect((await screen.findAllByText('Kubernetes basics')).length).toBeGreaterThan(0);
  });
  it('filters members by search and paginates', async () => {
    const user = userEvent.setup();
    page(4);
    await screen.findByRole('heading', { name: 'Cloud Infrastructure', level: 1 });
    await user.click(screen.getByRole('tab', { name: 'Members' }));
    expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument(); // 9 members, 8 per page
    await user.type(screen.getByRole('searchbox', { name: 'Search members' }), 'Pooja');
    expect(screen.getByText('Pooja Hegde')).toBeInTheDocument();
    expect(screen.queryByText('Rahul Desai')).toBeNull();
  });
  it('shows a not-found state for unknown teams', async () => {
    page(999);
    expect(await screen.findByText('Team not found')).toBeInTheDocument();
  });
});
