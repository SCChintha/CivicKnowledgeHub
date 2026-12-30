import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Flame,
  BookCheck,
  Brain,
  Award,
  GraduationCap,
  HelpCircle,
  Lock,
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { usePortalStore } from '../../store/usePortalStore';

export default function CitizenDashboard() {
  const { user, updateUser } = useAuthStore();
  const {
    progress,
    badgeCatalog,
    joinedClass,
    joinClassCode,
    getMergedArticles,
    getMergedFlashcards,
  } = usePortalStore();

  const [classInput, setClassInput] = useState(user?.classCode || '');
  const [classMsg, setClassMsg] = useState('');
  const [classErr, setClassErr] = useState('');
  const [joining, setJoining] = useState(false);

  const totalArticles = getMergedArticles().length;
  const totalFlashcards = getMergedFlashcards().length;
  const readCount = progress?.readArticles?.length || 0;
  const knownCount = progress?.knownCards?.length || 0;
  const attempts = progress?.quizAttempts || [];
  const avgQuiz = attempts.length
    ? Math.round(attempts.reduce((sum, a) => sum + a.percentage, 0) / attempts.length)
    : 0;

  const earnedBadgeIds = new Set((progress?.badges || []).map((b) => b.id));

  const handleJoinClass = async (e) => {
    e.preventDefault();
    const code = classInput.trim().toUpperCase();
    if (!code) return;
    setJoining(true);
    setClassErr('');
    setClassMsg('');
    try {
      const res = await joinClassCode(code);
      updateUser({ classCode: res.classCode || code });
      setClassMsg(`Joined class ${code} successfully!`);
    } catch (err) {
      setClassErr(err.message || 'Could not join that class code.');
    } finally {
      setJoining(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-300">
              Learning Streak
            </span>
            <Flame className="w-5 h-5 text-[#ff9933]" aria-hidden="true" />
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">
            {progress?.streak?.current || 0} day(s)
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Best: {progress?.streak?.longest || 0} day(s)
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-300">
              Articles Read
            </span>
            <BookCheck className="w-5 h-5 text-[#138808]" aria-hidden="true" />
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">
            {readCount} / {totalArticles}
          </p>
          <Link to="/articles" className="text-xs text-civic-saffron-dark dark:text-civic-saffron underline mt-1 inline-block">
            Continue reading
          </Link>
        </div>

        <div className="rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-300">
              Flashcards Mastered
            </span>
            <Brain className="w-5 h-5 text-[#ff9933]" aria-hidden="true" />
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">
            {knownCount} / {totalFlashcards}
          </p>
          <Link to="/flashcards" className="text-xs text-civic-saffron-dark dark:text-civic-saffron underline mt-1 inline-block">
            Practice flashcards
          </Link>
        </div>

        <div className="rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-300">
              Quiz Average
            </span>
            <HelpCircle className="w-5 h-5 text-[#138808]" aria-hidden="true" />
          </div>
          <p className="text-2xl font-black text-slate-900 dark:text-white">
            {attempts.length ? `${avgQuiz}%` : '—'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {attempts.length} attempt(s)
          </p>
        </div>
      </div>

      {/* Educator Class Enrollment */}
      <div className="rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-[#ff9933]" aria-hidden="true" />
              Classroom Study List & Quizzes
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Enter your Educator’s class code (e.g. CIVICS101) to view assigned articles and quizzes.
            </p>
          </div>

          <form onSubmit={handleJoinClass} className="flex gap-2">
            <label htmlFor="citizen-join-class" className="sr-only">
              Educator Class Code
            </label>
            <input
              id="citizen-join-class"
              type="text"
              value={classInput}
              onChange={(e) => setClassInput(e.target.value.toUpperCase())}
              placeholder="CIVICS101"
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm uppercase text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={joining}
              className="px-4 py-2 rounded-xl bg-civic-navy dark:bg-civic-saffron text-white dark:text-civic-navy text-xs font-bold"
            >
              {joining ? 'Joining...' : 'Join Class'}
            </button>
          </form>
        </div>

        {classErr && (
          <p className="text-xs text-red-600 dark:text-red-400 mb-3" role="alert">
            {classErr}
          </p>
        )}
        {classMsg && (
          <p className="text-xs text-emerald-700 dark:text-emerald-300 mb-3" role="status">
            {classMsg}
          </p>
        )}

        {joinedClass ? (
          <div className="rounded-xl bg-amber-50/70 dark:bg-slate-900/80 border border-amber-200 dark:border-slate-700 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {joinedClass.name} ({joinedClass.code})
                </p>
                {joinedClass.educatorId?.name && (
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Educator: {joinedClass.educatorId.name}
                  </p>
                )}
              </div>
              <Link
                to="/quizzes"
                className="px-3 py-1.5 rounded-lg bg-[#138808] text-white text-xs font-bold"
              >
                Take Class Quiz
              </Link>
            </div>
            {joinedClass.studyList?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 mr-1">
                  Assigned Study List:
                </span>
                {joinedClass.studyList.map((num) => (
                  <Link
                    key={num}
                    to={`/articles/${encodeURIComponent(num)}`}
                    className="text-xs px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-medium hover:border-civic-saffron"
                  >
                    Art. {num}
                  </Link>
                ))}
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Not enrolled in any classroom yet.
          </p>
        )}
      </div>

      {/* Badges Gallery */}
      <div className="rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-6">
        <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-[#ff9933]" aria-hidden="true" />
          Civic Badges ({earnedBadgeIds.size} / {badgeCatalog.length || progress?.badges?.length || 0})
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(badgeCatalog.length > 0 ? badgeCatalog : progress?.badges || []).map((badge) => {
            const earned = earnedBadgeIds.has(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-xl border p-4 ${
                  earned
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800'
                    : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-65'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {badge.name}
                  </span>
                  {earned ? (
                    <Award className="w-4 h-4 text-[#138808]" aria-hidden="true" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {badge.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Quiz History */}
      {attempts.length > 0 && (
        <div className="rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-6 overflow-x-auto">
          <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white mb-4">
            Recent Quiz Attempts
          </h2>
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
                <th className="py-2 pr-4">Date</th>
                <th className="py-2 pr-4">Category / Class</th>
                <th className="py-2 pr-4">Score</th>
                <th className="py-2">Accuracy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {attempts
                .slice()
                .reverse()
                .slice(0, 10)
                .map((a, idx) => (
                  <tr key={a._id || idx}>
                    <td className="py-2.5 pr-4">
                      {new Date(a.attemptedAt).toLocaleDateString()}
                    </td>
                    <td className="py-2.5 pr-4">
                      {a.classCode ? `Class ${a.classCode}` : a.category}
                    </td>
                    <td className="py-2.5 pr-4 font-semibold">
                      {a.score} / {a.total}
                    </td>
                    <td className="py-2.5 font-bold text-[#138808] dark:text-emerald-400">
                      {a.percentage}%
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
