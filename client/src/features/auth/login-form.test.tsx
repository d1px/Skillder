import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AxiosError, type AxiosResponse } from 'axios';
import { useAuthStore } from '@/stores/auth-store';
import { loginRequest } from './api';
import { LoginForm } from './login-form';

vi.mock('./api', () => ({
  loginRequest: vi.fn(),
}));

const mockedLogin = vi.mocked(loginRequest);

const renderForm = (onSuccess = vi.fn()) => {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <LoginForm onSuccess={onSuccess} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return { onSuccess };
};

beforeEach(() => {
  vi.clearAllMocks();
  useAuthStore.setState({ status: 'unknown', user: null, accessToken: null });
});

describe('LoginForm', () => {
  it('shows the shared-schema validation messages without calling the API', async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText('Enter your password')).toBeInTheDocument();
    expect(mockedLogin).not.toHaveBeenCalled();
  });

  it('submits credentials, stores the session and calls onSuccess', async () => {
    const user = userEvent.setup();
    mockedLogin.mockResolvedValue({
      user: {
        id: 'u1',
        name: 'Maya Chen',
        email: 'maya@skillder.app',
        role: 'user',
        isPremium: false,
        emailVerified: false,
        onboardingCompleted: true,
        avatarUrl: null,
        createdAt: new Date().toISOString(),
      },
      accessToken: 'test-access-token',
    });
    const { onSuccess } = renderForm();

    await user.type(screen.getByLabelText('Email'), 'maya@skillder.app');
    await user.type(screen.getByLabelText('Password'), 'sup3r-secret');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByRole('button', { name: /log in/i })).toBeEnabled();
    // mutationFn also receives TanStack Query's context object, only the
    // first argument (our input) matters here.
    expect(mockedLogin.mock.calls[0]?.[0]).toEqual({
      email: 'maya@skillder.app',
      password: 'sup3r-secret',
    });
    expect(onSuccess).toHaveBeenCalled();
    expect(useAuthStore.getState()).toMatchObject({
      status: 'authenticated',
      accessToken: 'test-access-token',
    });
  });

  it('surfaces the server error message on a 401', async () => {
    const user = userEvent.setup();
    mockedLogin.mockRejectedValue(
      new AxiosError('Unauthorized', '401', undefined, undefined, {
        status: 401,
        data: {
          success: false,
          data: null,
          message: 'Invalid email or password',
          error: { code: 401, details: null },
        },
      } as AxiosResponse),
    );
    renderForm();

    await user.type(screen.getByLabelText('Email'), 'maya@skillder.app');
    await user.type(screen.getByLabelText('Password'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument();
    expect(useAuthStore.getState().status).not.toBe('authenticated');
  });
});
