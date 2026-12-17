import { ANIMALS, type AnimalId, type AnimalProfile } from './animals';

export type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'ROUND_SUMMARY';
export type GameMode = 'standard' | 'daily';
export type SafariLength = 4 | 5 | 10 | 15;
export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export interface DifficultySettings {
  id: DifficultyLevel;
  label: string;
  optionCount: number;
  distractorCount: number;
  timeLimitSeconds: number | null;
  summaryText: string;
}

export const DIFFICULTY_SETTINGS: Record<DifficultyLevel, DifficultySettings> = {
  easy: {
    id: 'easy',
    label: 'Easy',
    optionCount: 2,
    distractorCount: 1,
    timeLimitSeconds: null,
    summaryText: '2 choices · No timer',
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    optionCount: 4,
    distractorCount: 3,
    timeLimitSeconds: 30,
    summaryText: '4 choices · 30s per animal',
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    optionCount: 6,
    distractorCount: 5,
    timeLimitSeconds: 15,
    summaryText: '6 choices · 15s per animal',
  },
};

export interface QuizQuestion {
  animal: AnimalProfile;
  options: string[];
  correctAnswer: string;
}

export interface QuestionOutcome {
  animalId: AnimalId;
  animalName: string;
  firstTry: boolean;
  usedHint: boolean;
  pointsEarned: number;
  timedOut?: boolean;
}

export interface DailyMeta {
  dateKey: string;
  dateLabel: string;
  themeTitle: string;
}

export interface GameSessionState {
  phase: GamePhase;
  mode: GameMode;
  difficulty: DifficultyLevel;
  safariLength: SafariLength;
  dailyMeta?: DailyMeta;
  questions: QuizQuestion[];
  currentIndex: number;
  wrongGuesses: string[];
  hintRevealed: boolean;
  isSolved: boolean;
  score: number;
  bestScore: number;
  streak: number;
  maxStreak: number;
  outcomes: QuestionOutcome[];
}

export const POINTS_BASE = 100;
export const POINTS_FIRST_TRY_BONUS = 50;
export const POINTS_NO_HINT_BONUS = 25;

/**
 * Deterministic-capable Fisher-Yates shuffle.
 */
export function shuffleArray<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Builds shuffled multiple-choice options for a question based on difficulty:
 * - easy: 1 distractor (2 choices)
 * - medium: 3 distractors (4 choices)
 * - hard: 5 distractors (6 choices, adding 2 extra species from the roster)
 */
export function buildOptionsForAnimal(
  animal: AnimalProfile,
  difficulty: DifficultyLevel = 'medium',
  rng: () => number = Math.random
): string[] {
  const { distractorCount } = DIFFICULTY_SETTINGS[difficulty];
  const primaryPool = shuffleArray(animal.distractors, rng);
  let chosenDistractors = primaryPool.slice(0, distractorCount);

  if (chosenDistractors.length < distractorCount) {
    const usedNames = new Set([animal.name, ...chosenDistractors]);
    const extraPool = shuffleArray(
      ANIMALS.map((a) => a.name).filter((name) => !usedNames.has(name)),
      rng
    );
    chosenDistractors = [
      ...chosenDistractors,
      ...extraPool.slice(0, distractorCount - chosenDistractors.length),
    ];
  }

  return shuffleArray([animal.name, ...chosenDistractors], rng);
}

/**
 * Builds a complete round of shuffled questions with difficulty-scaled option counts.
 */
export function buildSafariQuestions(
  safariLength: SafariLength,
  rng: () => number = Math.random,
  difficulty: DifficultyLevel = 'medium'
): QuizQuestion[] {
  const selectedAnimals = shuffleArray(ANIMALS, rng).slice(0, safariLength);
  return selectedAnimals.map((animal) => {
    const options = buildOptionsForAnimal(animal, difficulty, rng);
    return {
      animal,
      options,
      correctAnswer: animal.name,
    };
  });
}

export function createInitialSession(
  safariLength: SafariLength = 15,
  bestScore = 0,
  rng: () => number = Math.random,
  difficulty: DifficultyLevel = 'medium'
): GameSessionState {
  return {
    phase: 'TITLE_MENU',
    mode: 'standard',
    difficulty,
    safariLength,
    questions: buildSafariQuestions(safariLength, rng, difficulty),
    currentIndex: 0,
    wrongGuesses: [],
    hintRevealed: false,
    isSolved: false,
    score: 0,
    bestScore,
    streak: 0,
    maxStreak: 0,
    outcomes: [],
  };
}

export function startNewSafari(
  safariLength: SafariLength,
  bestScore: number,
  rng: () => number = Math.random,
  difficulty: DifficultyLevel = 'medium'
): GameSessionState {
  return {
    ...createInitialSession(safariLength, bestScore, rng, difficulty),
    phase: 'PLAYING',
  };
}

export function startNewDailySafari(
  questions: QuizQuestion[],
  dailyMeta: DailyMeta,
  bestScore: number,
  difficulty: DifficultyLevel = 'medium'
): GameSessionState {
  return {
    phase: 'PLAYING',
    mode: 'daily',
    difficulty,
    safariLength: 5,
    dailyMeta,
    questions,
    currentIndex: 0,
    wrongGuesses: [],
    hintRevealed: false,
    isSolved: false,
    score: 0,
    bestScore,
    streak: 0,
    maxStreak: 0,
    outcomes: [],
  };
}

export function calculateQuestionPoints(firstTry: boolean, usedHint: boolean): number {
  let pts = POINTS_BASE;
  if (firstTry) pts += POINTS_FIRST_TRY_BONUS;
  if (!usedHint) pts += POINTS_NO_HINT_BONUS;
  return pts;
}

export interface GuessResult {
  state: GameSessionState;
  wasCorrect: boolean;
  wasDuplicate: boolean;
  pointsEarned: number;
}

export function submitGuess(state: GameSessionState, optionName: string): GuessResult {
  if (state.phase !== 'PLAYING' || state.isSolved) {
    return { state, wasCorrect: false, wasDuplicate: true, pointsEarned: 0 };
  }

  const currentQuestion = state.questions[state.currentIndex];
  if (!currentQuestion) {
    return { state, wasCorrect: false, wasDuplicate: true, pointsEarned: 0 };
  }

  if (state.wrongGuesses.includes(optionName)) {
    return { state, wasCorrect: false, wasDuplicate: true, pointsEarned: 0 };
  }

  if (optionName === currentQuestion.correctAnswer) {
    const firstTry = state.wrongGuesses.length === 0;
    const pointsEarned = calculateQuestionPoints(firstTry, state.hintRevealed);
    const nextScore = state.score + pointsEarned;
    const nextStreak = firstTry ? state.streak + 1 : 0;
    const nextMaxStreak = Math.max(state.maxStreak, nextStreak);
    const nextBest = Math.max(state.bestScore, nextScore);

    const outcome: QuestionOutcome = {
      animalId: currentQuestion.animal.id,
      animalName: currentQuestion.animal.name,
      firstTry,
      usedHint: state.hintRevealed,
      pointsEarned,
    };

    return {
      state: {
        ...state,
        isSolved: true,
        score: nextScore,
        bestScore: nextBest,
        streak: nextStreak,
        maxStreak: nextMaxStreak,
        outcomes: [...state.outcomes, outcome],
      },
      wasCorrect: true,
      wasDuplicate: false,
      pointsEarned,
    };
  }

  // Gentle wrong guess: record option, reset active streak, keep playing
  return {
    state: {
      ...state,
      wrongGuesses: [...state.wrongGuesses, optionName],
      streak: 0,
    },
    wasCorrect: false,
    wasDuplicate: false,
    pointsEarned: 0,
  };
}

export function revealHint(state: GameSessionState): GameSessionState {
  if (state.phase !== 'PLAYING' || state.isSolved || state.hintRevealed) {
    return state;
  }
  return {
    ...state,
    hintRevealed: true,
  };
}

export function expireQuestionTime(state: GameSessionState): GameSessionState {
  if (state.phase !== 'PLAYING' || state.isSolved) {
    return state;
  }
  const currentQuestion = state.questions[state.currentIndex];
  if (!currentQuestion) {
    return state;
  }

  const outcome: QuestionOutcome = {
    animalId: currentQuestion.animal.id,
    animalName: currentQuestion.animal.name,
    firstTry: false,
    usedHint: state.hintRevealed,
    pointsEarned: 0,
    timedOut: true,
  };

  return {
    ...state,
    isSolved: true,
    streak: 0,
    outcomes: [...state.outcomes, outcome],
  };
}

export function advanceQuestion(state: GameSessionState): GameSessionState {
  if (state.phase !== 'PLAYING' || !state.isSolved) {
    return state;
  }
  const nextIndex = state.currentIndex + 1;
  if (nextIndex >= state.questions.length) {
    return {
      ...state,
      phase: 'ROUND_SUMMARY',
    };
  }
  return {
    ...state,
    currentIndex: nextIndex,
    wrongGuesses: [],
    hintRevealed: false,
    isSolved: false,
  };
}

export function computeAccuracyPercent(outcomes: readonly QuestionOutcome[]): number {
  if (outcomes.length === 0) return 0;
  const firstTryCount = outcomes.filter((o) => o.firstTry).length;
  return Math.round((firstTryCount / outcomes.length) * 100);
}

export interface SafariRank {
  title: string;
  quip: string;
}

export function getSafariRank(accuracyPercent: number, hintsUsed: number): SafariRank {
  if (accuracyPercent === 100 && hintsUsed === 0) {
    return {
      title: 'Grand Flamingo Whisperer',
      quip: 'Not a single missed feather! Even the owls are asking you for advice.',
    };
  }
  if (accuracyPercent >= 75) {
    return {
      title: 'Honorary Park Ranger',
      quip: 'Sharp eyes and a quicker wit than a chameleon at lunchtime!',
    };
  }
  if (accuracyPercent >= 50) {
    return {
      title: 'Jolly Meadow Explorer',
      quip: 'Every critter in the valley enjoyed a good chuckle with you today.',
    };
  }
  return {
    title: 'Curious Tangerine Balancer',
    quip: 'Take a page from the capybara: zero rush, pure joy, and plenty of smiles!',
  };
}

export function withIndefiniteArticle(noun: string): string {
  const trimmed = noun.trim();
  if (!trimmed) return noun;
  const startsWithVowel = /^[aeiou]/i.test(trimmed);
  return `${startsWithVowel ? 'an' : 'a'} ${trimmed}`;
}

