import { useCallback, useEffect, useState } from 'react';
import {
  Users,
  CheckCircle,
  XCircle,
  Trash2,
  BarChart3,
  Mail,
  FilePlus2,
} from 'lucide-react';
import { adminApi } from '../../services/api';
import { usePortalStore } from '../../store/usePortalStore';
import { ARTICLE_CATEGORIES } from '../../data/articlesData';

export default function AdminDashboard() {
  const { loadOverlays } = usePortalStore();
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [contentItems, setContentItems] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [newArticle, setNewArticle] = useState({
    number: '',
    part: 'Part IV',
    partTitle: 'Directive Principles of State Policy',
    category: 'directive-principles',
    titleEn: '',
    summaryEn: '',
    exampleEn: '',
    whyItMattersEn: '',
  });

  const [newQuiz, setNewQuiz] = useState({
    articleNumber: '14',
    category: 'fundamental-rights',
    scenario: '',
    prompt: '',
    option0: '',
    option1: '',
    correctIndex: 0,
    explanation: '',
  });

  const loadAll = useCallback(async () => {
    setError('');
    try {
      const [uRes, aRes, cRes, qRes, mRes] = await Promise.all([
        adminApi.getUsers(),
        adminApi.getAnalytics(),
        adminApi.getContent(),
        adminApi.getQuizzes(),
        adminApi.getMessages(),
      ]);
      setUsers(uRes.users || []);
      setAnalytics(aRes.analytics || null);
      setContentItems(cRes.items || []);
      setQuizzes(qRes.quizzes || []);
      setMessages(mRes.messages || []);
    } catch (err) {
      setError(err.message || 'Unable to load Admin data.');
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleApprove = async (id, approved) => {
    setNotice('');
    await adminApi.approveUser(id, approved);
    setNotice(approved ? 'User account approved.' : 'User approval revoked.');
    await loadAll();
  };

  const handleDeleteUser = async (id) => {
    await adminApi.deleteUser(id);
    await loadAll();
  };

  const handleSaveCustomArticle = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      const num = newArticle.number.trim().toUpperCase();
      await adminApi.saveContent({
        kind: 'article',
        key: num,
        payload: {
          number: num,
          sortOrder: Number.parseFloat(num) || 500,
          part: newArticle.part,
          partTitle: newArticle.partTitle,
          category: newArticle.category,
          title: { en: newArticle.titleEn, hi: '', te: '' },
          summary: { en: newArticle.summaryEn, hi: '', te: '' },
          example: { en: newArticle.exampleEn, hi: '', te: '' },
          whyItMatters: { en: newArticle.whyItMattersEn, hi: '', te: '' },
          tags: [],
          situations: [],
          relatedArticles: [],
          landmarkCases: [],
        },
      });
      setNewArticle({
        number: '',
        part: 'Part IV',
        partTitle: 'Directive Principles of State Policy',
        category: 'directive-principles',
        titleEn: '',
        summaryEn: '',
        exampleEn: '',
        whyItMattersEn: '',
      });
      await loadOverlays();
      await loadAll();
      setNotice(`Article ${num} saved to MongoDB.`);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveQuiz = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      await adminApi.createQuiz({
        articleNumber: newQuiz.articleNumber.toUpperCase(),
        category: newQuiz.category,
        scenario: { en: newQuiz.scenario },
        prompt: { en: newQuiz.prompt },
        options: [{ en: newQuiz.option0 }, { en: newQuiz.option1 }],
        correctIndex: Number(newQuiz.correctIndex),
        explanation: { en: newQuiz.explanation },
        published: true,
      });
      setNewQuiz({
        articleNumber: '14',
        category: 'fundamental-rights',
        scenario: '',
        prompt: '',
        option0: '',
        option1: '',
        correctIndex: 0,
        explanation: '',
      });
      await loadOverlays();
      await loadAll();
      setNotice('Quiz question saved to MongoDB.');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-8">
      {/* Analytics Overview */}
      {analytics && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#ff9933]" /> Total Users
            </p>
            <p className="text-2xl font-black mt-1">{analytics.totalUsers}</p>
            <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
              {analytics.pendingApprovals} pending approval
            </p>
          </div>

          <div className="rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4 text-[#138808]" /> Verified Articles
            </p>
            <p className="text-2xl font-black mt-1">{analytics.verifiedArticles}</p>
            <p className="text-xs text-slate-500 mt-1">
              +{analytics.customContentCount} admin items
            </p>
          </div>

          <div className="rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-[#ff9933]" /> Classes & Quizzes
            </p>
            <p className="text-2xl font-black mt-1">{analytics.classesCount}</p>
            <p className="text-xs text-slate-500 mt-1">
              {analytics.totalQuizAttempts} quiz attempts
            </p>
          </div>

          <div className="rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Mail className="w-4 h-4 text-[#138808]" /> Contact Inbox
            </p>
            <p className="text-2xl font-black mt-1">{analytics.unreadMessages}</p>
            <p className="text-xs text-slate-500 mt-1">unread messages</p>
          </div>
        </div>
      )}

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

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        {[
          { id: 'users', label: 'Users & Approvals' },
          { id: 'content', label: 'Content & Quiz CRUD' },
          { id: 'messages', label: `Contact Messages (${messages.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold ${
              activeTab === tab.id
                ? 'bg-civic-navy text-civic-saffron dark:bg-civic-saffron dark:text-civic-navy'
                : 'bg-white dark:bg-civic-indigo border border-slate-200 dark:border-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-6 overflow-x-auto">
          <h2 className="font-serif text-lg font-bold mb-4">Manage Users & Role Approvals</h2>
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500">
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Email</th>
                <th className="py-2 pr-3">Role</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 pr-3 font-semibold">{u.name}</td>
                  <td className="py-2.5 pr-3">{u.email}</td>
                  <td className="py-2.5 pr-3 capitalize">{u.role}</td>
                  <td className="py-2.5 pr-3">
                    {u.approved ? (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                        Approved
                      </span>
                    ) : (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        Pending
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 flex items-center gap-2">
                    {(u.role === 'educator' || u.role === 'legalExpert') && (
                      <button
                        type="button"
                        onClick={() => handleApprove(u.id, !u.approved)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold ${
                          u.approved
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-[#138808] text-white'
                        }`}
                      >
                        {u.approved ? (
                          <>
                            <XCircle className="w-3.5 h-3.5" /> Revoke
                          </>
                        ) : (
                          <>
                            <CheckCircle className="w-3.5 h-3.5" /> Approve
                          </>
                        )}
                      </button>
                    )}
                    {u.role !== 'admin' && (
                      <button
                        type="button"
                        onClick={() => handleDeleteUser(u.id)}
                        aria-label={`Delete ${u.email}`}
                        className="p-1 text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Content CRUD Tab */}
      {activeTab === 'content' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleSaveCustomArticle}
            className="rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-6 space-y-3"
          >
            <h2 className="font-serif text-lg font-bold flex items-center gap-2">
              <FilePlus2 className="w-5 h-5 text-[#ff9933]" />
              Add or Update Article in MongoDB
            </h2>

            <div className="grid grid-cols-2 gap-2">
              <input
                required
                placeholder="Article # (e.g. 45 or 50)"
                value={newArticle.number}
                onChange={(e) => setNewArticle({ ...newArticle, number: e.target.value })}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
              />
              <select
                value={newArticle.category}
                onChange={(e) => setNewArticle({ ...newArticle, category: e.target.value })}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
              >
                {ARTICLE_CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label.en}
                  </option>
                ))}
              </select>
            </div>

            <input
              required
              placeholder="Plain-language title"
              value={newArticle.titleEn}
              onChange={(e) => setNewArticle({ ...newArticle, titleEn: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
            />
            <textarea
              required
              rows={2}
              placeholder="Plain-language summary"
              value={newArticle.summaryEn}
              onChange={(e) => setNewArticle({ ...newArticle, summaryEn: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
            />
            <input
              required
              placeholder="Real-life example"
              value={newArticle.exampleEn}
              onChange={(e) => setNewArticle({ ...newArticle, exampleEn: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
            />
            <input
              required
              placeholder="Why it matters to citizens"
              value={newArticle.whyItMattersEn}
              onChange={(e) => setNewArticle({ ...newArticle, whyItMattersEn: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-civic-navy dark:bg-civic-saffron text-white dark:text-civic-navy text-xs font-bold"
            >
              Save Article
            </button>

            {contentItems.length > 0 && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                {contentItems.map((item) => (
                  <div
                    key={item._id}
                    className="flex items-center justify-between text-xs bg-slate-50 dark:bg-slate-900/70 px-3 py-1.5 rounded-lg"
                  >
                    <span>
                      [{item.kind}] {item.key}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminApi.deleteContent(item._id);
                        await loadOverlays();
                        await loadAll();
                      }}
                      className="text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </form>

          <form
            onSubmit={handleSaveQuiz}
            className="rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-6 space-y-3"
          >
            <h2 className="font-serif text-lg font-bold">Add Public Quiz Question</h2>
            <input
              required
              placeholder="Article #"
              value={newQuiz.articleNumber}
              onChange={(e) => setNewQuiz({ ...newQuiz, articleNumber: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
            />
            <input
              required
              placeholder="Scenario"
              value={newQuiz.scenario}
              onChange={(e) => setNewQuiz({ ...newQuiz, scenario: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
            />
            <input
              required
              placeholder="Question prompt"
              value={newQuiz.prompt}
              onChange={(e) => setNewQuiz({ ...newQuiz, prompt: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                placeholder="Option 1"
                value={newQuiz.option0}
                onChange={(e) => setNewQuiz({ ...newQuiz, option0: e.target.value })}
                className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
              />
              <input
                required
                placeholder="Option 2"
                value={newQuiz.option1}
                onChange={(e) => setNewQuiz({ ...newQuiz, option1: e.target.value })}
                className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
              />
            </div>
            <input
              required
              placeholder="Explanation"
              value={newQuiz.explanation}
              onChange={(e) => setNewQuiz({ ...newQuiz, explanation: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#138808] text-white text-xs font-bold"
            >
              Add Quiz Question
            </button>

            {quizzes.length > 0 && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 max-h-40 overflow-y-auto">
                {quizzes.map((q) => (
                  <div
                    key={q._id}
                    className="flex items-center justify-between text-xs bg-slate-50 dark:bg-slate-900/70 px-3 py-1.5 rounded-lg"
                  >
                    <span className="truncate">
                      Art. {q.articleNumber}: {q.prompt?.en}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminApi.deleteQuiz(q._id);
                        await loadOverlays();
                        await loadAll();
                      }}
                      className="text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </form>
        </div>
      )}

      {/* Messages Tab */}
      {activeTab === 'messages' && (
        <div className="rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-6 space-y-3">
          <h2 className="font-serif text-lg font-bold">Contact Form Submissions</h2>
          {messages.length === 0 ? (
            <p className="text-sm text-slate-500">No messages submitted yet.</p>
          ) : (
            messages.map((msg) => (
              <div
                key={msg._id}
                className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold">
                    {msg.subject}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      ({msg.category})
                    </span>
                  </p>
                  <p className="text-xs text-slate-500 mb-1">
                    From {msg.name} ({msg.email}) •{' '}
                    {new Date(msg.createdAt).toLocaleDateString()}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                    {msg.message}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    await adminApi.updateMessageStatus(
                      msg._id,
                      msg.status === 'new' ? 'reviewed' : 'new'
                    );
                    await loadAll();
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 ${
                    msg.status === 'reviewed'
                      ? 'bg-emerald-100 text-emerald-900'
                      : 'bg-[#ff9933] text-[#050519]'
                  }`}
                >
                  {msg.status === 'reviewed' ? 'Reviewed ✓' : 'Mark Reviewed'}
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
