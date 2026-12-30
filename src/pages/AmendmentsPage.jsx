import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Landmark, Search, Calendar, Sparkles } from 'lucide-react';
import { pickText } from '../i18n';
import { useAccessibilityStore } from '../store/useAccessibilityStore';
import { usePortalStore } from '../store/usePortalStore';
import { useDebounce } from '../hooks/useDebounce';
import ReadAloudButton from '../components/common/ReadAloudButton';
import EmptyState from '../components/common/EmptyState';

export default function AmendmentsPage() {
  const { language } = useAccessibilityStore();
  const { getMergedAmendments } = usePortalStore();
  const [query, setQuery] = useState('');
  const debounced = useDebounce(query, 250);

  const amendments = getMergedAmendments();

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    if (!q) return amendments;
    return amendments.filter((am) => {
      const hay = [
        am.number,
        String(am.year),
        pickText(am.title, language),
        pickText(am.summary, language),
        pickText(am.impact, language),
        ...(am.tags || []),
        ...(am.affectedArticles || []),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [amendments, debounced, language]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="max-w-3xl mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-civic-saffron-dark dark:text-civic-saffron mb-2">
          <Landmark className="w-4 h-4" aria-hidden="true" />
          Living Constitution Under Article 368
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mb-3">
          Major Constitutional Amendments
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base">
          Explore key Amendments—including the 42nd, 44th, 61st, 73rd/74th, 86th, 101st, and 106th—and see how each reform changed citizens’ everyday rights.
        </p>
      </div>

      {/* Filter search */}
      <div className="relative max-w-md mb-8">
        <Search
          className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search amendments (e.g. 42nd, 1976, voting, GST)..."
          aria-label="Search amendments"
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-civic-indigo border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matching amendments found"
          description="Try searching by amendment number like '42nd', year like '1992', or keyword like 'education'."
          action={
            <button
              type="button"
              onClick={() => setQuery('')}
              className="px-4 py-2 rounded-lg bg-civic-navy text-white text-sm font-semibold"
            >
              Show all amendments
            </button>
          }
        />
      ) : (
        <ol className="relative border-l-2 border-[#ff9933]/50 pl-6 space-y-8 ml-2">
          {filtered.map((am) => {
            const title = pickText(am.title, language);
            const summary = pickText(am.summary, language);
            const impact = pickText(am.impact, language);

            return (
              <li key={am.number} className="relative">
                <span
                  className="absolute -left-[33px] top-6 w-4 h-4 rounded-full bg-[#ff9933] border-4 border-civic-ivory dark:border-civic-navy"
                  aria-hidden="true"
                />

                <div className="rounded-2xl bg-white dark:bg-civic-indigo/80 border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-civic-navy text-civic-saffron dark:bg-civic-saffron dark:text-civic-navy">
                        {am.number} Amendment
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-300">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                        {am.year}
                      </span>
                    </div>
                    <ReadAloudButton
                      text={`${am.number} Amendment, ${am.year}. ${title}. ${summary}. Impact: ${impact}`}
                      id={`am-${am.number}`}
                    />
                  </div>

                  <h2 className="font-serif text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2">
                    {title}
                  </h2>
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed mb-4">
                    {summary}
                  </p>

                  <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 p-3.5 mb-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 mb-1 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      Why It Matters to Citizens
                    </p>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                      {impact}
                    </p>
                  </div>

                  {am.affectedArticles?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Related Articles:
                      </span>
                      {am.affectedArticles.map((num) => (
                        <Link
                          key={num}
                          to={`/articles/${encodeURIComponent(num)}`}
                          className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-civic-navy dark:text-civic-saffron font-medium hover:bg-civic-saffron/20"
                        >
                          Art. {num}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
