import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/renderWithProviders';
import HierarchyPage from './HierarchyPage';

const node = (name: string) => screen.findByRole('button', { name: new RegExp(`^${name},`) });

describe('HierarchyPage – reporting line', () => {
  it('renders the tree from the API (flat list → tree)', async () => {
    renderWithProviders(<HierarchyPage />, { route: '/hierarchy' });
    expect(await node('Aarav Mehta')).toBeInTheDocument();
    expect(await node('Priya Nair')).toBeInTheDocument();
    expect(await node('Meera Iyer')).toBeInTheDocument();
  });
  it('collapses large branches by default and shows how many reports are hidden', async () => {
    renderWithProviders(<HierarchyPage />, { route: '/hierarchy' });
    await node('Aarav Mehta');
    expect(screen.getByText('8 reports hidden')).toBeInTheDocument();
  });
  it('expands and collapses a branch', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HierarchyPage />, { route: '/hierarchy' });
    await node('Aarav Mehta');
    await user.click(screen.getByRole('button', { name: /Collapse Priya Nair/ }));
    expect(screen.queryByRole('button', { name: /^Meera Iyer,/ })).toBeNull();
    await user.click(screen.getByRole('button', { name: /Expand Priya Nair/ }));
    expect(await node('Meera Iyer')).toBeInTheDocument();
  });
  it('expand all reveals every hidden branch', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HierarchyPage />, { route: '/hierarchy' });
    await node('Aarav Mehta');
    await user.click(screen.getByRole('button', { name: 'Expand all' }));
    expect(await node('Rahul Desai')).toBeInTheDocument();
  });
  it('search highlights matches and reveals them inside collapsed branches', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HierarchyPage />, { route: '/hierarchy' });
    await node('Aarav Mehta');
    await user.type(screen.getByRole('searchbox', { name: 'Search hierarchy' }), 'terraform');
    expect(await node('Rahul Desai')).toBeInTheDocument();
    expect(screen.getByText(/matches/)).toBeInTheDocument();
  });
  it('shows an empty state when nothing matches', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HierarchyPage />, { route: '/hierarchy' });
    await node('Aarav Mehta');
    await user.type(screen.getByRole('searchbox', { name: 'Search hierarchy' }), 'zzzzzz');
    expect(await screen.findByText('No matches')).toBeInTheDocument();
  });
  it('selecting a card updates the detail strip', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HierarchyPage />, { route: '/hierarchy' });
    await user.click(await node('Dev Patel'));
    const strip = screen.getByRole('button', { name: 'Open profile' }).closest('div')?.parentElement as HTMLElement;
    expect(within(strip).getByText(/reports to Priya Nair/)).toBeInTheDocument();
  });
  it('"Active only" removes inactive employees', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HierarchyPage />, { route: '/hierarchy' });
    await node('Aarav Mehta');
    await user.click(screen.getByRole('button', { name: 'Expand all' }));
    expect(await node('Karan Malhotra')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Active only/ }));
    expect(screen.queryByRole('button', { name: /^Karan Malhotra,/ })).toBeNull();
  });
});

describe('HierarchyPage – departments view', () => {
  it('switches to divisions and departments with their heads', async () => {
    const user = userEvent.setup();
    renderWithProviders(<HierarchyPage />, { route: '/hierarchy' });
    await user.click(screen.getByRole('radio', { name: 'Departments' }));
    expect(await screen.findByText('Engineering Division')).toBeInTheDocument();
    expect(screen.getByText('Design & Product Division')).toBeInTheDocument();
  });
  it('opens straight into the departments view from the URL', async () => {
    renderWithProviders(<HierarchyPage />, { route: '/hierarchy?view=departments' });
    expect(await screen.findByText('Platform Engineering')).toBeInTheDocument();
  });
});
