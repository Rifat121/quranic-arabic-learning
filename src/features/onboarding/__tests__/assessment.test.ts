import { evaluateSelfAssessment } from '../assessment';

const r = (reading: 0 | 1 | 2, harakat: 0 | 1 | 2, vocabulary: 0 | 1 | 2, grammar: 0 | 1 | 2) => ({ reading, harakat, vocabulary, grammar });

describe('evaluateSelfAssessment', () => {
  test('all "no": beginner, every area weak, start day 1', () => {
    expect(evaluateSelfAssessment(r(0, 0, 0, 0), 30)).toEqual({
      level: 'beginner',
      strengths: [],
      weaknesses: ['reading', 'harakat', 'vocabulary', 'grammar'],
      recommendedStartDay: 1,
      suggestedTasks: 4,
    });
  });

  test('all "yes": intermediate, no weaknesses', () => {
    const p = evaluateSelfAssessment(r(2, 2, 2, 2), 60);
    expect(p.level).toBe('intermediate');
    expect(p.weaknesses).toEqual([]);
    expect(p.strengths).toEqual(['reading', 'harakat', 'vocabulary', 'grammar']);
    expect(p.suggestedTasks).toBe(8);
  });

  test('strong reading+harakat, weak grammar and vocabulary: start day 8', () => {
    const p = evaluateSelfAssessment(r(2, 2, 0, 1), 15);
    expect(p.weaknesses).toEqual(['vocabulary', 'grammar']);
    expect(p.recommendedStartDay).toBe(8);
    expect(p.level).toBe('elementary');
  });

  test('only vocabulary weak: start day 36', () => {
    expect(evaluateSelfAssessment(r(2, 2, 1, 2), 30).recommendedStartDay).toBe(36);
  });

  test('partial reading ability still starts at day 1', () => {
    expect(evaluateSelfAssessment(r(1, 2, 2, 2), 30).recommendedStartDay).toBe(1);
  });

  test('score 6 of 8 is the intermediate boundary; 5 is elementary', () => {
    expect(evaluateSelfAssessment(r(2, 2, 2, 0), 30).level).toBe('intermediate');
    expect(evaluateSelfAssessment(r(2, 2, 1, 0), 30).level).toBe('elementary');
  });
});
