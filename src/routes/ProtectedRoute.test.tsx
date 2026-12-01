import { screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ADMIN, MEMBER, renderWithProviders, signedInStore, signedOutStore } from '@/test/renderWithProviders';
import { ProtectedRoute, RoleRoute } from './ProtectedRoute';

const tree = (
  <Routes>
    <Route path="/login" element={<div>LOGIN</div>} />
    <Route element={<ProtectedRoute />}>
      <Route path="/home" element={<div>HOME</div>} />
      <Route element={<RoleRoute roles={['admin']} />}>
        <Route path="/admin" element={<div>ADMIN</div>} />
      </Route>
      <Route path="/unauthorized" element={<div>NO ACCESS</div>} />
    </Route>
  </Routes>
);

describe('route guards', () => {
  it('redirects signed-out visitors to the login page', () => {
    renderWithProviders(tree, { store: signedOutStore(), route: '/home' });
    expect(screen.getByText('LOGIN')).toBeInTheDocument();
  });
  it('lets signed-in users through', () => {
    renderWithProviders(tree, { store: signedInStore(MEMBER), route: '/home' });
    expect(screen.getByText('HOME')).toBeInTheDocument();
  });
  it('blocks members from admin routes', () => {
    renderWithProviders(tree, { store: signedInStore(MEMBER), route: '/admin' });
    expect(screen.getByText('NO ACCESS')).toBeInTheDocument();
  });
  it('allows admins into admin routes', () => {
    renderWithProviders(tree, { store: signedInStore(ADMIN), route: '/admin' });
    expect(screen.getByText('ADMIN')).toBeInTheDocument();
  });
});
