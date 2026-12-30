import { useCallback, useEffect, useState } from 'react';
import { Clock, Plus, Trash2, Users, BookOpen, BarChart3 } from 'lucide-react';
import { educatorApi } from '../../services/api';
import { useAuthStore } from '../../store/useAuthStore';
import { ARTICLE_CATEGORIES } from '../../data/articlesData';

export default function EducatorDashboard() {
  const { user } = useAuthStore();
  const [classes, setClasses] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [classForm, setClassForm] = useState({
    code: '',
    name: '',
    description: '',
    studyListText: '14, 19, 21, 32, 51A',
  });

  const [quizForm, setQuizForm] = useState({
    classCode: '',
    articleNumber: '21',
    category: 'fundamental-rights',
    scenario: '',
    prompt: '',
    option0: '',
    option1: '',
    option2: '',
    option3: '',
    correctIndex: 0,
    explanation: '',
  });

  const loadData = useCallback(async () => {
    if (!user?.approved && user?.role !== 'admin') {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const [cRes, qRes, aRes] = await Promise.all([
        educatorApi.getClasses(),
        educatorApi.getQuizzes(),
        educatorApi.getAnalytics(),
      ]);
      setClasses(cRes.classes || []);
      setQuizzes(qRes.quizzes || []);
      setAnalytics(aRes.analytics || []);
    } catch (err) {
      setError(err.message || 'Unable to load educator tools.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (!user?.approved && user?.role !== 'admin') {
    return (
      <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 p-8 text-center">
        <Clock className="w-12 h-12 text-amber-600 mx-auto mb-3" aria-hidden="true" />
        <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white mb-2">
          Educator Account Pending Admin Approval
        </h2>
        <p className="text-sm text-slate-700 dark:text-slate-200 max-w-lg mx-auto">
          Thank you for registering as an Educator. Once an Administrator approves your account, you can create class codes, assign study lists, publish scenario quizzes, and view student analytics.
        </p>
      </div>
    );
  }

  const handleCreateClass = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      const studyList = classForm.studyListText
        .split(',')
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);
      await educatorApi.createClass({
        code: classForm.code.trim().toUpperCase(),
        name: classForm.name,
        description: classForm.description,
        studyList,
      });
      setClassForm({ code: '', name: '', description: '', studyListText: '14, 19, 21' });
      setNotice('Class code created and saved to MongoDB.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      const options = [quizForm.option0, quizForm.option1, quizForm.option2, quizForm.option3]
        .filter((o) => o.trim().length > 0)
        .map((en) => ({ en }));

      if (options.length < 2) {
        setError('Please enter at least 2 answer options.');
        return;
      }

      await educatorApi.createQuiz({
        scenario: { en: quizForm.scenario },
        prompt: { en: quizForm.prompt },
        options,
        correctIndex: Number(quizForm.correctIndex),
        explanation: { en: quizForm.explanation },
        articleNumber: quizForm.articleNumber,
        category: quizForm.category,
        classCode: quizForm.classCode ? quizForm.classCode.toUpperCase() : null,
        published: true,
      });

      setQuizForm((prev) => ({
        ...prev,
        scenario: '',
        prompt: '',
        option0: '',
        option1: '',
        option2: '',
        option3: '',
        explanation: '',
      }));
      setNotice('Scenario quiz question published.');
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-8">
      {error && (
        <div role="alert" className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}
      {notice && (
        <div role="status" className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200">
          {notice}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Create Class Form */}
        <form
          onSubmit={handleCreateClass}
          className="rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-6 space-y-4"
        >
          <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[#ff9933]" aria-hidden="true" />
            Create Class Code & Study List
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="edu-class-code" className="block text-xs font-semibold mb-1">
                Class Code
              </label>
              <input
                id="edu-class-code"
                required
                minLength={4}
                value={classForm.code}
                onChange={(e) => setClassForm({ ...classForm, code: e.target.value.toUpperCase() })}
                placeholder="LAW2026"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm uppercase"
              />
            </div>
            <div>
              <label htmlFor="edu-class-name" className="block text-xs font-semibold mb-1">
                Class Title
              </label>
              <input
                id="edu-class-name"
                required
                value={classForm.name}
                onChange={(e) => setClassForm({ ...classForm, name: e.target.value })}
                placeholder="Grade 10 Civics Batch A"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="edu-study-list" className="block text-xs font-semibold mb-1">
              Study List Articles (comma-separated)
            </label>
            <input
              id="edu-study-list"
              value={classForm.studyListText}
              onChange={(e) => setClassForm({ ...classForm, studyListText: e.target.value })}
              placeholder="14, 15, 19, 21, 32"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-civic-navy dark:bg-civic-saffron text-white dark:text-civic-navy text-xs font-bold"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Create Class
          </button>

          {/* Existing classes list */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
            {classes.map((c) => (
              <div
                key={c._id}
                className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-900/70 px-3 py-2 text-xs"
              >
                <div>
                  <strong className="text-civic-navy dark:text-civic-saffron">{c.code}</strong> —{' '}
                  {c.name} ({c.students?.length || 0} students)
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await educatorApi.deleteClass(c._id);
                    await loadData();
                  }}
                  aria-label={`Delete class ${c.code}`}
                  className="text-red-600 hover:text-red-700 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </form>

        {/* Create Scenario Question Form */}
        <form
          onSubmit={handleCreateQuiz}
          className="rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-6 space-y-3"
        >
          <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white">
            Assign Scenario Quiz Question
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label htmlFor="q-class" className="block text-xs font-semibold mb-1">
                Class Code
              </label>
              <select
                id="q-class"
                value={quizForm.classCode}
                onChange={(e) => setQuizForm({ ...quizForm, classCode: e.target.value })}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
              >
                <option value="">Public Quiz Pool</option>
                {classes.map((c) => (
                  <option key={c._id} value={c.code}>
                    {c.code}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="q-art" className="block text-xs font-semibold mb-1">
                Article #
              </label>
              <input
                id="q-art"
                required
                value={quizForm.articleNumber}
                onChange={(e) => setQuizForm({ ...quizForm, articleNumber: e.target.value.toUpperCase() })}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
              />
            </div>

            <div>
              <label htmlFor="q-cat" className="block text-xs font-semibold mb-1">
                Category
              </label>
              <select
                id="q-cat"
                value={quizForm.category}
                onChange={(e) => setQuizForm({ ...quizForm, category: e.target.value })}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
              >
                {ARTICLE_CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label.en}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <input
            required
            placeholder="Scenario (e.g. A student is denied library access based on caste...)"
            value={quizForm.scenario}
            onChange={(e) => setQuizForm({ ...quizForm, scenario: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
          />
          <input
            required
            placeholder="Question prompt"
            value={quizForm.prompt}
            onChange={(e) => setQuizForm({ ...quizForm, prompt: e.target.value })}
            className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              required
              placeholder="Option 1"
              value={quizForm.option0}
              onChange={(e) => setQuizForm({ ...quizForm, option0: e.target.value })}
              className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
            />
            <input
              required
              placeholder="Option 2"
              value={quizForm.option1}
              onChange={(e) => setQuizForm({ ...quizForm, option1: e.target.value })}
              className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
            />
            <input
              placeholder="Option 3 (optional)"
              value={quizForm.option2}
              onChange={(e) => setQuizForm({ ...quizForm, option2: e.target.value })}
              className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
            />
            <input
              placeholder="Option 4 (optional)"
              value={quizForm.option3}
              onChange={(e) => setQuizForm({ ...quizForm, option3: e.target.value })}
              className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div>
              <label htmlFor="q-correct" className="block text-xs font-semibold mb-1">
                Correct Option
              </label>
              <select
                id="q-correct"
                value={quizForm.correctIndex}
                onChange={(e) => setQuizForm({ ...quizForm, correctIndex: Number(e.target.value) })}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
              >
                <option value={0}>Option 1</option>
                <option value={1}>Option 2</option>
                <option value={2}>Option 3</option>
                <option value={3}>Option 4</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="q-exp" className="block text-xs font-semibold mb-1">
                Plain-Language Explanation
              </label>
              <input
                id="q-exp"
                required
                value={quizForm.explanation}
                onChange={(e) => setQuizForm({ ...quizForm, explanation: e.target.value })}
                placeholder="Explain why this Article applies..."
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#138808] text-white text-xs font-bold"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Publish Scenario Question
          </button>

          {quizzes.length > 0 && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5 max-h-40 overflow-y-auto">
              {quizzes.map((q) => (
                <div
                  key={q._id}
                  className="flex items-center justify-between gap-2 text-xs bg-slate-50 dark:bg-slate-900/70 px-3 py-1.5 rounded-lg"
                >
                  <span className="truncate">
                    [{q.classCode || 'Public'}] Art. {q.articleNumber}: {q.prompt?.en}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      await educatorApi.deleteQuiz(q._id);
                      await loadData();
                    }}
                    aria-label="Delete quiz question"
                    className="text-red-600 shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </form>
      </div>

      {/* Read-Only Class Progress Analytics */}
      <div className="rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-6">
        <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[#ff9933]" aria-hidden="true" />
          Read-Only Class Progress Analytics
        </h2>

        {loading ? (
          <p className="text-sm text-slate-500">Loading class analytics...</p>
        ) : analytics.length === 0 ? (
          <p className="text-sm text-slate-500">Create a class above to track student progress.</p>
        ) : (
          <div className="space-y-6">
            {analytics.map((cls) => (
              <div
                key={cls.classId}
                className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 overflow-x-auto"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="font-serif font-bold text-base text-slate-900 dark:text-white">
                      {cls.name} ({cls.code})
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Study List: {cls.studyList?.join(', ') || 'None'}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-4 h-4 text-[#ff9933]" />
                      {cls.studentCount} Students
                    </span>
                    <span className="text-[#138808] dark:text-emerald-400">
                      Avg Score: {cls.classAverageScore}%
                    </span>
                  </div>
                </div>

                {cls.students.length === 0 ? (
                  <p className="text-xs text-slate-500">No students have joined this class yet.</p>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500">
                        <th className="py-2 pr-3">Student</th>
                        <th className="py-2 pr-3">Articles Read</th>
                        <th className="py-2 pr-3">Known Cards</th>
                        <th className="py-2 pr-3">Quizzes</th>
                        <th className="py-2 pr-3">Avg Score</th>
                        <th className="py-2">Streak</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {cls.students.map((st) => (
                        <tr key={st.studentId}>
                          <td className="py-2 pr-3 font-medium">{st.name}</td>
                          <td className="py-2 pr-3">{st.articlesRead}</td>
                          <td className="py-2 pr-3">{st.knownCards}</td>
                          <td className="py-2 pr-3">{st.quizAttempts}</td>
                          <td className="py-2 pr-3 font-semibold">{st.averageScore}%</td>
                          <td className="py-2">{st.currentStreak}d</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
