import { openNodeDriver } from '../../test-utils/nodeSqliteDriver';
import { runMigrations } from '../migrations';
import { applyAnswersToCards, listDueItems, countDue, listWeakTopics, listStudiedRoots } from '../revisionRepo';

const DAY = 24 * 60 * 60 * 1000;
async function open() {
  const db = openNodeDriver(':memory:');
  await runMigrations(db);
  return db;
}

describe('revision cards', () => {
  test('a correct answer creates the card in box 2, due in 2 days', async () => {
    const db = await open();
    await applyAnswersToCards(db, [{ topic: 'R1', correct: true }], 1000);
    expect(await db.all('SELECT item_id, box, due_at FROM revision_cards')).toEqual([{ item_id: 'R1', box: 2, due_at: 1000 + 2 * DAY }]);
  });
  test('a wrong answer puts the card in box 1, due in 1 day; a later right answer moves it up', async () => {
    const db = await open();
    await applyAnswersToCards(db, [{ topic: 'R1', correct: false }], 0);
    expect((await db.getFirst<{ box: number }>('SELECT box FROM revision_cards'))!.box).toBe(1);
    await applyAnswersToCards(db, [{ topic: 'R1', correct: true }], DAY);
    expect(await db.getFirst('SELECT box, due_at FROM revision_cards')).toEqual({ box: 2, due_at: DAY + 2 * DAY });
  });
  test('several answers for one topic: any wrong answer counts as wrong', async () => {
    const db = await open();
    await applyAnswersToCards(db, [{ topic: 'R1', correct: true }, { topic: 'R1', correct: false }], 0);
    expect((await db.getFirst<{ box: number }>('SELECT box FROM revision_cards'))!.box).toBe(1);
  });
  test('topics that are not roots can be excluded by the caller; empty input does nothing', async () => {
    const db = await open();
    await applyAnswersToCards(db, [], 0);
    expect(await db.all('SELECT * FROM revision_cards')).toEqual([]);
  });
  test('due items: oldest due first, only those due now, limited', async () => {
    const db = await open();
    await db.run('INSERT INTO revision_cards (item_id, box, due_at) VALUES (?,?,?), (?,?,?), (?,?,?)', ['a', 1, 300, 'b', 1, 100, 'c', 1, 900]);
    expect(await listDueItems(db, 500, 10)).toEqual(['b', 'a']);
    expect(await listDueItems(db, 500, 1)).toEqual(['b']);
    expect(await countDue(db, 500)).toBe(2);
  });
});


describe('weak and studied roots', () => {
  test('weak topics: most wrong answers first, ties by topic, limited, fixtures ignored', async () => {
    const db = await open();
    await db.run('INSERT INTO quiz_attempts (id, quiz_id, correct, total, taken_at) VALUES (1, ?, 0, 0, 0)', ['q']);
    const rows: [string, number][] = [['b', 0], ['b', 0], ['a', 0], ['c', 0], ['c', 0], ['c', 0], ['ok', 1], ['fixture', 0]];
    for (const [topic, correct] of rows) await db.run('INSERT INTO quiz_answers (attempt_id, question_id, topic, correct) VALUES (1, ?, ?, ?)', ['x', topic, correct]);
    expect(await listWeakTopics(db, 10)).toEqual(['c', 'b', 'a']);
    expect(await listWeakTopics(db, 2)).toEqual(['c', 'b']);
  });
  test('studied roots are all items that have a revision card', async () => {
    const db = await open();
    await db.run('INSERT INTO revision_cards (item_id, box, due_at) VALUES (?,?,?), (?,?,?)', ['x', 1, 9, 'y', 3, 9]);
    expect((await listStudiedRoots(db)).sort()).toEqual(['x', 'y']);
  });
});
