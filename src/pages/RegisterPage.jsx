import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { UserPlus, Info } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { usePortalStore } from '../store/usePortalStore';
import { useAccessibilityStore } from '../store/useAccessibilityStore';

export default function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { register, loading } = useAuthStore();
  const { loadProgress } = usePortalStore();
  const { language: uiLang, setLanguage } = useAccessibilityStore();

  const [role, setRole] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [language, setPrefLanguage] = useState(uiLang || 'en');
  const [classCode, setClassCode] = useState('');
  const [institution, setInstitution] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!role) {
      setError('Please select a role.');
      return;
    }

    try {
      await register({
        name,
        email,
        password,
        role,
        language,
        classCode: role === 'citizen' && classCode.trim() ? classCode.trim().toUpperCase() : null,
        institution: role === 'educator' ? institution : '',
        specialization: role === 'legalExpert' ? specialization : '',
      });
      setLanguage(language);
      await loadProgress(true);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed.');
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-10 sm:py-14">
      <div className="rounded-3xl bg-white dark:bg-civic-indigo/90 border border-slate-200 dark:border-slate-800 shadow-lg p-6 sm:p-8">
        <div className="text-center mb-6">
          <span className="w-12 h-12 rounded-2xl bg-[#ff9933] text-[#050519] inline-flex items-center justify-center mb-3">
            <UserPlus className="w-6 h-6" aria-hidden="true" />
          </span>
          <h1 className="font-serif text-2xl font-black text-slate-900 dark:text-white">
            {t('auth.registerTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
            {t('auth.registerSubtitle')}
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
              htmlFor="register-role"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1"
            >
              {t('auth.roleLabel')}
            </label>
            <select
              id="register-role"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
            >
              <option value="" disabled>
                {t('auth.selectRolePlaceholder')}
              </option>
              <option value="educator">{t('auth.roles.educator')}</option>
              <option value="citizen">{t('auth.roles.citizen')}</option>
              <option value="legalExpert">{t('auth.roles.legalExpert')}</option>
            </select>
          </div>

          {(role === 'educator' || role === 'legalExpert') && (
            <div className="rounded-xl bg-amber-50 dark:bg-slate-900 border border-amber-200 dark:border-amber-800 p-3 flex items-start gap-2 text-xs text-amber-900 dark:text-amber-200">
              <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {role === 'educator'
                  ? 'Educator accounts require Admin approval before creating classes or publishing quizzes.'
                  : 'Legal Expert accounts require Admin approval before verifying articles or adding landmark cases.'}
              </span>
            </div>
          )}

          <div>
            <label
              htmlFor="register-name"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1"
            >
              {t('auth.nameLabel')}
            </label>
            <input
              id="register-name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ananya Sharma"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1"
            >
              {t('auth.emailLabel')}
            </label>
            <input
              id="register-email"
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
              htmlFor="register-password"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1"
            >
              {t('auth.passwordLabel')}
            </label>
            <input
              id="register-password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label
              htmlFor="register-language"
              className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1"
            >
              {t('auth.languageLabel')}
            </label>
            <select
              id="register-language"
              value={language}
              onChange={(e) => setPrefLanguage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="te">తెలుగు (Telugu)</option>
            </select>
          </div>

          {role === 'citizen' && (
            <div>
              <label
                htmlFor="register-classcode"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1"
              >
                {t('auth.classCodeLabel')}
              </label>
              <input
                id="register-classcode"
                type="text"
                value={classCode}
                onChange={(e) => setClassCode(e.target.value.toUpperCase())}
                placeholder="e.g. CIVICS101"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white uppercase"
              />
            </div>
          )}

          {role === 'educator' && (
            <div>
              <label
                htmlFor="register-institution"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1"
              >
                {t('auth.institutionLabel')}
              </label>
              <input
                id="register-institution"
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                placeholder="National Public School / Law College"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
              />
            </div>
          )}

          {role === 'legalExpert' && (
            <div>
              <label
                htmlFor="register-specialization"
                className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1"
              >
                {t('auth.specializationLabel')}
              </label>
              <input
                id="register-specialization"
                type="text"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                placeholder="Constitutional Law & Fundamental Rights"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#ff9933] text-[#050519] font-bold text-sm hover:bg-amber-400 disabled:opacity-60 transition-colors"
          >
            {loading ? 'Creating account...' : t('auth.registerButton')}
          </button>
        </form>

        <p className="text-center text-xs text-slate-600 dark:text-slate-300 mt-6">
          {t('auth.haveAccount')}{' '}
          <Link
            to="/login"
            className="font-bold text-civic-navy dark:text-civic-saffron hover:underline"
          >
            {t('nav.login')}
          </Link>
        </p>
      </div>
    </div>
  );
}
