import { suggestedTaskCount } from '../practice/sessionPlanner';

export type Area = 'reading' | 'harakat' | 'vocabulary' | 'grammar';
export type Rating = 0 | 1 | 2; // 0 = no, 1 = partly, 2 = yes
export type SelfRatings = Record<Area, Rating>;

const AREA_ORDER: Area[] = ['reading', 'harakat', 'vocabulary', 'grammar'];
// First day of the curriculum period that teaches each area (see master prompt section 9).
const AREA_START_DAY: Record<Area, number> = { reading: 1, harakat: 1, grammar: 8, vocabulary: 36 };

export type LearnerProfile = {
  level: 'beginner' | 'elementary' | 'intermediate';
  strengths: Area[];
  weaknesses: Area[];
  recommendedStartDay: number;
  suggestedTasks: number;
};

export function evaluateSelfAssessment(ratings: SelfRatings, dailyMinutes: number): LearnerProfile {
  const score = AREA_ORDER.reduce((sum, a) => sum + ratings[a], 0);
  const level = score <= 2 ? 'beginner' : score <= 5 ? 'elementary' : 'intermediate';
  const strengths = AREA_ORDER.filter((a) => ratings[a] === 2);
  const weaknesses = AREA_ORDER.filter((a) => ratings[a] < 2);
  const recommendedStartDay = weaknesses.length === 0 ? 1 : Math.min(...weaknesses.map((a) => AREA_START_DAY[a]));
  return { level, strengths, weaknesses, recommendedStartDay, suggestedTasks: suggestedTaskCount(dailyMinutes) };
}
