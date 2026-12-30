export const BADGE_CATALOG = [
  {
    id: 'first-article',
    name: 'Preamble Pioneer',
    description: 'Read your first constitutional article in plain language.',
    check: (p) => (p.readArticles?.length || 0) >= 1,
  },
  {
    id: 'five-articles',
    name: 'Rights Explorer',
    description: 'Read 5 constitutional articles.',
    check: (p) => (p.readArticles?.length || 0) >= 5,
  },
  {
    id: 'fifteen-articles',
    name: 'Constitutional Scholar',
    description: 'Read 15 or more constitutional articles.',
    check: (p) => (p.readArticles?.length || 0) >= 15,
  },
  {
    id: 'first-quiz',
    name: 'Civic Challenger',
    description: 'Completed your first scenario quiz.',
    check: (p) => (p.quizAttempts?.length || 0) >= 1,
  },
  {
    id: 'quiz-ace',
    name: 'Constitutional Ace',
    description: 'Scored 80% or higher on a quiz with at least 5 questions.',
    check: (p) =>
      (p.quizAttempts || []).some((a) => a.total >= 5 && a.percentage >= 80),
  },
  {
    id: 'flashcard-starter',
    name: 'Memory Builder',
    description: 'Marked 5 flashcards as known.',
    check: (p) => (p.knownCards?.length || 0) >= 5,
  },
  {
    id: 'flashcard-master',
    name: 'Flashcard Master',
    description: 'Mastered 20 or more constitutional flashcards.',
    check: (p) => (p.knownCards?.length || 0) >= 20,
  },
  {
    id: 'streak-3',
    name: 'Consistent Citizen',
    description: 'Maintained a 3-day constitutional learning streak.',
    check: (p) => (p.streak?.longest || 0) >= 3,
  },
];

function getTodayUTC() {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayUTC() {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function updateStreak(progressDoc) {
  const today = getTodayUTC();
  const yesterday = getYesterdayUTC();

  if (!progressDoc.streak) {
    progressDoc.streak = { current: 0, longest: 0, lastActiveDate: null };
  }

  const last = progressDoc.streak.lastActiveDate;
  if (last === today) return progressDoc.streak;

  progressDoc.streak.current =
    last === yesterday ? (progressDoc.streak.current || 0) + 1 : 1;
  progressDoc.streak.lastActiveDate = today;

  if (progressDoc.streak.current > (progressDoc.streak.longest || 0)) {
    progressDoc.streak.longest = progressDoc.streak.current;
  }

  return progressDoc.streak;
}

export function evaluateBadges(progressDoc) {
  const existing = new Set((progressDoc.badges || []).map((b) => b.id));
  const newlyEarned = [];

  for (const badge of BADGE_CATALOG) {
    if (!existing.has(badge.id) && badge.check(progressDoc)) {
      const earned = {
        id: badge.id,
        name: badge.name,
        description: badge.description,
        earnedAt: new Date(),
      };
      progressDoc.badges.push(earned);
      newlyEarned.push(earned);
    }
  }
  return newlyEarned;
}
