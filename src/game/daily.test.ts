import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildDailyChallenge,
  createInitialDailyProgress,
  DAILY_CHALLENGE_LENGTH,
  formatDailyDateLabel,
  getActiveDailyStreak,
  getPreviousDateKey,
  hasCompletedDailyToday,
  recordDailyCompletion,
} from './daily';

test('buildDailyChallenge curates 5 deterministic animals per calendar day', () => {
  const deckA1 = buildDailyChallenge('2026-11-23');
  const deckA2 = buildDailyChallenge('2026-11-23');
  const deckB = buildDailyChallenge('2026-11-24');

  assert.equal(deckA1.questions.length, DAILY_CHALLENGE_LENGTH);
  assert.deepEqual(
    deckA1.questions.map((q) => q.animal.id),
    deckA2.questions.map((q) => q.animal.id)
  );
  assert.deepEqual(
    deckA1.questions.map((q) => q.options),
    deckA2.questions.map((q) => q.options)
  );
  assert.notDeepEqual(
    deckA1.questions.map((q) => q.animal.id),
    deckB.questions.map((q) => q.animal.id)
  );
  assert.equal(formatDailyDateLabel('2026-11-23'), 'Nov 23');

  const deckEasy = buildDailyChallenge('2026-11-23', 'easy');
  const deckHard = buildDailyChallenge('2026-11-23', 'hard');
  assert.deepEqual(
    deckEasy.questions.map((q) => q.animal.id),
    deckA1.questions.map((q) => q.animal.id)
  );
  assert.deepEqual(
    deckHard.questions.map((q) => q.animal.id),
    deckA1.questions.map((q) => q.animal.id)
  );
  assert.ok(deckEasy.questions.every((q) => q.options.length === 2));
  assert.ok(deckHard.questions.every((q) => q.options.length === 6));
});

test('getPreviousDateKey handles month and year boundaries accurately', () => {
  assert.equal(getPreviousDateKey('2026-11-23'), '2026-11-22');
  assert.equal(getPreviousDateKey('2026-03-01'), '2026-02-28');
  assert.equal(getPreviousDateKey('2026-01-01'), '2025-12-31');
});

test('daily streak increments on consecutive days, ignores same-day replays, and resets after missed days', () => {
  let progress = createInitialDailyProgress();
  assert.equal(getActiveDailyStreak(progress, '2026-11-23'), 0);

  // Day 1 completion
  const day1 = recordDailyCompletion(progress, '2026-11-22', 825, 80, 4);
  progress = day1.progress;
  assert.equal(day1.isFirstCompletionToday, true);
  assert.equal(progress.currentStreak, 1);
  assert.equal(progress.longestStreak, 1);

  // Active streak still valid on Day 2 before playing
  assert.equal(getActiveDailyStreak(progress, '2026-11-23'), 1);
  assert.equal(hasCompletedDailyToday(progress, '2026-11-23'), false);

  // Day 2 completion increments streak to 2
  const day2 = recordDailyCompletion(progress, '2026-11-23', 875, 100, 5);
  progress = day2.progress;
  assert.equal(day2.isFirstCompletionToday, true);
  assert.equal(progress.currentStreak, 2);
  assert.equal(progress.longestStreak, 2);
  assert.equal(progress.totalDaysCompleted, 2);
  assert.equal(hasCompletedDailyToday(progress, '2026-11-23'), true);

  // Same-day replay does not increment streak or overwrite official daily score
  const replay = recordDailyCompletion(progress, '2026-11-23', 500, 20, 1);
  assert.equal(replay.isFirstCompletionToday, false);
  assert.equal(replay.progress.currentStreak, 2);
  assert.equal(replay.progress.todayResult?.score, 875);

  // Skipping a day resets active streak to 0 while preserving longestStreak
  assert.equal(getActiveDailyStreak(progress, '2026-11-25'), 0);
  const dayAfterSkip = recordDailyCompletion(progress, '2026-11-25', 700, 60, 3);
  assert.equal(dayAfterSkip.progress.currentStreak, 1);
  assert.equal(dayAfterSkip.progress.longestStreak, 2);
  assert.equal(dayAfterSkip.progress.totalDaysCompleted, 3);
});
