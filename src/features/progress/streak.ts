// Dates are 'YYYY-MM-DD' strings (local calendar day of the learner).
const DAY_MS = 24 * 60 * 60 * 1000;

function dayNumber(date: string): number {
  const [y, m, d] = date.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / DAY_MS);
}

export function currentStreak(studyDays: string[], today: string): number {
  const days = new Set(studyDays.map(dayNumber));
  const t = dayNumber(today);
  let cursor = days.has(t) ? t : t - 1; // today not studied yet does not break the streak
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor -= 1;
  }
  return streak;
}

export function longestStreak(studyDays: string[]): number {
  const sorted = [...new Set(studyDays.map(dayNumber))].sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  sorted.forEach((d, i) => {
    run = i > 0 && d === sorted[i - 1] + 1 ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}
