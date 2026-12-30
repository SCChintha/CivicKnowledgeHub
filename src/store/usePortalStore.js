import { create } from 'zustand';
import { ARTICLES_DATA } from '../data/articlesData';
import { AMENDMENTS_DATA } from '../data/amendmentsData';
import { FLASHCARDS_DATA } from '../data/flashcardsData';
import { QUIZZES_DATA } from '../data/quizzesData';
import { contentApi, progressApi } from '../services/api';

const GUEST_PROGRESS_KEY = 'kyc_guest_progress';

function loadGuestProgress() {
  if (typeof window === 'undefined') {
    return { readArticles: [], knownCards: [], quizAttempts: [], streak: { current: 0, longest: 0 }, badges: [] };
  }
  try {
    const raw = window.localStorage.getItem(GUEST_PROGRESS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return { readArticles: [], knownCards: [], quizAttempts: [], streak: { current: 0, longest: 0 }, badges: [] };
}

function saveGuestProgress(progress) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GUEST_PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // ignore
  }
}

export const usePortalStore = create((set, get) => ({
  verifications: [],
  customContent: [],
  publicCustomQuizzes: [],
  overlaysLoaded: false,
  overlaysLoading: false,

  progress: loadGuestProgress(),
  badgeCatalog: [],
  joinedClass: null,
  progressLoading: false,

  loadOverlays: async () => {
    if (get().overlaysLoading) return;
    set({ overlaysLoading: true });
    try {
      const data = await contentApi.getOverrides();
      set({
        verifications: data.verifications || [],
        customContent: data.customContent || [],
        publicCustomQuizzes: data.publicQuizzes || [],
        overlaysLoaded: true,
        overlaysLoading: false,
      });
    } catch {
      set({ overlaysLoaded: true, overlaysLoading: false });
    }
  },

  loadProgress: async (isAuthenticated) => {
    if (!isAuthenticated) {
      set({ progress: loadGuestProgress(), joinedClass: null, progressLoading: false });
      return;
    }
    set({ progressLoading: true });
    try {
      const data = await progressApi.get();
      set({
        progress: data.progress,
        badgeCatalog: data.badgeCatalog || [],
        joinedClass: data.joinedClass || null,
        progressLoading: false,
      });
    } catch {
      set({ progressLoading: false });
    }
  },

  markArticleRead: async (articleNumber, isAuthenticated) => {
    const upper = String(articleNumber).toUpperCase();
    if (!isAuthenticated) {
      const curr = get().progress;
      if (curr.readArticles.includes(upper)) return null;
      const updated = { ...curr, readArticles: [...curr.readArticles, upper] };
      saveGuestProgress(updated);
      set({ progress: updated });
      return null;
    }
    const res = await progressApi.update({ readArticleNumber: upper });
    set({ progress: res.progress });
    return res.newBadges || [];
  },

  toggleKnownCard: async (cardId, isAuthenticated) => {
    if (!isAuthenticated) {
      const curr = get().progress;
      const exists = curr.knownCards.includes(cardId);
      const nextCards = exists
        ? curr.knownCards.filter((id) => id !== cardId)
        : [...curr.knownCards, cardId];
      const updated = { ...curr, knownCards: nextCards };
      saveGuestProgress(updated);
      set({ progress: updated });
      return null;
    }
    const res = await progressApi.update({
      toggleKnownCardId: cardId,
      knownCardAction: 'toggle',
    });
    set({ progress: res.progress });
    return res.newBadges || [];
  },

  joinClassCode: async (classCode) => {
    const res = await progressApi.update({ classCode });
    set({ progress: res.progress, joinedClass: res.joinedClass || null });
    return res;
  },

  recordQuizAttempt: async ({ score, total, category, classCode, answers }, isAuthenticated) => {
    if (!isAuthenticated) {
      const percentage = Math.round((score / total) * 100);
      const curr = get().progress;
      const updated = {
        ...curr,
        quizAttempts: [
          ...curr.quizAttempts,
          { score, total, percentage, category, classCode, attemptedAt: new Date().toISOString() },
        ],
      };
      saveGuestProgress(updated);
      set({ progress: updated });
      return { saved: false, percentage, newBadges: [] };
    }

    const res = await progressApi.submitQuiz({
      score,
      total,
      category,
      classCode,
      answers,
    });

    if (res.saved) {
      set((state) => ({
        progress: {
          ...state.progress,
          streak: res.streak || state.progress.streak,
          badges: res.badges || state.progress.badges,
          quizAttempts: [
            ...(state.progress.quizAttempts || []),
            {
              score: res.score,
              total: res.total,
              percentage: res.percentage,
              category,
              classCode,
              attemptedAt: new Date().toISOString(),
            },
          ],
        },
      }));
    }
    return res;
  },

  // Merged datasets combining React bundled Constitution content + live MongoDB overrides
  getMergedArticles: () => {
    const { verifications, customContent } = get();
    const vMap = new Map(verifications.map((v) => [v.articleNumber, v]));
    const customArticles = customContent
      .filter((c) => c.kind === 'article')
      .map((c) => c.payload);

    const byNumber = new Map();
    for (const art of [...ARTICLES_DATA, ...customArticles]) {
      const v = vMap.get(art.number);
      byNumber.set(art.number, {
        ...art,
        verified: Boolean(v?.verified),
        verifiedByName: v?.verifiedByName || '',
        verifiedBySpecialization: v?.verifiedBySpecialization || '',
        expertNote: v?.expertNote || '',
        landmarkCases: [...(art.landmarkCases || []), ...(v?.landmarkCases || [])],
      });
    }
    return Array.from(byNumber.values()).sort(
      (a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)
    );
  },

  getMergedAmendments: () => {
    const custom = get()
      .customContent.filter((c) => c.kind === 'amendment')
      .map((c) => c.payload);
    const byNumber = new Map();
    for (const am of [...AMENDMENTS_DATA, ...custom]) {
      byNumber.set(am.number, am);
    }
    return Array.from(byNumber.values()).sort(
      (a, b) => (a.orderNumber || 0) - (b.orderNumber || 0)
    );
  },

  getMergedFlashcards: () => {
    const custom = get()
      .customContent.filter((c) => c.kind === 'flashcard')
      .map((c) => ({ ...c.payload, _id: c.key }));
    return [...FLASHCARDS_DATA, ...custom];
  },

  getMergedPublicQuizzes: () => {
    return [...QUIZZES_DATA, ...get().publicCustomQuizzes];
  },
}));
