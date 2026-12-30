import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HelpCircle,
  CheckCircle2,
  XCircle,
  Award,
  Flame,
  RotateCcw,
  GraduationCap,
} from 'lucide-react';
import { ARTICLE_CATEGORIES } from '../data/articlesData';
import { pickText } from '../i18n';
import { useAccessibilityStore } from '../store/useAccessibilityStore';
import { useAuthStore } from '../store/useAuthStore';
import { usePortalStore } from '../store/usePortalStore';
import { contentApi } from '../services/api';
import ReadAloudButton from '../components/common/ReadAloudButton';
import EmptyState from '../components/common/EmptyState';

export default function QuizzesPage() {
  const { language } = useAccessibilityStore();
  const { user } = useAuthStore();
  const { getMergedPublicQuizzes, recordQuizAttempt } = usePortalStore();

  const [category, setCategory] = useState('all');
  const [classCodeInput, setClassCodeInput] = useState(user?.classCode || '');

  useEffect(() => {
    if (user?.classCode) {
      setClassCodeInput((prev) => prev || user.classCode);
    }
  }, [user?.classCode]);
  const [activeClassInfo, setActiveClassInfo] = useState(null);
  const [classQuizzes, setClassQuizzes] = useState(null);
  const [classError, setClassError] = useState('');

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [revealed, setRevealed] = useState({});
  const [finished, setFinished] = useState(false);
  const [submitSummary, setSubmitSummary] = useState(null);

  const allPublic = getMergedPublicQuizzes();

  const questions = useMemo(() => {
    if (classQuizzes) return classQuizzes;
    const list =
      category === 'all'
        ? allPublic
        : allPublic.filter((q) => q.category === category);
    return list.slice(0, 10);
  }, [allPublic, category, classQuizzes]);

  const currentQuestion = questions[currentIdx];

  const resetRun = () => {
    setCurrentIdx(0);
    setSelectedAnswers({});
    setRevealed({});
    setFinished(false);
    setSubmitSummary(null);
  };

  const handleLoadClassQuiz = async (e) => {
    e.preventDefault();
    const code = classCodeInput.trim().toUpperCase();
    if (!code) {
      setClassQuizzes(null);
      setActiveClassInfo(null);
      setClassError('');
      resetRun();
      return;
    }
    setClassError('');
    try {
      const res = await contentApi.getClassByCode(code);
      setActiveClassInfo(res.classroom);
      setClassQuizzes(res.quizzes || []);
      resetRun();
    } catch (err) {
      setClassError(err.message || 'Class code not found.');
    }
  };

  const handleSelectOption = (qId, optionIdx) => {
    if (revealed[qId] || finished) return;
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
    setRevealed((prev) => ({ ...prev, [qId]: true }));
  };

  const handleFinish = async () => {
    let score = 0;
    const answers = [];
    for (const q of questions) {
      const sel = selectedAnswers[q._id];
      if (sel === q.correctIndex) score += 1;
      if (sel !== undefined && !String(q._id).startsWith('q-')) {
        answers.push({ questionId: q._id, selectedIndex: sel });
      }
    }

    const res = await recordQuizAttempt(
      {
        score,
        total: questions.length,
        category: activeClassInfo ? 'class' : category,
        classCode: activeClassInfo?.code || null,
        answers: answers.length > 0 ? answers : undefined,
      },
      Boolean(user)
    );

    setSubmitSummary({
      score,
      total: questions.length,
      percentage: Math.round((score / questions.length) * 100),
      ...res,
    });
    setFinished(true);
  };

  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-civic-saffron-dark dark:text-civic-saffron mb-2">
          <HelpCircle className="w-4 h-4" aria-hidden="true" />
          Scenario-Based Constitutional Learning
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-black text-slate-900 dark:text-white mb-2">
          Civic Scenario Quizzes
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Test your Constitutional instincts on real-life dilemmas. Every question explains the exact Article protecting citizens.
        </p>
      </div>

      {/* Mode Selection Bar */}
      <div className="rounded-2xl bg-white dark:bg-civic-indigo/80 border border-slate-200 dark:border-slate-800 p-4 sm:p-5 mb-8 space-y-4 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="quiz-category"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              Public Quiz Topic
            </label>
            <select
              id="quiz-category"
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setClassQuizzes(null);
                setActiveClassInfo(null);
                resetRun();
              }}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white"
            >
              {ARTICLE_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {pickText(c.label, language)}
                </option>
              ))}
            </select>
          </div>

          <form onSubmit={handleLoadClassQuiz}>
            <label
              htmlFor="class-code-quiz"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1"
            >
              Or Load Educator Class Quiz (e.g. CIVICS101)
            </label>
            <div className="flex gap-2">
              <input
                id="class-code-quiz"
                type="text"
                value={classCodeInput}
                onChange={(e) => setClassCodeInput(e.target.value.toUpperCase())}
                placeholder="Class Code"
                className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white uppercase"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-civic-navy dark:bg-civic-saffron text-white dark:text-civic-navy text-xs font-bold shrink-0"
              >
                Load Class
              </button>
            </div>
          </form>
        </div>

        {classError && (
          <p className="text-xs font-medium text-red-600 dark:text-red-400" role="alert">
            {classError}
          </p>
        )}

        {activeClassInfo && (
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
            <span className="flex items-center gap-2 font-semibold text-emerald-900 dark:text-emerald-200">
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              Class: {activeClassInfo.name} ({activeClassInfo.code})
            </span>
            <button
              type="button"
              onClick={() => {
                setClassQuizzes(null);
                setActiveClassInfo(null);
                setClassCodeInput('');
                resetRun();
              }}
              className="underline text-emerald-800 dark:text-emerald-300"
            >
              Back to public quizzes
            </button>
          </div>
        )}
      </div>

      {/* Quiz Content */}
      {questions.length === 0 ? (
        <EmptyState
          title="No quiz questions in this selection yet"
          description="Choose 'All Categories' or ask your Educator to publish scenario questions to this class code."
          action={
            <button
              type="button"
              onClick={() => {
                setCategory('all');
                setClassQuizzes(null);
                setActiveClassInfo(null);
                resetRun();
              }}
              className="px-4 py-2 rounded-lg bg-civic-navy text-white text-sm font-semibold"
            >
              Load All Public Quizzes
            </button>
          }
        />
      ) : finished && submitSummary ? (
        <div className="rounded-3xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-8 text-center shadow-sm">
          <Award className="w-14 h-14 text-[#ff9933] mx-auto mb-3" aria-hidden="true" />
          <h2 className="font-serif text-3xl font-black text-slate-900 dark:text-white mb-2">
            You scored {submitSummary.score} / {submitSummary.total} ({submitSummary.percentage}%)
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
            {user
              ? 'Your score has been saved to your MongoDB learning progress.'
              : 'Sign in or register to persist your quiz streaks and badges across devices.'}
          </p>

          {submitSummary.streak && (
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 dark:bg-slate-900 border border-amber-200 dark:border-slate-700 text-sm font-semibold text-amber-900 dark:text-civic-saffron mb-6">
              <Flame className="w-4 h-4" aria-hidden="true" />
              Current Streak: {submitSummary.streak.current} day(s)
            </div>
          )}

          {submitSummary.newBadges?.length > 0 && (
            <div className="max-w-md mx-auto rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4 mb-6 text-left">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300 mb-2">
                New Badges Earned
              </p>
              <ul className="space-y-1 text-sm text-emerald-800 dark:text-emerald-200">
                {submitSummary.newBadges.map((b) => (
                  <li key={b.id}>
                    <strong>{b.name}</strong> — {b.description}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={resetRun}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-civic-navy dark:bg-civic-saffron text-white dark:text-civic-navy font-bold text-sm"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Retake Quiz
            </button>
            {user && (
              <Link
                to="/dashboard"
                className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-semibold text-sm"
              >
                View Dashboard
              </Link>
            )}
          </div>
        </div>
      ) : (
        currentQuestion && (
          <div className="rounded-3xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <span className="text-xs font-bold uppercase tracking-wider text-civic-saffron-dark dark:text-civic-saffron">
                Question {currentIdx + 1} of {questions.length} • Art.{' '}
                {currentQuestion.articleNumber}
              </span>
              <ReadAloudButton
                text={`${pickText(currentQuestion.scenario, language)} ${pickText(
                  currentQuestion.prompt,
                  language
                )}`}
                id={`quiz-${currentQuestion._id}`}
              />
            </div>

            {/* Progress bar */}
            <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 mb-6 overflow-hidden">
              <div
                className="h-full bg-[#ff9933] transition-all duration-300"
                style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
              />
            </div>

            <div className="rounded-2xl bg-amber-50/70 dark:bg-slate-900/80 border border-amber-200/80 dark:border-slate-700 p-4 mb-5">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-civic-saffron mb-1">
                Real-Life Scenario
              </p>
              <p className="text-sm sm:text-base text-slate-800 dark:text-slate-100 leading-relaxed">
                {pickText(currentQuestion.scenario, language)}
              </p>
            </div>

            <h2 className="font-serif text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-5">
              {pickText(currentQuestion.prompt, language)}
            </h2>

            <div className="space-y-3 mb-6">
              {currentQuestion.options.map((opt, idx) => {
                const isRevealed = Boolean(revealed[currentQuestion._id]);
                const chosen = selectedAnswers[currentQuestion._id] === idx;
                const isCorrect = currentQuestion.correctIndex === idx;

                let btnStyle =
                  'border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/50 hover:border-civic-saffron text-slate-800 dark:text-slate-100';

                if (isRevealed) {
                  if (isCorrect) {
                    btnStyle =
                      'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-semibold';
                  } else if (chosen && !isCorrect) {
                    btnStyle =
                      'border-red-500 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200';
                  } else {
                    btnStyle =
                      'border-slate-200 dark:border-slate-800 opacity-65 text-slate-600 dark:text-slate-400';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={isRevealed}
                    onClick={() => handleSelectOption(currentQuestion._id, idx)}
                    className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm sm:text-base transition-all flex items-center justify-between gap-3 ${btnStyle}`}
                  >
                    <span>{pickText(opt, language)}</span>
                    {isRevealed && isCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                    )}
                    {isRevealed && chosen && !isCorrect && (
                      <XCircle className="w-5 h-5 text-red-600 shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            {revealed[currentQuestion._id] && (
              <div
                aria-live="polite"
                className="rounded-2xl bg-indigo-50 dark:bg-slate-900/90 border border-indigo-200 dark:border-indigo-800 p-4 mb-6"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-civic-saffron mb-1">
                  Constitutional Explanation
                </p>
                <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed mb-2">
                  {pickText(currentQuestion.explanation, language)}
                </p>
                <Link
                  to={`/articles/${encodeURIComponent(currentQuestion.articleNumber)}`}
                  className="text-xs font-bold text-civic-navy dark:text-civic-saffron underline"
                >
                  Read Article {currentQuestion.articleNumber} in detail →
                </Link>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium disabled:opacity-40"
              >
                Previous
              </button>

              {currentIdx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                  className="px-5 py-2 rounded-xl bg-civic-navy dark:bg-civic-saffron text-white dark:text-civic-navy font-bold text-sm"
                >
                  Next Question
                </button>
              ) : (
                <button
                  type="button"
                  disabled={answeredCount === 0}
                  onClick={handleFinish}
                  className="px-5 py-2 rounded-xl bg-[#138808] text-white font-bold text-sm disabled:opacity-50"
                >
                  Finish & See Score
                </button>
              )}
            </div>
          </div>
        )
      )}
    </div>
  );
}
