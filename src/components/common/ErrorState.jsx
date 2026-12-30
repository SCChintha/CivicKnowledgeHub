import { AlertTriangle } from 'lucide-react';

export default function ErrorState({ message, onRetry }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-6 text-center"
    >
      <AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-400 mx-auto mb-2" aria-hidden="true" />
      <p className="text-sm font-medium text-red-800 dark:text-red-200 mb-3">
        {message || 'Something went wrong while loading this section.'}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-4 py-1.5 rounded-lg bg-red-700 text-white text-sm font-medium hover:bg-red-800"
        >
          Try Again
        </button>
      )}
    </div>
  );
}
