import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle2, Sparkles, BookMarked } from 'lucide-react';
import { pickText } from '../../i18n';
import { useAccessibilityStore } from '../../store/useAccessibilityStore';
import { useAuthStore } from '../../store/useAuthStore';
import { usePortalStore } from '../../store/usePortalStore';
import VerifiedBadge from '../common/VerifiedBadge';
import ReadAloudButton from '../common/ReadAloudButton';

export default function ArticleCard({ article }) {
  const { t } = useTranslation();
  const { language } = useAccessibilityStore();
  const { user } = useAuthStore();
  const { progress, markArticleRead } = usePortalStore();

  const title = pickText(article.title, language);
  const summary = pickText(article.summary, language);
  const example = pickText(article.example, language);
  const whyItMatters = pickText(article.whyItMatters, language);

  const isRead = progress?.readArticles?.includes(article.number);
  const audioText = `Article ${article.number}: ${title}. ${summary}. ${t('articles.realLifeExample')}: ${example}. ${t('articles.whyItMatters')}: ${whyItMatters}`;

  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-civic-indigo/80 shadow-sm hover:shadow-md transition-shadow p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-civic-navy text-civic-saffron dark:bg-civic-saffron dark:text-civic-navy">
            Article {article.number}
          </span>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-300">
            {article.part}
          </span>
        </div>

        {article.verified && <VerifiedBadge reviewerName={article.verifiedByName} />}
      </div>

      <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white leading-snug mb-2">
        <Link
          to={`/articles/${encodeURIComponent(article.number)}`}
          className="hover:text-civic-saffron-dark dark:hover:text-civic-saffron transition-colors"
        >
          {title}
        </Link>
      </h3>

      <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed mb-4">
        {summary}
      </p>

      <div className="space-y-2.5 mb-4">
        <div className="rounded-xl bg-amber-50/80 dark:bg-slate-900/70 border border-amber-200/80 dark:border-slate-700 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-amber-900 dark:text-civic-saffron mb-1 flex items-center gap-1.5">
            <BookMarked className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('articles.realLifeExample')}</span>
          </p>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {example}
          </p>
        </div>

        <div className="rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/60 p-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-emerald-900 dark:text-emerald-300 mb-1 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('articles.whyItMatters')}</span>
          </p>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {whyItMatters}
          </p>
        </div>
      </div>

      {article.relatedArticles?.length > 0 && (
        <div className="mb-4">
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
            {t('articles.relatedArticles')}:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {article.relatedArticles.map((rel) => (
              <Link
                key={rel}
                to={`/articles/${encodeURIComponent(rel)}`}
                className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-civic-saffron/20 hover:text-civic-navy dark:hover:text-civic-saffron transition-colors"
              >
                Art. {rel}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-auto pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ReadAloudButton text={audioText} id={`art-card-${article.number}`} />
          <button
            type="button"
            onClick={() => markArticleRead(article.number, Boolean(user))}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
              isRead
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isRead ? t('articles.markedRead') : t('articles.markAsRead')}</span>
          </button>
        </div>

        <Link
          to={`/articles/${encodeURIComponent(article.number)}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-civic-navy dark:text-civic-saffron hover:underline"
        >
          <span>Details & Cases</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
