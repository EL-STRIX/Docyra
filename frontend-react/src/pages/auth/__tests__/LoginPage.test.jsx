// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import LoginPage from '../LoginPage.jsx';

const mockLogin = vi.fn();
const mockLogin2FA = vi.fn();

vi.mock('../../../context/useAuth.js', () => ({
  default: () => ({
    user: null,
    login: mockLogin,
    login2FA: mockLogin2FA,
  }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('LoginPage', () => {
  it('displays API error message when credentials fail', async () => {
    mockLogin.mockRejectedValueOnce({
      response: { data: { error: { message: 'Invalid email or password' } } },
    });

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText('aarav@example.in'), {
      target: { value: 'priya@example.in' },
    });
    fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
      target: { value: 'wrongpass' },
    });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert').textContent).toContain('Invalid email or password');
    });
  });

  it('switches to 2FA verification step when login requires 2FA', async () => {
    mockLogin.mockResolvedValueOnce({
      requires2FA: true,
      tempToken: 'tmp-123',
      user: { _id: 'u1', role: 'patient' },
    });

    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText('aarav@example.in'), {
      target: { value: 'priya@example.in' },
    });
    fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
      target: { value: 'Secret123!' },
    });
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText('Two-factor verification')).toBeTruthy();
      expect(screen.getByPlaceholderText('000000')).toBeTruthy();
    });
  });
});
