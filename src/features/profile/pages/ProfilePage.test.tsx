import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { renderWithProviders } from '@/test/renderWithProviders';
import ProfilePage from './ProfilePage';

const page = (route: string) =>
  renderWithProviders(
    <Routes>
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/profile/:userId" element={<ProfilePage />} />
    </Routes>,
    { route },
  );

describe('ProfilePage', () => {
  it('shows the signed-in user’s own profile with edit actions', async () => {
    page('/profile');
    expect(await screen.findByRole('heading', { name: 'Meera Iyer', level: 1 })).toBeInTheDocument();
    expect(screen.getAllByText('EMP-20418').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /Edit About me & Skills/ })).toBeInTheDocument();
    expect(screen.getByText('Priya Nair')).toBeInTheDocument(); // manager
  });
  it('shows a colleague’s profile read-only', async () => {
    page('/profile/4');
    expect(await screen.findByRole('heading', { name: 'Dev Patel', level: 1 })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Edit About me & Skills/ })).toBeNull();
    expect(screen.getByRole('link', { name: /Email/ })).toHaveAttribute('href', 'mailto:dev.patel@company.com');
  });
  it('edits About me and skills with validation', async () => {
    const user = userEvent.setup();
    page('/profile');
    await user.click(await screen.findByRole('button', { name: /Edit About me & Skills/ }));
    const dialog = await screen.findByRole('dialog', { name: 'Edit About me and skills' });
    const about = within(dialog).getByLabelText('About me');
    await user.clear(about);
    await user.type(about, 'short');
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));
    expect(await within(dialog).findByText('Write at least 10 characters.')).toBeInTheDocument();
    await user.clear(about);
    await user.type(about, 'Now I mostly build accessible design systems.');
    const skills = within(dialog).getByLabelText('Skills (comma separated)');
    await user.clear(skills);
    await user.type(skills, 'React, Storybook');
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByText('Now I mostly build accessible design systems.')).toBeInTheDocument();
    expect(screen.getByText('Storybook')).toBeInTheDocument();
  });
  it('shows a not-found state for unknown employees', async () => {
    page('/profile/9999');
    expect(await screen.findByText('Employee not found')).toBeInTheDocument();
  });
});
