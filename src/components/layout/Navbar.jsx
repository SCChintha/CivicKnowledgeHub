import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  BookOpen,
  Menu,
  X,
  Sun,
  Moon,
  Globe,
  LogOut,
  LayoutDashboard,
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useAccessibilityStore } from '../../store/useAccessibilityStore';

const ROLE_LABELS = {
  admin: 'Admin',
  educator: 'Educator',
  citizen: 'Citizen',
  legalExpert: 'Legal Expert',
};

export default function Navbar() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { user, logout } = useAuthStore();
  const {
    theme,
    toggleTheme,
    fontSize,
    increaseFont,
    decreaseFont,
    setFontSize,
    language,
    setLanguage,
  } = useAccessibilityStore();

  const navItems = [
    { to: '/preamble', label: t('nav.preamble') },
    { to: '/parts-schedules', label: t('nav.partsSchedules') },
    { to: '/articles', label: t('nav.articles') },
    { to: '/amendments', label: t('nav.amendments') },
    { to: '/quizzes', label: t('nav.quizzes') },
    { to: '/flashcards', label: t('nav.flashcards') },
  ];

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `px-2.5 py-1.5 rounded-md text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#ff9933]/20 text-[#ff9933]'
        : 'text-slate-100 hover:text-[#ff9933] hover:bg-white/5'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#050519] text-white border-b border-slate-800 shadow-md">
      {/* Tricolour civic accent strip */}
      <div className="h-1 w-full bg-gradient-to-r from-[#ff9933] via-white to-[#138808]" aria-hidden="true" />

      {/* Accessibility utility strip */}
      <div className="bg-[#0b102d] border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-300 hidden sm:inline">
            {t('app.tagline')}
          </span>

          <div className="flex items-center flex-wrap gap-2 ml-auto">
            {/* Language switcher */}
            <div className="flex items-center gap-1 bg-slate-900/90 border border-slate-700 rounded-md px-2 py-0.5">
              <Globe className="w-3.5 h-3.5 text-[#ff9933]" aria-hidden="true" />
              <label htmlFor="kyc-lang-select" className="sr-only">
                {t('a11y.language')}
              </label>
              <select
                id="kyc-lang-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                aria-label={t('a11y.language')}
                className="bg-transparent text-slate-100 text-xs py-0.5 pr-1 focus:outline-none cursor-pointer"
              >
                <option value="en" className="bg-[#050519] text-white">
                  English
                </option>
                <option value="hi" className="bg-[#050519] text-white">
                  हिन्दी (Hindi)
                </option>
                <option value="te" className="bg-[#050519] text-white">
                  తెలుగు (Telugu)
                </option>
              </select>
            </div>

            {/* Font size controls */}
            <div
              className="flex items-center border border-slate-700 rounded-md overflow-hidden bg-slate-900/90"
              role="group"
              aria-label={t('a11y.fontSize')}
            >
              <button
                type="button"
                onClick={decreaseFont}
                disabled={fontSize === 'sm'}
                aria-label={t('a11y.decreaseFont')}
                className="px-2 py-0.5 hover:bg-slate-800 disabled:opacity-40 text-slate-100"
              >
                A-
              </button>
              <button
                type="button"
                onClick={() => setFontSize('md')}
                aria-label={t('a11y.resetFont')}
                className="px-2 py-0.5 border-x border-slate-700 hover:bg-slate-800 text-slate-100"
              >
                A
              </button>
              <button
                type="button"
                onClick={increaseFont}
                disabled={fontSize === 'xl'}
                aria-label={t('a11y.increaseFont')}
                className="px-2 py-0.5 hover:bg-slate-800 disabled:opacity-40 text-slate-100"
              >
                A+
              </button>
            </div>

            {/* Theme toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? t('a11y.lightMode') : t('a11y.darkMode')}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-slate-700 bg-slate-900/90 hover:bg-slate-800 text-slate-100"
            >
              {theme === 'dark' ? (
                <Sun className="w-3.5 h-3.5 text-[#ff9933]" aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-[#ff9933]" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {theme === 'dark' ? 'Light' : 'Dark'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3">
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 group rounded-md px-1 py-1"
            onClick={() => setMobileOpen(false)}
          >
            <span className="w-9 h-9 rounded-lg bg-[#ff9933] text-[#050519] flex items-center justify-center shadow-sm">
              <BookOpen className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-serif font-bold text-base sm:text-lg tracking-tight text-white group-hover:text-[#ff9933] transition-colors">
              {t('app.title')}
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            {user ? (
              <>
                <span className="text-xs px-2.5 py-1 rounded-full bg-[#138808]/25 text-emerald-200 border border-[#138808]/50 font-medium">
                  {ROLE_LABELS[user.role] || user.role}
                </span>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#ff9933] text-[#050519] font-semibold text-sm hover:bg-amber-400 transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                  <span>{t('nav.dashboard')}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-700 text-slate-200 hover:bg-slate-800 text-sm"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                  <span>{t('nav.logout')}</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3 py-1.5 rounded-md text-sm font-medium text-slate-100 hover:text-[#ff9933] border border-slate-700 hover:border-[#ff9933]/60 transition-colors"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 py-1.5 rounded-md text-sm font-semibold bg-[#ff9933] text-[#050519] hover:bg-amber-400 transition-colors"
                >
                  {t('nav.register')}
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden p-2 rounded-md text-slate-200 hover:bg-slate-800"
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="lg:hidden bg-[#0b102d] border-t border-slate-800 px-4 py-4 space-y-2"
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            <NavLink to="/" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              {t('nav.home')}
            </NavLink>
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={navLinkClass}
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
            {user ? (
              <>
                <div className="text-xs text-slate-300 px-2">
                  Signed in as <strong>{user.name}</strong> ({ROLE_LABELS[user.role]})
                </div>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center px-3 py-2 rounded-md bg-[#ff9933] text-[#050519] font-semibold text-sm"
                >
                  {t('nav.dashboard')}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-center px-3 py-2 rounded-md border border-slate-700 text-slate-100 text-sm"
                >
                  {t('nav.logout')}
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="text-center px-3 py-2 rounded-md border border-slate-700 text-slate-100 text-sm font-medium"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="text-center px-3 py-2 rounded-md bg-[#ff9933] text-[#050519] text-sm font-semibold"
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
