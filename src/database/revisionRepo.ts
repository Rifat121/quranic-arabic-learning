import type { SqlDriver } from './driver';
import { newCard, reviewCard } from '../features/practice/spacedRepetition';

// Each answer's topic is an item (a root). A topic counts as correct only if all its answers were correct.
export async function applyAnswersToCards(db: SqlDriver, answers: { topic: string; correct: boolean }[], now: number) {
  const byTopic = new Map<string, boolean>();
  for (const a of answers) byTopic.set(a.topic, (byTopic.get(a.topic) ?? true) && a.correct);
  for (const [item, correct] of byTopic) {
    const row = await db.getFirst<{ box: number; due_at: number }>('SELECT box, due_at FROM revision_cards WHERE item_id = ?', [item]);
    const next = reviewCard(row ? { box: row.box, dueAt: row.due_at } : newCard(now), correct, now);
    await db.run(
      'INSERT INTO revision_cards (item_id, box, due_at) VALUES (?,?,?) ON CONFLICT(item_id) DO UPDATE SET box = excluded.box, due_at = excluded.due_at',
      [item, next.box, next.dueAt],
    );
  }
}

export async function listDueItems(db: SqlDriver, now: number, limit: number): Promise<string[]> {
  const rows = await db.all<{ item_id: string }>('SELECT item_id FROM revision_cards WHERE due_at <= ? ORDER BY due_at, item_id LIMIT ?', [now, limit]);
  return rows.map((r) => r.item_id);
}

export async function countDue(db: SqlDriver, now: number): Promise<number> {
  return (await db.getFirst<{ n: number }>('SELECT COUNT(*) AS n FROM revision_cards WHERE due_at <= ?', [now]))!.n;
}

// Roots with the most wrong answers first (ties by root); old test fixtures are ignored.
export async function listWeakTopics(db: SqlDriver, limit: number): Promise<string[]> {
  const rows = await db.all<{ topic: string }>(
    "SELECT topic FROM quiz_answers WHERE correct = 0 AND topic <> 'fixture' GROUP BY topic ORDER BY COUNT(*) DESC, topic LIMIT ?", [limit]);
  return rows.map((r) => r.topic);
}

export async function listStudiedRoots(db: SqlDriver): Promise<string[]> {
  return (await db.all<{ item_id: string }>('SELECT item_id FROM revision_cards')).map((r) => r.item_id);
}
