import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Search,
  Scale,
  BookOpenCheck,
  Layers,
  Landmark,
  HelpCircle,
  Brain,
  ArrowRight,
  ShieldCheck,
  GraduationCap,
  Users,
  Settings,
} from 'lucide-react';
import { SITUATION_CHIPS } from '../data/articlesData';
import { pickText } from '../i18n';
import { useAccessibilityStore } from '../store/useAccessibilityStore';
import { usePortalStore } from '../store/usePortalStore';
import ArticleCard from '../components/articles/ArticleCard';

export default function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { language } = useAccessibilityStore();
  const { getMergedArticles } = usePortalStore();

  const [heroSearch, setHeroSearch] = useState('');

  const featuredArticles = getMergedArticles().filter((a) =>
    ['14', '19', '21', '21A', '22', '32'].includes(a.number)
  );

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = heroSearch.trim();
    navigate(q ? `/articles?q=${encodeURIComponent(q)}` : '/articles');
  };

  const modules = [
    {
      to: '/preamble',
      icon: Scale,
      title: 'Interactive Preamble',
      desc: 'Tap Sovereign, Socialist, Secular, Democratic, Republic, Justice & Liberty to understand every promise.',
      accent: 'border-t-4 border-t-[#ff9933]',
    },
    {
      to: '/parts-schedules',
      icon: Layers,
      title: 'Parts I–XXII & 12 Schedules',
      desc: 'Navigate Fundamental Rights (12–35), Directive Principles (36–51), Duties (51A), and all 12 Schedules.',
      accent: 'border-t-4 border-t-[#138808]',
    },
    {
      to: '/amendments',
      icon: Landmark,
      title: 'Landmark Amendments',
      desc: 'See how the 42nd, 44th, 61st, 73rd/74th, 86th, 101st, and 106th Amendments shaped daily life.',
      accent: 'border-t-4 border-t-civic-navy dark:border-t-amber-400',
    },
    {
      to: '/articles',
      icon: BookOpenCheck,
      title: 'Plain-Language Articles',
      desc: 'Search 30+ Articles by number, keyword, or real-life situation with audio read-aloud.',
      accent: 'border-t-4 border-t-[#ff9933]',
    },
    {
      to: '/quizzes',
      icon: HelpCircle,
      title: 'Scenario Quizzes',
      desc: 'Solve real-world civic dilemmas, read instant explanations, and earn badges & streaks.',
      accent: 'border-t-4 border-t-[#138808]',
    },
    {
      to: '/flashcards',
      icon: Brain,
      title: 'Flip Flashcards',
      desc: '40+ quick constitutional flashcards with flip animations and "I know this" mastery tracking.',
      accent: 'border-t-4 border-t-civic-navy dark:border-t-amber-400',
    },
  ];

  const civicRoles = [
    {
      icon: Users,
      role: 'Citizen',
      desc: 'Learn freely as a guest or create an account to save articles read, flashcard mastery, streaks, and badges.',
    },
    {
      icon: GraduationCap,
      role: 'Educator',
      desc: 'Create class codes, assign curated article study lists & scenario quizzes, and view student progress analytics.',
    },
    {
      icon: ShieldCheck,
      role: 'Legal Expert',
      desc: 'Verify plain-language explanations, attach Expert Notes and Landmark Supreme Court cases, and issue Verified badges.',
    },
    {
      icon: Settings,
      role: 'Admin',
      desc: 'Approve Educator & Legal Expert accounts, oversee content quality, and track portal engagement analytics.',
    },
  ];

  return (
    <div>
      {/* Civic Hero */}
      <section className="bg-gradient-to-b from-[#050519] via-[#0b133b] to-[#131f54] text-white py-14 sm:py-20 px-4 border-b-4 border-[#ff9933]">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-[#ff9933] border border-[#ff9933]/30 mb-5">
              <span className="w-2 h-2 rounded-full bg-[#138808]" aria-hidden="true" />
              {t('home.badge')}
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-black tracking-tight leading-tight mb-5">
              {t('home.heroTitle')}
            </h1>
            <p className="text-base sm:text-lg text-slate-200 leading-relaxed mb-8">
              {t('home.heroSubtitle')}
            </p>
          </div>

          {/* Search Form */}
          <form
            onSubmit={handleSearchSubmit}
            className="max-w-3xl flex flex-col sm:flex-row gap-3 mb-5"
            role="search"
            aria-label="Search the Constitution"
          >
            <div className="relative flex-1">
              <Search
                className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                placeholder={t('home.searchPlaceholder')}
                aria-label={t('home.searchPlaceholder')}
                className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white text-slate-900 placeholder:text-slate-500 text-sm sm:text-base shadow-lg border border-transparent focus:border-[#ff9933]"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3.5 rounded-xl bg-[#ff9933] text-[#050519] font-bold text-sm sm:text-base hover:bg-amber-400 transition-colors shadow-lg shrink-0"
            >
              {t('home.searchCta')}
            </button>
          </form>

          {/* Real-life situation chips */}
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2.5">
              {t('home.situationHeading')}
            </p>
            <div className="flex flex-wrap gap-2">
              {SITUATION_CHIPS.slice(0, 6).map((chip) => (
                <button
                  key={chip.query}
                  type="button"
                  onClick={() => navigate(`/articles?q=${encodeURIComponent(chip.query)}`)}
                  className="text-xs px-3 py-1.5 rounded-full bg-white/10 hover:bg-[#ff9933] hover:text-[#050519] text-slate-100 border border-white/15 transition-colors"
                >
                  “{pickText(chip.label, language)}”
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/articles"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white text-civic-navy font-semibold text-sm hover:bg-slate-100 transition-colors"
            >
              <span>{t('home.exploreArticles')}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/quizzes"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-emerald-400/50 bg-[#138808]/25 text-white font-semibold text-sm hover:bg-[#138808]/40 transition-colors"
            >
              <span>{t('home.startQuiz')}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Interactive Modules */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="mb-8">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-2">
            {t('home.modulesHeading')}
          </h2>
          <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base max-w-2xl">
            {t('home.modulesSub')}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.to}
                to={mod.to}
                className={`group rounded-2xl bg-white dark:bg-civic-indigo/80 border border-slate-200 dark:border-slate-800 ${mod.accent} p-6 shadow-sm hover:shadow-md transition-all flex flex-col`}
              >
                <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-slate-800 text-civic-navy dark:text-civic-saffron flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white mb-2 group-hover:text-civic-saffron-dark dark:group-hover:text-civic-saffron transition-colors">
                  {mod.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4 flex-1">
                  {mod.desc}
                </p>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-civic-navy dark:text-civic-saffron">
                  <span>Open module</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Fundamental Rights */}
      <section className="bg-civic-parchment/70 dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800 py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-2">
                {t('home.featuredHeading')}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Core Fundamental Rights from Part III explained with everyday examples.
              </p>
            </div>
            <Link
              to="/articles?category=fundamental-rights"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-civic-navy dark:text-civic-saffron hover:underline"
            >
              <span>View all Articles</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredArticles.slice(0, 6).map((article) => (
              <ArticleCard key={article.number} article={article} />
            ))}
          </div>
        </div>
      </section>

      {/* Civic Roles Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-2">
            {t('home.rolesHeading')}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Role-based tools powered by MongoDB authentication and verified constitutional scholarship.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {civicRoles.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.role}
                className="rounded-2xl bg-white dark:bg-civic-indigo/70 border border-slate-200 dark:border-slate-800 p-5"
              >
                <Icon className="w-6 h-6 text-[#ff9933] mb-3" aria-hidden="true" />
                <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white mb-1.5">
                  {item.role}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
