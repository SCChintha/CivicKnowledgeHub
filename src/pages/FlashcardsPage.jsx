import { useMemo, useState } from 'react';
import {
  Brain,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Lightbulb,
} from 'lucide-react';
import { ARTICLE_CATEGORIES } from '../data/articlesData';
import { pickText } from '../i18n';
import { useAccessibilityStore } from '../store/useAccessibilityStore';
import { useAuthStore } from '../store/useAuthStore';
import { usePortalStore } from '../store/usePortalStore';
import ReadAloudButton from '../components/common/ReadAloudButton';
import EmptyState from '../components/common/EmptyState';

export default function FlashcardsPage() {
  const { language } = useAccessibilityStore();
  const { user } = useAuthStore();
  const { getMergedFlashcards, progress, toggleKnownCard } = usePortalStore();

  const [category, setCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const allCards = getMergedFlashcards();
  const knownSet = useMemo(
    () => new Set(progress?.knownCards || []),
    [progress?.knownCards]
  );

  const filteredCards = useMemo(() => {
    return allCards.filter((card) => {
      if (category !== 'all' && card.category !== category) return false;
      if (statusFilter === 'known' && !knownSet.has(card._id)) return false;
      if (statusFilter === 'review' && knownSet.has(card._id)) return false;
      return true;
    });
  }, [allCards, category, statusFilter, knownSet]);

  const safeIdx = Math.min(index, Math.max(filteredCards.length - 1, 0));
  const currentCard = filteredCards[safeIdx];

  const handleStep = (delta) => {
    setFlipped(false);
    setIndex((prev) => {
      const next = prev + delta;
      if (next < 0) return filteredCards.length - 1;
      if (next >= filteredCards.length) return 0;
      return next;
    });
  };

  const masteredPercent = allCards.length
    ? Math.round((knownSet.size / allCards.length) * 100)
    : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-civic-saffron-dark dark:text-civic-saffron mb-2">
            <Brain className="w-4 h-4" aria-hidden="true" />
            Active Recall Deck ({allCards.length} Cards)
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-black text-slate-900 dark:text-white">
            Constitutional Flashcards
          </h1>
        </div>

        <div className="rounded-xl bg-white dark:bg-civic-indigo border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs sm:text-sm">
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            Mastered:{' '}
          </span>
          <span className="font-bold text-[#138808] dark:text-emerald-400">
            {knownSet.size} / {allCards.length} ({masteredPercent}%)
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
        <div>
          <label htmlFor="fc-category" className="sr-only">
            Filter flashcards by topic
          </label>
          <select
            id="fc-category"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setIndex(0);
              setFlipped(false);
            }}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-civic-indigo border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
          >
            {ARTICLE_CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {pickText(c.label, language)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="fc-status" className="sr-only">
            Filter by mastery status
          </label>
          <select
            id="fc-status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setIndex(0);
              setFlipped(false);
            }}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-civic-indigo border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
          >
            <option value="all">All Cards ({allCards.length})</option>
            <option value="review">Needs Review</option>
            <option value="known">Known Cards</option>
          </select>
        </div>
      </div>

      {filteredCards.length === 0 || !currentCard ? (
        <EmptyState
          title="No flashcards match this filter"
          description="Try switching back to 'All Cards' or choosing another category."
          action={
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setStatusFilter('all');
                setIndex(0);
              }}
              className="px-4 py-2 rounded-lg bg-civic-navy text-white text-sm font-semibold"
            >
              Show All Flashcards
            </button>
          }
        />
      ) : (
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
            <span>
              Card {safeIdx + 1} of {filteredCards.length} • Ref: {currentCard.articleNumber}
            </span>
            <span>Click card or press Space / Enter to flip</span>
          </div>

          {/* Interactive 3D Flip Card */}
          <div className="perspective-1000 mb-6">
            <div
              role="button"
              tabIndex={0}
              aria-pressed={flipped}
              aria-label={
                flipped
                  ? `Answer side: ${pickText(currentCard.back, language)}. Press to flip back.`
                  : `Question side: ${pickText(currentCard.front, language)}. Press to reveal answer.`
              }
              onClick={() => setFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              className={`relative w-full min-h-[290px] sm:min-h-[320px] cursor-pointer transition-transform duration-500 preserve-3d ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* Front */}
              <div className="absolute inset-0 backface-hidden rounded-3xl bg-gradient-to-br from-[#050519] to-[#131d4f] text-white border-2 border-[#ff9933]/50 p-6 sm:p-10 flex flex-col justify-between shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#ff9933]">
                    Question • {currentCard.articleNumber}
                  </span>
                  <RotateCw className="w-4 h-4 text-slate-300" aria-hidden="true" />
                </div>

                <p className="font-serif text-xl sm:text-2xl font-bold leading-snug text-center my-4">
                  {pickText(currentCard.front, language)}
                </p>

                {pickText(currentCard.hint, language) ? (
                  <p className="text-xs text-slate-300 text-center flex items-center justify-center gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5 text-[#ff9933]" aria-hidden="true" />
                    <span>Hint: {pickText(currentCard.hint, language)}</span>
                  </p>
                ) : (
                  <span className="text-xs text-slate-400 text-center">Tap to flip</span>
                )}
              </div>

              {/* Back */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-white dark:bg-civic-indigo border-2 border-[#138808] p-6 sm:p-10 flex flex-col justify-between shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-[#138808] dark:text-emerald-400">
                    Plain-Language Answer
                  </span>
                  <RotateCw className="w-4 h-4 text-slate-400" aria-hidden="true" />
                </div>

                <p className="text-base sm:text-xl font-medium text-slate-900 dark:text-white leading-relaxed text-center my-4">
                  {pickText(currentCard.back, language)}
                </p>

                <span className="text-xs text-slate-500 dark:text-slate-400 text-center">
                  Tap card to flip back
                </span>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label="Previous flashcard"
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-civic-indigo text-sm font-semibold"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                Prev
              </button>
              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label="Next flashcard"
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-civic-indigo text-sm font-semibold"
              >
                Next
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <ReadAloudButton
                text={`${pickText(currentCard.front, language)}. ${pickText(
                  currentCard.back,
                  language
                )}`}
                id={`fc-${currentCard._id}`}
              />
              <button
                type="button"
                aria-pressed={knownSet.has(currentCard._id)}
                onClick={() => toggleKnownCard(currentCard._id, Boolean(user))}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-colors ${
                  knownSet.has(currentCard._id)
                    ? 'bg-[#138808] text-white'
                    : 'bg-civic-navy dark:bg-civic-saffron text-white dark:text-civic-navy'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>{knownSet.has(currentCard._id) ? 'Known ✓' : 'I know this'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
