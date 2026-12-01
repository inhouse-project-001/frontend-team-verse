import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { renderWithProviders, signedOutStore } from '@/test/renderWithProviders';
import { LoginForm } from './LoginForm';

const setup = () =>
  renderWithProviders(
    <Routes>
      <Route path="/login" element={<LoginForm />} />
      <Route path="/home" element={<div>HOME PAGE</div>} />
      <Route path="/admin" element={<div>ADMIN PAGE</div>} />
    </Routes>,
    { store: signedOutStore(), route: '/login' },
  );

describe('LoginForm', () => {
  it('validates required fields before calling the API', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('Enter your work email.')).toBeInTheDocument();
    expect(screen.getByText('Enter your password.')).toBeInTheDocument();
  });
  it('validates the email format', async () => {
    const user = userEvent.setup();
    setup();
    await user.type(screen.getByLabelText('Work email'), 'not-an-email');
    await user.type(screen.getByLabelText('Password'), 'x');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText(/Enter a valid work email/)).toBeInTheDocument();
  });
  it('shows the error state with attempts left for wrong credentials', async () => {
    const user = userEvent.setup();
    setup();
    await user.type(screen.getByLabelText('Work email'), 'meera.iyer@company.com');
    await user.type(screen.getByLabelText('Password'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText(/couldn’t sign you in/)).toBeInTheDocument();
    expect(screen.getByText(/2 attempts left/)).toBeInTheDocument();
  });
  it('sends a member to the home page', async () => {
    const user = userEvent.setup();
    setup();
    await user.type(screen.getByLabelText('Work email'), 'meera.iyer@company.com');
    await user.type(screen.getByLabelText('Password'), 'Password@123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('HOME PAGE')).toBeInTheDocument();
  });
  it('sends an admin to the admin console', async () => {
    const user = userEvent.setup();
    setup();
    await user.type(screen.getByLabelText('Work email'), 'neha.sharma@company.com');
    await user.type(screen.getByLabelText('Password'), 'Password@123');
    await user.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(await screen.findByText('ADMIN PAGE')).toBeInTheDocument();
  });
  it('toggles password visibility', async () => {
    const user = userEvent.setup();
    setup();
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: 'Show password' }));
    expect(input).toHaveAttribute('type', 'text');
  });
  it('mock demo helper signs in as the admin', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(await screen.findByRole('button', { name: 'Sign in as admin' }));
    expect(await screen.findByText('ADMIN PAGE')).toBeInTheDocument();
  });
});
