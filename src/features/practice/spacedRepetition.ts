// Simple Leitner-box scheduler. Intervals in days per box.
const DAY_MS = 24 * 60 * 60 * 1000;
const BOX_INTERVAL_DAYS = [0, 1, 2, 4, 8, 16]; // index = box number (1..5)
const MAX_BOX = 5;

export type Card = { box: number; dueAt: number };

export function newCard(now: number): Card {
  return { box: 1, dueAt: now };
}

export function reviewCard(card: Card, correct: boolean, now: number): Card {
  const box = correct ? Math.min(card.box + 1, MAX_BOX) : 1;
  const interval = correct ? BOX_INTERVAL_DAYS[box] : 1;
  return { box, dueAt: now + interval * DAY_MS };
}
