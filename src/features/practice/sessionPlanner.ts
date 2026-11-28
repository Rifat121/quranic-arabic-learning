export function suggestedTaskCount(minutes: number): number {
  return Math.max(1, Math.floor(minutes / 7));
}

export function planSession(input: { minutes: number; dueReviews: number; newLessonAvailable: boolean }) {
  const slots = suggestedTaskCount(input.minutes);
  if (!input.newLessonAvailable) {
    return { reviews: Math.min(input.dueReviews, slots), newLearning: 0 };
  }
  const reviews = Math.min(input.dueReviews, slots - 1);
  return { reviews, newLearning: slots - reviews > 0 ? 1 : 0 };
}
