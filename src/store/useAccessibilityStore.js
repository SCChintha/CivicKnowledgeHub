import { create } from 'zustand';
import i18n from '../i18n';

const FONT_PX_MAP = {
  sm: '14px',
  md: '16px',
  lg: '18px',
  xl: '20px',
};

const FONT_ORDER = ['sm', 'md', 'lg', 'xl'];

function applyThemeToDOM(theme) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

function applyFontToDOM(fontSize) {
  if (typeof document === 'undefined') return;
  document.documentElement.style.setProperty(
    '--kyc-font-size',
    FONT_PX_MAP[fontSize] || '16px'
  );
}

const initialTheme =
  typeof window !== 'undefined' ? window.localStorage.getItem('kyc_theme') || 'light' : 'light';
const initialFont =
  typeof window !== 'undefined' ? window.localStorage.getItem('kyc_font') || 'md' : 'md';
const initialLang =
  typeof window !== 'undefined' ? window.localStorage.getItem('kyc_lang') || 'en' : 'en';

applyThemeToDOM(initialTheme);
applyFontToDOM(initialFont);

export const useAccessibilityStore = create((set, get) => ({
  theme: initialTheme,
  fontSize: initialFont,
  language: initialLang,

  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    if (typeof window !== 'undefined') window.localStorage.setItem('kyc_theme', next);
    applyThemeToDOM(next);
    set({ theme: next });
  },

  setFontSize: (size) => {
    const valid = FONT_ORDER.includes(size) ? size : 'md';
    if (typeof window !== 'undefined') window.localStorage.setItem('kyc_font', valid);
    applyFontToDOM(valid);
    set({ fontSize: valid });
  },

  increaseFont: () => {
    const idx = FONT_ORDER.indexOf(get().fontSize);
    if (idx < FONT_ORDER.length - 1) get().setFontSize(FONT_ORDER[idx + 1]);
  },

  decreaseFont: () => {
    const idx = FONT_ORDER.indexOf(get().fontSize);
    if (idx > 0) get().setFontSize(FONT_ORDER[idx - 1]);
  },

  setLanguage: (lang) => {
    const valid = ['en', 'hi', 'te'].includes(lang) ? lang : 'en';
    if (typeof window !== 'undefined') window.localStorage.setItem('kyc_lang', valid);
    i18n.changeLanguage(valid);
    set({ language: valid });
  },
}));
