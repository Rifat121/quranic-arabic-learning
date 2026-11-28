import type { MultipleChoiceQuestion } from '../practice/quizEngine';
import type { RootStat } from '../../content/rootStats';

export type RootLesson = { number: number; roots: string[] };

// Lessons follow frequency: lesson 1 has the most common roots.
export function buildRootLessons(stats: RootStat[], perLesson = 5, maxLessons = Infinity): RootLesson[] {
  const lessons: RootLesson[] = [];
  for (let i = 0; i < stats.length && lessons.length < maxLessons; i += perLesson) {
    lessons.push({ number: lessons.length + 1, roots: stats.slice(i, i + perLesson).map((s) => s.root) });
  }
  return lessons;
}

export function seededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: T[], rng: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export type RootCard = {
  root: string;
  form: string | null; // a word form used only with this root
  meanings: string[]; // most frequent Bangla renderings of this root's words
  allMeanings: string[]; // every Bangla rendering seen for this root
};
export type Pools = { roots: string[]; meanings: string[] };

function build(id: string, topic: string, prompt: string, correct: string, distractors: string[], rng: () => number): MultipleChoiceQuestion {
  const options = shuffle([correct, ...distractors], rng);
  return { id, topic, prompt, options, correctIndex: options.indexOf(correct) };
}

// Only questions that can be built from the data with real distractors; nothing is invented.
export function makeLessonQuestions(cards: RootCard[], pools: Pools, rng: () => number): MultipleChoiceQuestion[] {
  const out: MultipleChoiceQuestion[] = [];
  for (const card of cards) {
    if (card.form) {
      const others = shuffle([...new Set(pools.roots.filter((r) => r !== card.root))], rng).slice(0, 3);
      if (others.length === 3) out.push(build(`form:${card.root}`, card.root, `Which root does this word come from?\n\n${card.form}`, card.root, others, rng));
    }
    if (card.meanings.length > 0) {
      const correct = card.meanings[Math.floor(rng() * Math.min(3, card.meanings.length))];
      const used = new Set(card.allMeanings);
      const others = shuffle([...new Set(pools.meanings.filter((m) => !used.has(m)))], rng).slice(0, 3);
      if (others.length === 3) out.push(build(`mean:${card.root}`, card.root, `Which Bangla meaning is used for words of the root ${card.root}?`, correct, others, rng));
    }
  }
  return out;
}
