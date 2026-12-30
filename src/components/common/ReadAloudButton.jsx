import { Volume2, Square } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis';
import { useAccessibilityStore } from '../../store/useAccessibilityStore';

export default function ReadAloudButton({ text, id, className = '' }) {
  const { t } = useTranslation();
  const { language } = useAccessibilityStore();
  const { isSupported, isSpeaking, activeId, speak, stop } = useSpeechSynthesis();

  if (!isSupported) return null;

  const isThisSpeaking = isSpeaking && activeId === id;

  return (
    <button
      type="button"
      onClick={() => (isThisSpeaking ? stop() : speak(text, language, id))}
      aria-pressed={isThisSpeaking}
      aria-label={isThisSpeaking ? t('a11y.stopAudio') : t('a11y.readAloud')}
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border transition-colors ${
        isThisSpeaking
          ? 'bg-civic-saffron text-civic-navy border-civic-saffron font-semibold'
          : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
      } ${className}`}
    >
      {isThisSpeaking ? (
        <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
      ) : (
        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
      )}
      <span>{isThisSpeaking ? t('a11y.stopAudio') : t('a11y.readAloud')}</span>
    </button>
  );
}
