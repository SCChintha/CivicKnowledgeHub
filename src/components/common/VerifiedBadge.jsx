import { ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function VerifiedBadge({ reviewerName }) {
  const { t } = useTranslation();

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800"
      title={reviewerName ? `Reviewed by ${reviewerName}` : t('articles.verifiedBadge')}
    >
      <ShieldCheck className="w-3.5 h-3.5 text-[#138808] dark:text-emerald-400" aria-hidden="true" />
      <span>{t('articles.verifiedBadge')}</span>
    </span>
  );
}
