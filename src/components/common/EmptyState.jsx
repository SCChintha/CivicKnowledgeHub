import { SearchX } from 'lucide-react';

export default function EmptyState({ title, description, action }) {
  return (
    <div className="text-center py-14 px-6 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-civic-indigo/40">
      <SearchX className="w-10 h-10 text-slate-400 mx-auto mb-3" aria-hidden="true" />
      <h3 className="font-serif text-lg font-bold text-slate-900 dark:text-white mb-1">
        {title}
      </h3>
      <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto mb-5">
        {description}
      </p>
      {action}
    </div>
  );
}
