import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Layers, BookOpen, Shield, ArrowRight } from 'lucide-react';
import { CONSTITUTION_PARTS, CONSTITUTION_SCHEDULES } from '../data/partsSchedulesData';
import { pickText } from '../i18n';
import { useAccessibilityStore } from '../store/useAccessibilityStore';
import { usePortalStore } from '../store/usePortalStore';
import ArticleCard from '../components/articles/ArticleCard';

export default function PartsSchedulesPage() {
  const { language } = useAccessibilityStore();
  const { getMergedArticles } = usePortalStore();
  const [activeTab, setActiveTab] = useState('parts');

  const allArticles = getMergedArticles();
  const fundamentalRights = allArticles.filter((a) => a.category === 'fundamental-rights');
  const directivePrinciples = allArticles.filter((a) => a.category === 'directive-principles');
  const fundamentalDuties = allArticles.filter((a) => a.category === 'fundamental-duties');

  const tabs = [
    { id: 'parts', label: 'All 22 Parts (I–XXII)' },
    { id: 'schedules', label: '12 Schedules' },
    { id: 'fr', label: 'Fundamental Rights (12–35)' },
    { id: 'dpsp', label: 'Directive Principles (36–51)' },
    { id: 'fd', label: 'Fundamental Duties (51A)' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="max-w-3xl mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-civic-saffron-dark dark:text-civic-saffron mb-2">
          <Layers className="w-4 h-4" aria-hidden="true" />
          Structure of the Constitution of India
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mb-3">
          Parts & Schedules
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base">
          Explore all 22 Parts (I–XXII), the 12 Schedules, and jump straight into Fundamental Rights (Arts. 12–35), Directive Principles (Arts. 36–51), and Fundamental Duties (Art. 51A).
        </p>
      </div>

      {/* Interactive Tabs */}
      <div
        className="flex flex-wrap gap-2 mb-8 pb-4 border-b border-slate-200 dark:border-slate-800"
        role="tablist"
        aria-label="Constitution Structure Tabs"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-civic-navy text-civic-saffron dark:bg-civic-saffron dark:text-civic-navy shadow-sm'
                : 'bg-white dark:bg-civic-indigo text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-civic-saffron'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'parts' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {CONSTITUTION_PARTS.map((item) => (
            <div
              key={item.part}
              className={`rounded-2xl bg-white dark:bg-civic-indigo/80 border p-5 shadow-sm flex flex-col ${
                item.highlightGroup
                  ? 'border-civic-saffron/60 ring-1 ring-civic-saffron/20'
                  : 'border-slate-200 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-civic-navy text-civic-saffron dark:bg-civic-saffron dark:text-civic-navy">
                  {item.part}
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-300">
                  Arts. {item.articles}
                </span>
              </div>

              <h2 className="font-serif text-base font-bold text-slate-900 dark:text-white mb-2">
                {pickText(item.title, language)}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-4 flex-1">
                {pickText(item.summary, language)}
              </p>

              {item.featuredArticles.length > 0 && (
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5">
                  {item.featuredArticles.map((num) => (
                    <Link
                      key={num}
                      to={`/articles/${encodeURIComponent(num)}`}
                      className="text-xs px-2.5 py-1 rounded-md bg-amber-50 dark:bg-slate-800 text-civic-navy dark:text-civic-saffron font-medium hover:bg-civic-saffron hover:text-civic-navy transition-colors"
                    >
                      Art. {num}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {activeTab === 'schedules' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {CONSTITUTION_SCHEDULES.map((sch) => (
            <div
              key={sch.number}
              className="rounded-2xl bg-white dark:bg-civic-indigo/80 border border-slate-200 dark:border-slate-800 p-5 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#138808]/15 text-[#138808] dark:text-emerald-300">
                  Schedule {sch.number}
                </span>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {sch.articles}
                </span>
              </div>
              <h2 className="font-serif text-base font-bold text-slate-900 dark:text-white mb-2">
                {pickText(sch.title, language)}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {pickText(sch.summary, language)}
              </p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'fr' && (
        <div>
          <div className="rounded-2xl bg-amber-50 dark:bg-civic-indigo/60 border border-amber-200 dark:border-slate-700 p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-civic-saffron-dark" aria-hidden="true" />
                Part III — Fundamental Rights (Articles 12–35)
              </h2>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-1">
                Directly enforceable in High Courts (Art. 226) and the Supreme Court (Art. 32).
              </p>
            </div>
            <Link
              to="/articles?category=fundamental-rights"
              className="inline-flex items-center gap-1 text-xs font-bold text-civic-navy dark:text-civic-saffron hover:underline shrink-0"
            >
              <span>Search in Explorer</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {fundamentalRights.map((article) => (
              <ArticleCard key={article.number} article={article} />
            ))}
          </div>
        </div>
      )}

      {activeTab === 'dpsp' && (
        <div>
          <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 p-5 mb-6">
            <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#138808]" aria-hidden="true" />
              Part IV — Directive Principles of State Policy (Articles 36–51)
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-1">
              Constitutional goals guiding Union and State governments toward social justice, legal aid, Panchayati Raj, and environmental protection.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {directivePrinciples.map((article) => (
              <ArticleCard key={article.number} article={article} />
            ))}
          </div>
        </div>
      )}

      {activeTab === 'fd' && (
        <div>
          <div className="rounded-2xl bg-slate-100 dark:bg-civic-indigo/80 border border-slate-200 dark:border-slate-700 p-5 mb-6">
            <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white mb-1">
              Part IVA — Fundamental Duties (Article 51A)
            </h2>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
              Added by the 42nd Amendment (1976) and expanded by the 86th Amendment (2002) to balance citizen rights with 11 shared responsibilities.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {fundamentalDuties.map((article) => (
              <ArticleCard key={article.number} article={article} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
