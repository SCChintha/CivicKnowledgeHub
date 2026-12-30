import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LogIn } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { usePortalStore } from '../store/usePortalStore';

export default function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loading } = useAuthStore();
  const { loadProgress } = usePortalStore();

  const [role, setRole] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const redirectTo = location.state?.from || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!role) {
      setError('Please select your role.');
      return;
    }

    try {
      await login({ email, password, role });
      await loadProgress(true);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed. Please check your credentials.');
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
      <div className="rounded-3xl bg-white dark:bg-civic-indigo/90 border border-slate-200 dark:border-slate-800 shadow-lg p-6 sm:p-8">
        <div className="text-center mb-6">
          <span className="w-12 h-12 rounded-2xl bg-civic-navy text-civic-saffron inline-flex items-center justify-center mb-3">
            <LogIn className="w-6 h-6" aria-hidden="true" />
          </span>
          <h1 className="font-serif text-2xl font-black text-slate-900 dark:text-white">
            {t('auth.loginTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
            {t('auth.loginSubtitle')}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 px-4 py-3 text-xs sm:text-sm text-red-700 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-role"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1"
            >
              {t('auth.roleLabel')}
            </label>
            <select
              id="login-role"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
            >
              <option value="" disabled>
                {t('auth.selectRolePlaceholder')}
              </option>
              <option value="admin">{t('auth.roles.admin')}</option>
              <option value="educator">{t('auth.roles.educator')}</option>
              <option value="citizen">{t('auth.roles.citizen')}</option>
              <option value="legalExpert">{t('auth.roles.legalExpert')}</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="login-email"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1"
            >
              {t('auth.emailLabel')}
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1"
            >
              {t('auth.passwordLabel')}
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-civic-navy dark:bg-civic-saffron text-white dark:text-civic-navy font-bold text-sm hover:opacity-95 disabled:opacity-60 transition-opacity"
          >
            {loading ? 'Signing in...' : t('auth.loginButton')}
          </button>
        </form>

        <p className="text-center text-xs text-slate-600 dark:text-slate-300 mt-6">
          {t('auth.noAccount')}{' '}
          <Link
            to="/register"
            className="font-bold text-civic-saffron-dark dark:text-civic-saffron hover:underline"
          >
            {t('nav.register')}
          </Link>
        </p>
      </div>
    </div>
  );
}
