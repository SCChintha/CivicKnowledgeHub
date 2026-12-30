import { useEffect, useState } from 'react';
import { Clock, ShieldCheck, Scale, Gavel } from 'lucide-react';
import { expertApi } from '../../services/api';
import { useAuthStore } from '../../store/useAuthStore';
import { usePortalStore } from '../../store/usePortalStore';
import VerifiedBadge from '../common/VerifiedBadge';

export default function LegalExpertDashboard() {
  const { user } = useAuthStore();
  const { getMergedArticles, loadOverlays } = usePortalStore();

  const articles = getMergedArticles();
  const [selectedNum, setSelectedNum] = useState(articles[0]?.number || '14');
  const selectedArticle =
    articles.find((a) => a.number === selectedNum) || articles[0];

  const [expertNote, setExpertNote] = useState(selectedArticle?.expertNote || '');
  const [verified, setVerified] = useState(Boolean(selectedArticle?.verified));

  useEffect(() => {
    setExpertNote(selectedArticle?.expertNote || '');
    setVerified(Boolean(selectedArticle?.verified));
  }, [selectedArticle?.number, selectedArticle?.expertNote, selectedArticle?.verified]);
  const [caseForm, setCaseForm] = useState({
    title: '',
    year: new Date().getFullYear(),
    citation: '',
    summary: '',
  });
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  if (!user?.approved && user?.role !== 'admin') {
    return (
      <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 p-8 text-center">
        <Clock className="w-12 h-12 text-amber-600 mx-auto mb-3" aria-hidden="true" />
        <h2 className="font-serif text-2xl font-bold text-slate-900 dark:text-white mb-2">
          Legal Expert Account Pending Admin Approval
        </h2>
        <p className="text-sm text-slate-700 dark:text-slate-200 max-w-lg mx-auto">
          An Administrator must approve your Legal Expert credentials before you can verify articles, add Expert Notes, or publish Landmark Case entries.
        </p>
      </div>
    );
  }

  const handleSelectArticle = (art) => {
    setSelectedNum(art.number);
    setExpertNote(art.expertNote || '');
    setVerified(Boolean(art.verified));
    setStatusMsg('');
    setErrMsg('');
  };

  const handleSaveVerification = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    setErrMsg('');
    try {
      await expertApi.verifyArticle(selectedArticle.number, {
        verified,
        expertNote,
      });
      await loadOverlays();
      setStatusMsg(
        verified
          ? `Article ${selectedArticle.number} marked as Verified by Legal Expert.`
          : `Updated Article ${selectedArticle.number} review status.`
      );
    } catch (err) {
      setErrMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddCase = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    setErrMsg('');
    try {
      await expertApi.addLandmarkCase(selectedArticle.number, {
        title: caseForm.title,
        year: Number(caseForm.year),
        citation: caseForm.citation,
        summary: caseForm.summary,
      });
      setCaseForm({ title: '', year: new Date().getFullYear(), citation: '', summary: '' });
      await loadOverlays();
      setStatusMsg(`Landmark case added to Article ${selectedArticle.number}.`);
    } catch (err) {
      setErrMsg(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Article Review List */}
      <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-5">
        <h2 className="font-serif text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <Scale className="w-5 h-5 text-[#ff9933]" aria-hidden="true" />
          Article Verification Queue
        </h2>
        <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
          {articles.map((art) => (
            <button
              key={art.number}
              type="button"
              onClick={() => handleSelectArticle(art)}
              className={`w-full text-left rounded-xl p-3 border transition-colors ${
                selectedArticle?.number === art.number
                  ? 'border-civic-saffron bg-amber-50/70 dark:bg-slate-900'
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-bold text-civic-navy dark:text-civic-saffron">
                  Article {art.number}
                </span>
                {art.verified ? (
                  <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    Verified ✓
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-500">Needs Review</span>
                )}
              </div>
              <p className="text-xs font-medium text-slate-800 dark:text-slate-200 line-clamp-1">
                {art.title.en}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Review & Note Editor */}
      <div className="lg:col-span-7 space-y-6">
        {selectedArticle && (
          <>
            <div className="rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h2 className="font-serif text-xl font-bold text-slate-900 dark:text-white">
                  Article {selectedArticle.number}: {selectedArticle.title.en}
                </h2>
                {selectedArticle.verified && (
                  <VerifiedBadge reviewerName={selectedArticle.verifiedByName} />
                )}
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
                {selectedArticle.summary.en}
              </p>

              {statusMsg && (
                <div role="status" className="mb-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-200">
                  {statusMsg}
                </div>
              )}
              {errMsg && (
                <div role="alert" className="mb-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                  {errMsg}
                </div>
              )}

              <form onSubmit={handleSaveVerification} className="space-y-4">
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={verified}
                    onChange={(e) => setVerified(e.target.checked)}
                    className="rounded border-slate-300 text-[#138808] focus:ring-civic-saffron"
                  />
                  <span>Mark content as Verified (“Verified by Legal Expert” badge)</span>
                </label>

                <div>
                  <label htmlFor="expert-note" className="block text-xs font-semibold mb-1">
                    Expert Note (plain-language legal nuance)
                  </label>
                  <textarea
                    id="expert-note"
                    rows={3}
                    value={expertNote}
                    onChange={(e) => setExpertNote(e.target.value)}
                    placeholder="Add clear constitutional context or procedural safeguards..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#138808] text-white text-xs font-bold disabled:opacity-60"
                >
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  Save Verification & Expert Note
                </button>
              </form>
            </div>

            {/* Add Landmark Case */}
            <form
              onSubmit={handleAddCase}
              className="rounded-2xl bg-white dark:bg-civic-indigo/85 border border-slate-200 dark:border-slate-800 p-6 space-y-3"
            >
              <h3 className="font-serif text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Gavel className="w-4 h-4 text-[#ff9933]" aria-hidden="true" />
                Add Landmark Case to Article {selectedArticle.number}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  placeholder="Case Name (e.g. Maneka Gandhi v. Union of India)"
                  value={caseForm.title}
                  onChange={(e) => setCaseForm({ ...caseForm, title: e.target.value })}
                  className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
                />
                <input
                  type="number"
                  required
                  min={1950}
                  max={2100}
                  placeholder="Year"
                  value={caseForm.year}
                  onChange={(e) => setCaseForm({ ...caseForm, year: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
                />
              </div>

              <input
                placeholder="Citation (optional, e.g. AIR 1978 SC 597)"
                value={caseForm.citation}
                onChange={(e) => setCaseForm({ ...caseForm, citation: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
              />

              <textarea
                required
                minLength={10}
                rows={2}
                placeholder="Plain-language summary of what the Supreme Court ruled..."
                value={caseForm.summary}
                onChange={(e) => setCaseForm({ ...caseForm, summary: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-xs"
              />

              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-civic-navy dark:bg-civic-saffron text-white dark:text-civic-navy text-xs font-bold"
              >
                Add Landmark Case
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
