import { type AuthUser } from '@skillder/shared';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { useAuthStore } from '@/stores/auth-store';
import { RequireAdmin } from './require-admin';

const userOf = (role: AuthUser['role']): AuthUser => ({
  id: 'u1',
  name: 'Someone',
  email: 'someone@skillder.app',
  role,
  isPremium: false,
  emailVerified: false,
  onboardingCompleted: true,
  avatarUrl: null,
  createdAt: new Date().toISOString(),
});

const renderGuard = () =>
  render(
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route element={<RequireAdmin />}>
          <Route path="/admin" element={<div>admin console</div>} />
        </Route>
        <Route path="/app" element={<div>discover deck</div>} />
      </Routes>
    </MemoryRouter>,
  );

beforeEach(() => {
  useAuthStore.setState({ status: 'unknown', user: null, accessToken: null });
});

describe('RequireAdmin', () => {
  it('lets an admin through', () => {
    useAuthStore.setState({ status: 'authenticated', accessToken: 't', user: userOf('admin') });
    renderGuard();
    expect(screen.getByText('admin console')).toBeInTheDocument();
  });

  it('bounces a regular user to the app', () => {
    useAuthStore.setState({ status: 'authenticated', accessToken: 't', user: userOf('user') });
    renderGuard();
    expect(screen.queryByText('admin console')).not.toBeInTheDocument();
    expect(screen.getByText('discover deck')).toBeInTheDocument();
  });

  it('bounces an unauthenticated visitor too', () => {
    renderGuard();
    expect(screen.queryByText('admin console')).not.toBeInTheDocument();
    expect(screen.getByText('discover deck')).toBeInTheDocument();
  });
});
