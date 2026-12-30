import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import RegisterPage from '../pages/RegisterPage';
import LoginPage from '../pages/LoginPage';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import { useAuthStore } from '../store/useAuthStore';

describe('Role Dropdowns & ProtectedRoute Enforcement', () => {
  afterEach(() => {
    useAuthStore.setState({ user: null, token: null, initializing: false });
  });

  it('Register role dropdown starts with disabled required "-- Select Role --" and hides Admin', () => {
    render(
      <MemoryRouter>
        <RegisterPage />
      </MemoryRouter>
    );

    const select = screen.getByLabelText(/Role/i);
    expect(select).toBeRequired();

    const options = Array.from(select.querySelectorAll('option'));
    expect(options[0]).toHaveTextContent('-- Select Role --');
    expect(options[0]).toBeDisabled();
    expect(options.map((o) => o.value)).toEqual(['', 'educator', 'citizen', 'legalExpert']);
    expect(options.some((o) => o.value === 'admin')).toBe(false);
  });

  it('Login role dropdown starts with disabled required "-- Select Role --" followed by all 4 roles', () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    const select = screen.getByLabelText(/Role/i);
    expect(select).toBeRequired();

    const options = Array.from(select.querySelectorAll('option'));
    expect(options[0]).toHaveTextContent('-- Select Role --');
    expect(options[0]).toBeDisabled();
    expect(options.map((o) => o.value)).toEqual(['', 'admin', 'educator', 'citizen', 'legalExpert']);
  });

  it('ProtectedRoute blocks unauthorized role from admin route', () => {
    useAuthStore.setState({
      user: { id: '1', name: 'Citizen One', email: 'c@example.com', role: 'citizen' },
      token: 'fake-token',
      initializing: false,
    });

    render(
      <MemoryRouter>
        <ProtectedRoute allowedRoles={['admin']}>
          <div>Secret Admin Panel</div>
        </ProtectedRoute>
      </MemoryRouter>
    );

    expect(screen.queryByText('Secret Admin Panel')).not.toBeInTheDocument();
    expect(screen.getByText(/Access Restricted/i)).toBeInTheDocument();
  });
});
