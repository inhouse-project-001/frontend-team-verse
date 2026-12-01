import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderWithProviders, signedInStore } from '@/test/renderWithProviders';
import type { TeamSummary } from '@/types/api';
import { JoinRequestModal } from './JoinRequestModal';

const team = (id: number, name: string, status: 'active' | 'archived' = 'active'): TeamSummary => ({
  id, name, description: '', domain: 'Infra', status, memberCount: 8, moduleCount: 4, createdAt: '2024-01-01T00:00:00Z', lead: null, viewerState: 'none', pendingRequestId: null, previewMembers: [],
});
const MESSAGE = 'I would love to help with the cost dashboards.';
const open = (t: TeamSummary) => renderWithProviders(<JoinRequestModal team={t} open onClose={() => {}} />, { store: signedInStore() });
const fill = async (text = MESSAGE) => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('Why would you like to join?'), text);
  await user.click(screen.getByRole('button', { name: 'Submit request' }));
};

describe('JoinRequestModal', () => {
  it('explains that an admin approves and shows team info', () => {
    open(team(4, 'Cloud Infrastructure'));
    expect(screen.getByText(/approved by an admin/)).toBeInTheDocument();
    expect(screen.getByText('Cloud Infrastructure')).toBeInTheDocument();
  });
  it('shows a validation error for a too-short message', async () => {
    const user = userEvent.setup();
    open(team(4, 'Cloud Infrastructure'));
    await user.click(screen.getByRole('button', { name: 'Submit request' }));
    expect(await screen.findByText(/at least 10 characters/)).toBeInTheDocument();
  });
  it('submits and shows the success state with a pending badge', async () => {
    open(team(4, 'Cloud Infrastructure'));
    await fill();
    expect(await screen.findByText('Request sent!')).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();
  });
  it('lets the requester cancel right after sending', async () => {
    const user = userEvent.setup();
    const { store } = open(team(4, 'Cloud Infrastructure'));
    await fill();
    await user.click(await screen.findByRole('button', { name: 'Cancel request' }));
    await waitFor(() => expect(store.getState().ui.toasts.some((t) => t.title === 'Request cancelled')).toBe(true));
  });
  it('maps ALREADY_MEMBER from the flow chart', async () => {
    open(team(1, 'Platform Engineering'));
    await fill();
    expect(await screen.findByText('You’re already a member')).toBeInTheDocument();
  });
  it('maps REQUEST_PENDING from the flow chart', async () => {
    open(team(5, 'Data Platform'));
    await fill();
    expect(await screen.findByText('Request already pending')).toBeInTheDocument();
  });
  it('maps TEAM_UNAVAILABLE from the flow chart', async () => {
    open(team(9, 'Legacy Tools', 'archived'));
    await fill();
    expect(await screen.findByText('This team isn’t accepting requests')).toBeInTheDocument();
  });
});
