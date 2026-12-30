import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  CheckCircle2,
  Scale,
  BookMarked,
  Sparkles,
  Gavel,
  Award,
} from 'lucide-react';
import { pickText } from '../i18n';
import { useAccessibilityStore } from '../store/useAccessibilityStore';
import { useAuthStore } from '../store/useAuthStore';
import { usePortalStore } from '../store/usePortalStore';
import VerifiedBadge from '../components/common/VerifiedBadge';
import ReadAloudButton from '../components/common/ReadAloudButton';
import EmptyState from '../components/common/EmptyState';

export default function ArticleDetailPage() {
  const { number } = useParams();
  const { t } = useTranslation();
  const { language } = useAccessibilityStore();
  const { user } = useAuthStore();
  const { getMergedArticles, progress, markArticleRead } = usePortalStore();
  const [badgeToast, setBadgeToast] = useState([]);

  const articles = getMergedArticles();
  const targetNum = decodeURIComponent(number || '').toUpperCase();
  const article = articles.find((a) => a.number.toUpperCase() === targetNum);

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          title={`Article ${targetNum} is not in our plain-language guide yet`}
          description="Browse all available Articles or explore Parts & Schedules to see where this Article fits in the Constitution."
          action={
            <Link
              to="/articles"
              className="px-4 py-2 rounded-lg bg-civic-navy text-white text-sm font-semibold"
            >
              Back to Articles
            </Link>
          }
        />
      </div>
    );
  }

  const title = pickText(article.title, language);
  const summary = pickText(article.summary, language);
  const example = pickText(article.example, language);
  const whyItMatters = pickText(article.whyItMatters, language);
  const isRead = progress?.readArticles?.includes(article.number);

  const relatedDocs = articles.filter((a) =>
    (article.relatedArticles || []).includes(a.number)
  );

  const handleMarkRead = async () => {
    const newBadges = await markArticleRead(article.number, Boolean(user));
    if (newBadges && newBadges.length > 0) {
      setBadgeToast(newBadges);
    }
  };

  const audioScript = `Article ${article.number}: ${title}. ${summary}. Real-life example: ${example}. Why it matters to you: ${whyItMatters}`;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <Link
        to="/articles"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-civic-navy dark:hover:text-civic-saffron mb-6"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to all Articles</span>
      </Link>

      {badgeToast.length > 0 && (
        <div
          role="status"
          className="mb-6 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-700 p-4 flex items-center gap-3"
        >
          <Award className="w-6 h-6 text-[#138808] dark:text-emerald-400 shrink-0" />
          <div>
            <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
              Badge Unlocked: {badgeToast.map((b) => b.name).join(', ')}!
            </p>
            <p className="text-xs text-emerald-800 dark:text-emerald-300">
              View all your civic badges on your Dashboard.
            </p>
          </div>
        </div>
      )}

      <article className="rounded-3xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3.5 py-1 rounded-full text-sm font-bold bg-civic-navy text-civic-saffron dark:bg-civic-saffron dark:text-civic-navy">
              Article {article.number}
            </span>
            <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
              {article.part} — {article.partTitle}
            </span>
          </div>

          {article.verified && <VerifiedBadge reviewerName={article.verifiedByName} />}
        </div>

        <h1 className="font-serif text-2xl sm:text-4xl font-black text-slate-900 dark:text-white leading-tight mb-5">
          {title}
        </h1>

        <div className="flex flex-wrap items-center gap-3 pb-6 mb-6 border-b border-slate-100 dark:border-slate-800">
          <ReadAloudButton text={audioScript} id={`detail-${article.number}`} />
          <button
            type="button"
            onClick={handleMarkRead}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
              isRead
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>{isRead ? t('articles.markedRead') : t('articles.markAsRead')}</span>
          </button>
        </div>

        <section className="space-y-6">
          <div>
            <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white mb-2">
              Plain-Language Explanation
            </h2>
            <p className="text-base text-slate-700 dark:text-slate-200 leading-relaxed">
              {summary}
            </p>
          </div>

          {article.officialClause && (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-900/80 border-l-4 border-civic-navy dark:border-civic-saffron p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                Official Constitutional Provision
              </p>
              <p className="text-sm font-serif italic text-slate-800 dark:text-slate-200">
                {article.officialClause}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-amber-50/90 dark:bg-slate-900/70 border border-amber-200 dark:border-slate-700 p-5">
              <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-civic-saffron mb-2 flex items-center gap-1.5">
                <BookMarked className="w-4 h-4" aria-hidden="true" />
                {t('articles.realLifeExample')}
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {example}
              </p>
            </div>

            <div className="rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 p-5">
              <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 mb-2 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                {t('articles.whyItMatters')}
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                {whyItMatters}
              </p>
            </div>
          </div>

          {/* Legal Expert Note (if present in MongoDB) */}
          {article.expertNote && (
            <div className="rounded-2xl bg-indigo-50/80 dark:bg-slate-900/90 border border-indigo-200 dark:border-indigo-800 p-5">
              <h2 className="font-sans text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300 mb-2 flex items-center gap-1.5">
                <Scale className="w-4 h-4" aria-hidden="true" />
                {t('articles.expertNote')}
                {article.verifiedByName ? ` — ${article.verifiedByName}` : ''}
              </h2>
              <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                {article.expertNote}
              </p>
            </div>
          )}

          {/* Landmark Cases */}
          {article.landmarkCases?.length > 0 && (
            <div>
              <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <Gavel className="w-5 h-5 text-civic-saffron-dark dark:text-civic-saffron" aria-hidden="true" />
                {t('articles.landmarkCases')}
              </h2>
              <div className="space-y-3">
                {article.landmarkCases.map((c, i) => (
                  <div
                    key={`${c.title}-${i}`}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <h3 className="font-serif text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                        {c.title} ({c.year})
                      </h3>
                      {c.citation && (
                        <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                          {c.citation}
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {c.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Related Articles */}
          {relatedDocs.length > 0 && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <h2 className="font-serif text-base font-bold text-slate-900 dark:text-white mb-3">
                {t('articles.relatedArticles')}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {relatedDocs.map((rel) => (
                  <Link
                    key={rel.number}
                    to={`/articles/${encodeURIComponent(rel.number)}`}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 p-3.5 hover:border-civic-saffron transition-colors flex items-center justify-between gap-3"
                  >
                    <div>
                      <span className="text-xs font-bold text-civic-saffron-dark dark:text-civic-saffron">
                        Article {rel.number}
                      </span>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {pickText(rel.title, language)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      </article>
    </div>
  );
}
