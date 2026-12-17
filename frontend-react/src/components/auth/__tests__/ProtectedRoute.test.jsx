// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import ProtectedRoute from '../ProtectedRoute.jsx';

const mockUseAuth = vi.fn();
vi.mock('../../../context/useAuth.js', () => ({
  default: () => mockUseAuth(),
}));

afterEach(() => {
  cleanup();
  mockUseAuth.mockReset();
});

function renderGuardedRoute() {
  return render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <Routes>
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <div>Patient Dashboard Content</div>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<div>Login Screen</div>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('ProtectedRoute', () => {
  it('shows authenticating spinner while session loads', () => {
    mockUseAuth.mockReturnValue({ user: null, isAuthenticated: false, loading: true });
    renderGuardedRoute();
    expect(screen.getByText('Authenticating session...')).toBeTruthy();
  });

  it('redirects unauthenticated visitors to /login', () => {
    mockUseAuth.mockReturnValue({ user: null, isAuthenticated: false, loading: false });
    renderGuardedRoute();
    expect(screen.getByText('Login Screen')).toBeTruthy();
    expect(screen.queryByText('Patient Dashboard Content')).toBeNull();
  });

  it('blocks non-patient roles from accessing patient portal routes', () => {
    mockUseAuth.mockReturnValue({
      user: { _id: '1', role: 'doctor' },
      isAuthenticated: true,
      loading: false,
    });
    renderGuardedRoute();
    expect(screen.getByText('Login Screen')).toBeTruthy();
  });

  it('renders protected content for authenticated patients', () => {
    mockUseAuth.mockReturnValue({
      user: { _id: '2', role: 'patient' },
      isAuthenticated: true,
      loading: false,
    });
    renderGuardedRoute();
    expect(screen.getByText('Patient Dashboard Content')).toBeTruthy();
  });
});
