import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, Filter, RotateCcw } from 'lucide-react';
import { ARTICLE_CATEGORIES, SITUATION_CHIPS } from '../data/articlesData';
import { pickText } from '../i18n';
import { useAccessibilityStore } from '../store/useAccessibilityStore';
import { usePortalStore } from '../store/usePortalStore';
import { useDebounce } from '../hooks/useDebounce';
import ArticleCard from '../components/articles/ArticleCard';
import EmptyState from '../components/common/EmptyState';
import { SkeletonGrid } from '../components/common/Skeletons';

export default function ArticlesPage() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { language } = useAccessibilityStore();
  const { getMergedArticles, overlaysLoading } = usePortalStore();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [partFilter, setPartFilter] = useState('all');
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    const paramQ = searchParams.get('q');
    const paramCat = searchParams.get('category');
    if (paramQ !== null) setQuery(paramQ);
    if (paramCat !== null) setCategory(paramCat);
  }, [searchParams]);

  const articles = getMergedArticles();

  const uniqueParts = useMemo(() => {
    return Array.from(new Set(articles.map((a) => a.part)));
  }, [articles]);

  const filteredArticles = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    const extractedNum = q.match(/^(?:art(?:icle)?\.?\s*)?(\d+[a-z]?)$/i)?.[1]?.toUpperCase();

    return articles.filter((art) => {
      if (category !== 'all' && art.category !== category) return false;
      if (partFilter !== 'all' && art.part !== partFilter) return false;
      if (verifiedOnly && !art.verified) return false;

      if (!q) return true;

      if (extractedNum && art.number.toUpperCase().startsWith(extractedNum)) {
        return true;
      }

      const haystack = [
        art.number,
        art.part,
        art.partTitle,
        art.title?.en,
        art.title?.hi,
        art.title?.te,
        art.summary?.en,
        art.summary?.hi,
        art.summary?.te,
        art.example?.en,
        art.whyItMatters?.en,
        ...(art.tags || []),
        ...(art.situations || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [articles, category, partFilter, verifiedOnly, debouncedQuery]);

  const resetFilters = () => {
    setQuery('');
    setCategory('all');
    setPartFilter('all');
    setVerifiedOnly(false);
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="max-w-3xl mb-8">
        <h1 className="font-serif text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mb-2">
          {t('articles.title')}
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base">
          {t('articles.subtitle')}
        </p>
      </div>

      {/* Search and Filters Toolbar */}
      <div className="rounded-2xl bg-white dark:bg-civic-indigo/80 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm mb-6 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-6 relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('articles.searchPlaceholder')}
              aria-label={t('articles.searchPlaceholder')}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="category-filter" className="sr-only">
              Filter by category
            </label>
            <select
              id="category-filter"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
            >
              {ARTICLE_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {pickText(cat.label, language)}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <label htmlFor="part-filter" className="sr-only">
              Filter by Part
            </label>
            <select
              id="part-filter"
              value={partFilter}
              onChange={(e) => setPartFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
            >
              <option value="all">{t('articles.allParts')}</option>
              {uniqueParts.map((part) => (
                <option key={part} value={part}>
                  {part}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Situation quick-filter chips + verified checkbox */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1 inline-flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" aria-hidden="true" />
              Situations:
            </span>
            {SITUATION_CHIPS.map((chip) => (
              <button
                key={chip.query}
                type="button"
                onClick={() => setQuery(chip.query)}
                className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                  query.toLowerCase() === chip.query
                    ? 'bg-civic-saffron text-civic-navy border-civic-saffron font-semibold'
                    : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-civic-saffron'
                }`}
              >
                {pickText(chip.label, language)}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="rounded border-slate-300 text-emerald-600 focus:ring-civic-saffron"
              />
              <span>{t('articles.verifiedOnly')}</span>
            </label>

            {(query || category !== 'all' || partFilter !== 'all' || verifiedOnly) && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-civic-saffron-dark dark:text-civic-saffron hover:underline"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-4" aria-live="polite">
        Showing {filteredArticles.length} of {articles.length} Articles
      </p>

      {overlaysLoading && articles.length === 0 ? (
        <SkeletonGrid count={6} />
      ) : filteredArticles.length === 0 ? (
        <EmptyState
          title={t('articles.noResultsTitle')}
          description={t('articles.noResultsBody')}
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-lg bg-civic-navy text-white text-sm font-semibold"
            >
              Reset all filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredArticles.map((article) => (
            <ArticleCard key={article.number} article={article} />
          ))}
        </div>
      )}
    </div>
  );
}
