import { useCallback, useEffect, useState } from 'react';

const LANG_LOCALE_MAP = {
  en: 'en-IN',
  hi: 'hi-IN',
  te: 'te-IN',
};

export function useSpeechSynthesis() {
  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeId, setActiveId] = useState(null);

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setActiveId(null);
  }, [isSupported]);

  const speak = useCallback(
    (text, lang = 'en', id = null) => {
      if (!isSupported || !text) return;

      if (isSpeaking && id && activeId === id) {
        stop();
        return;
      }

      window.speechSynthesis.cancel();
      const utterance = new window.SpeechSynthesisUtterance(text);
      const targetLocale = LANG_LOCALE_MAP[lang] || 'en-IN';
      utterance.lang = targetLocale;
      utterance.rate = 0.96;

      const voices = window.speechSynthesis.getVoices?.() || [];
      const matchingVoice = voices.find((v) =>
        v.lang.toLowerCase().startsWith(lang.toLowerCase())
      );
      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }

      utterance.onend = () => {
        setIsSpeaking(false);
        setActiveId(null);
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setActiveId(null);
      };

      setIsSpeaking(true);
      setActiveId(id);
      window.speechSynthesis.speak(utterance);
    },
    [isSupported, isSpeaking, activeId, stop]
  );

  useEffect(() => stop, [stop]);

  return { isSupported, isSpeaking, activeId, speak, stop };
}
