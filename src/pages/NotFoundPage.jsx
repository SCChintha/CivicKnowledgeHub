import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-civic-saffron-dark dark:text-civic-saffron mb-2">
        404 — Page Not Found
      </p>
      <h1 className="font-serif text-3xl font-black text-slate-900 dark:text-white mb-3">
        This page could not be found
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-300 mb-6">
        Return to the home page or browse Constitutional Articles in plain language.
      </p>
      <div className="flex justify-center gap-3">
        <Link
          to="/"
          className="px-5 py-2.5 rounded-xl bg-civic-navy text-white font-semibold text-sm"
        >
          Go Home
        </Link>
        <Link
          to="/articles"
          className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-semibold text-sm"
        >
          Explore Articles
        </Link>
      </div>
    </div>
  );
}
