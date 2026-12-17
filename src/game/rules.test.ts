import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ANIMAL_CHINESE_NAMES, ANIMALS, getAnimalChineseName, TITLE_BACKDROP_PATH } from './animals';
import {
  advanceQuestion,
  buildSafariQuestions,
  calculateQuestionPoints,
  computeAccuracyPercent,
  DIFFICULTY_SETTINGS,
  expireQuestionTime,
  getSafariRank,
  POINTS_BASE,
  POINTS_FIRST_TRY_BONUS,
  POINTS_NO_HINT_BONUS,
  revealHint,
  startNewSafari,
  submitGuess,
  withIndefiniteArticle,
} from './rules';

test('roster has 15 animals and buildSafariQuestions generates unique options', () => {
  assert.equal(ANIMALS.length, 15);
  assert.equal(new Set(ANIMALS.map((a) => a.id)).size, 15);
  assert.equal(new Set(ANIMALS.map((a) => a.name)).size, 15);

  const q4 = buildSafariQuestions(4);
  assert.equal(q4.length, 4);
  for (const q of q4) {
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options.includes(q.correctAnswer));
  }

  const q10 = buildSafariQuestions(10);
  assert.equal(q10.length, 10);
  assert.equal(new Set(q10.map((q) => q.animal.id)).size, 10);

  const q15 = buildSafariQuestions(15);
  assert.equal(q15.length, 15);
  assert.equal(new Set(q15.map((q) => q.animal.id)).size, 15);
  for (const q of q15) {
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options.includes(q.correctAnswer));
  }
});

test('calculateQuestionPoints awards full bonus on first try without hint', () => {
  assert.equal(
    calculateQuestionPoints(true, false),
    POINTS_BASE + POINTS_FIRST_TRY_BONUS + POINTS_NO_HINT_BONUS
  );
  assert.equal(calculateQuestionPoints(true, true), POINTS_BASE + POINTS_FIRST_TRY_BONUS);
  assert.equal(calculateQuestionPoints(false, false), POINTS_BASE + POINTS_NO_HINT_BONUS);
  assert.equal(calculateQuestionPoints(false, true), POINTS_BASE);
});

test('submitGuess handles wrong guesses gently and awards points on eventual correct guess', () => {
  let state = startNewSafari(4, 0);
  const currentQ = state.questions[0];
  const wrongOption = currentQ.options.find((opt) => opt !== currentQ.correctAnswer)!;

  // First wrong guess
  const wrongRes = submitGuess(state, wrongOption);
  assert.equal(wrongRes.wasCorrect, false);
  assert.equal(wrongRes.wasDuplicate, false);
  assert.equal(wrongRes.state.isSolved, false);
  assert.deepEqual(wrongRes.state.wrongGuesses, [wrongOption]);

  // Duplicate wrong guess is ignored
  const dupRes = submitGuess(wrongRes.state, wrongOption);
  assert.equal(dupRes.wasDuplicate, true);

  // Hint revealed
  const hintedState = revealHint(dupRes.state);
  assert.equal(hintedState.hintRevealed, true);

  // Correct guess after wrong + hint -> base points only (100)
  const correctRes = submitGuess(hintedState, currentQ.correctAnswer);
  assert.equal(correctRes.wasCorrect, true);
  assert.equal(correctRes.pointsEarned, POINTS_BASE);
  assert.equal(correctRes.state.isSolved, true);
  assert.equal(correctRes.state.score, POINTS_BASE);
  assert.equal(correctRes.state.streak, 0);
  assert.equal(correctRes.state.outcomes.length, 1);
  assert.equal(correctRes.state.outcomes[0].firstTry, false);
  assert.equal(correctRes.state.outcomes[0].usedHint, true);
});

test('advancing through all 4 questions finishes round at ROUND_SUMMARY with accurate stats', () => {
  let state = startNewSafari(4, 100);
  for (let i = 0; i < 4; i++) {
    const q = state.questions[i];
    const res = submitGuess(state, q.correctAnswer);
    assert.equal(res.wasCorrect, true);
    state = advanceQuestion(res.state);
  }

  assert.equal(state.phase, 'ROUND_SUMMARY');
  assert.equal(state.outcomes.length, 4);
  assert.equal(state.streak, 4);
  assert.equal(state.maxStreak, 4);
  assert.equal(state.score, 4 * (POINTS_BASE + POINTS_FIRST_TRY_BONUS + POINTS_NO_HINT_BONUS));
  assert.equal(state.bestScore, state.score);
  assert.equal(computeAccuracyPercent(state.outcomes), 100);

  const topRank = getSafariRank(100, 0);
  assert.equal(topRank.title, 'Grand Flamingo Whisperer');
});

test('withIndefiniteArticle selects a vs an accurately', () => {
  assert.equal(withIndefiniteArticle('African Elephant'), 'an African Elephant');
  assert.equal(withIndefiniteArticle('Alpaca'), 'an Alpaca');
  assert.equal(withIndefiniteArticle('Emperor Penguin'), 'an Emperor Penguin');
  assert.equal(withIndefiniteArticle('Flamingo'), 'a Flamingo');
  assert.equal(withIndefiniteArticle('Sea Otter'), 'a Sea Otter');
});

test('every target animal and distractor option has accurate Simplified Chinese characters', () => {
  const hasCjk = /[\u4e00-\u9fff]/;

  for (const animal of ANIMALS) {
    assert.ok(
      hasCjk.test(animal.chineseName),
      `Expected animal ${animal.name} to have CJK chineseName`
    );
    assert.equal(ANIMAL_CHINESE_NAMES[animal.name], animal.chineseName);

    for (const distractor of animal.distractors) {
      const zh = getAnimalChineseName(distractor);
      assert.ok(
        hasCjk.test(zh),
        `Expected distractor "${distractor}" for ${animal.name} to have CJK translation`
      );
    }
  }
});

test('difficulty settings adjust distractor option counts and round time limits', () => {
  assert.equal(DIFFICULTY_SETTINGS.easy.timeLimitSeconds, null);
  assert.equal(DIFFICULTY_SETTINGS.medium.timeLimitSeconds, 30);
  assert.equal(DIFFICULTY_SETTINGS.hard.timeLimitSeconds, 15);

  const easyQuestions = buildSafariQuestions(5, Math.random, 'easy');
  const mediumQuestions = buildSafariQuestions(5, Math.random, 'medium');
  const hardQuestions = buildSafariQuestions(15, Math.random, 'hard');

  for (const q of easyQuestions) {
    assert.equal(q.options.length, 2);
    assert.equal(new Set(q.options).size, 2);
    assert.ok(q.options.includes(q.correctAnswer));
  }

  for (const q of mediumQuestions) {
    assert.equal(q.options.length, 4);
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options.includes(q.correctAnswer));
  }

  for (const q of hardQuestions) {
    assert.equal(q.options.length, 6);
    assert.equal(new Set(q.options).size, 6);
    assert.ok(q.options.includes(q.correctAnswer));
    for (const opt of q.options) {
      assert.ok(getAnimalChineseName(opt).length > 0, `Missing Chinese name for ${opt}`);
    }
  }
});

test('expireQuestionTime gently reveals the animal with 0 points and resets streak', () => {
  const initial = startNewSafari(4, 0, Math.random, 'hard');
  assert.equal(initial.difficulty, 'hard');
  const solvedFirst = submitGuess(initial, initial.questions[0].correctAnswer).state;
  const secondQuestionState = advanceQuestion(solvedFirst);
  assert.equal(secondQuestionState.streak, 1);

  const expired = expireQuestionTime(secondQuestionState);
  assert.equal(expired.isSolved, true);
  assert.equal(expired.streak, 0);
  assert.equal(expired.outcomes.length, 2);
  assert.equal(expired.outcomes[1].pointsEarned, 0);
  assert.equal(expired.outcomes[1].firstTry, false);
  assert.equal(expired.outcomes[1].timedOut, true);
});

test('all animal and title backdrop image paths are relative and exist in src/assets', () => {
  assert.ok(!TITLE_BACKDROP_PATH.startsWith('/'), 'Backdrop path must not be root-relative');
  assert.ok(
    fs.existsSync(path.resolve(process.cwd(), 'src', TITLE_BACKDROP_PATH)),
    `Missing backdrop asset: ${TITLE_BACKDROP_PATH}`
  );

  for (const animal of ANIMALS) {
    assert.ok(!animal.imagePath.startsWith('/'), `Path for ${animal.id} must not be root-relative`);
    assert.ok(
      fs.existsSync(path.resolve(process.cwd(), 'src', animal.imagePath)),
      `Missing asset for ${animal.id}: ${animal.imagePath}`
    );
  }
});


