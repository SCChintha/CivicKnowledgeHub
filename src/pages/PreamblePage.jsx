import { useState } from 'react';
import { Sparkles, BookOpen, CheckCircle2 } from 'lucide-react';
import { PREAMBLE_TEXT, PREAMBLE_KEYWORDS } from '../data/preambleData';
import { pickText } from '../i18n';
import { useAccessibilityStore } from '../store/useAccessibilityStore';
import ReadAloudButton from '../components/common/ReadAloudButton';

export default function PreamblePage() {
  const { language } = useAccessibilityStore();
  const [selectedId, setSelectedId] = useState(PREAMBLE_KEYWORDS[1].id);

  const selectedKeyword =
    PREAMBLE_KEYWORDS.find((k) => k.id === selectedId) || PREAMBLE_KEYWORDS[0];

  const fullText = pickText(PREAMBLE_TEXT, language);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="max-w-3xl mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-civic-saffron-dark dark:text-civic-saffron mb-2">
          <BookOpen className="w-4 h-4" aria-hidden="true" />
          The Soul & Identity of India’s Constitution
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mb-3">
          The Preamble of India
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base">
          Tap any highlighted keyword below to discover what it means in plain language and how it shapes your daily life as a citizen.
        </p>
      </div>

      {/* Official Preamble Plaque */}
      <section
        aria-label="Official Preamble Text"
        className="rounded-3xl bg-gradient-to-br from-[#050519] to-[#111b4b] text-white p-6 sm:p-10 shadow-xl border-2 border-[#ff9933]/50 mb-10"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <span className="text-xs font-bold uppercase tracking-widest text-[#ff9933]">
            Adopted 26 November 1949 • Effective 26 January 1950
          </span>
          <ReadAloudButton
            text={fullText}
            id="preamble-full"
            className="bg-white/10 text-white border-white/25 hover:bg-white/20"
          />
        </div>

        <blockquote className="font-serif text-lg sm:text-xl leading-relaxed sm:leading-loose text-slate-100 border-l-4 border-[#ff9933] pl-4 sm:pl-6 mb-7">
          {fullText}
        </blockquote>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">
            Tap a keyword to explore its plain-language meaning:
          </p>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Preamble Keywords">
            {PREAMBLE_KEYWORDS.map((kw) => {
              const active = kw.id === selectedKeyword.id;
              return (
                <button
                  key={kw.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedId(kw.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                    active
                      ? 'bg-[#ff9933] text-[#050519] shadow-md scale-[1.02]'
                      : 'bg-white/10 text-white hover:bg-white/20 border border-white/15'
                  }`}
                >
                  {pickText(kw.term, language)}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Selected Keyword Explanation Panel */}
      <section
        aria-live="polite"
        className="rounded-2xl bg-white dark:bg-civic-indigo/80 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#138808] dark:text-emerald-400">
              Preamble Keyword Explained
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
              {pickText(selectedKeyword.term, language)}
            </h2>
          </div>

          <ReadAloudButton
            text={`${pickText(selectedKeyword.term, language)}. ${pickText(
              selectedKeyword.meaning,
              language
            )}. ${pickText(selectedKeyword.example, language)}`}
            id={`preamble-kw-${selectedKeyword.id}`}
          />
        </div>

        <p className="text-base text-slate-700 dark:text-slate-200 leading-relaxed mb-6">
          {pickText(selectedKeyword.meaning, language)}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl bg-amber-50 dark:bg-slate-900/70 border border-amber-200 dark:border-slate-700 p-4">
            <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-civic-saffron mb-1.5 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              Everyday Citizen Example
            </h3>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {pickText(selectedKeyword.example, language)}
            </p>
          </div>

          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/60 p-4">
            <h3 className="font-sans text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 mb-1.5 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              Constitutional Context
            </h3>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
              {pickText(selectedKeyword.note, language)}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
