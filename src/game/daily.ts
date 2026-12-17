import { ANIMALS } from './animals';
import {
  buildOptionsForAnimal,
  shuffleArray,
  type DifficultyLevel,
  type QuizQuestion,
} from './rules';

export const DAILY_CHALLENGE_LENGTH = 5;

const DAILY_THEMES = [
  'Morning Meadow Five',
  'Pond & Canopy Showcase',
  'Sunny Pasture Favorites',
  'Curious Critter Almanac',
  'Golden Hour Wildlife',
  'Whispering Woods Five',
  'Wildflower Trail Lineup',
] as const;

export interface DailyChallengeDeck {
  dateKey: string;
  dateLabel: string;
  themeTitle: string;
  questions: QuizQuestion[];
}

export interface DailyResultRecord {
  dateKey: string;
  score: number;
  accuracyPercent: number;
  firstTryCount: number;
}

export interface DailyProgressState {
  currentStreak: number;
  longestStreak: number;
  totalDaysCompleted: number;
  lastCompletedDate: string | null;
  todayResult: DailyResultRecord | null;
}

/**
 * Formats a Date into local YYYY-MM-DD.
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns the previous calendar date key (YYYY-MM-DD) cleanly across month/year boundaries.
 */
export function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map((part) => Number.parseInt(part, 10));
  const utc = new Date(Date.UTC(y, m - 1, d));
  utc.setUTCDate(utc.getUTCDate() - 1);
  const py = utc.getUTCFullYear();
  const pm = String(utc.getUTCMonth() + 1).padStart(2, '0');
  const pd = String(utc.getUTCDate()).padStart(2, '0');
  return `${py}-${pm}-${pd}`;
}

const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export function formatDailyDateLabel(dateKey: string): string {
  const [, m, d] = dateKey.split('-').map((part) => Number.parseInt(part, 10));
  const monthName = MONTH_NAMES[(m - 1 + 12) % 12] ?? 'Day';
  return `${monthName} ${d}`;
}

/**
 * Deterministic 32-bit FNV-1a hash of a string.
 */
export function hashDateString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Mulberry32 deterministic PRNG seeded by a 32-bit unsigned integer.
 */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Deterministically curates a special 5-animal Daily Challenge for a given YYYY-MM-DD key.
 */
export function buildDailyChallenge(
  dateKey: string,
  difficulty: DifficultyLevel = 'medium'
): DailyChallengeDeck {
  const seed = hashDateString(`critter-chuckle-daily:${dateKey}`);
  const rng = createSeededRng(seed);
  const selectedAnimals = shuffleArray(ANIMALS, rng).slice(0, DAILY_CHALLENGE_LENGTH);
  const themeIndex = seed % DAILY_THEMES.length;

  const questions: QuizQuestion[] = selectedAnimals.map((animal) => ({
    animal,
    options: buildOptionsForAnimal(animal, difficulty, rng),
    correctAnswer: animal.name,
  }));

  return {
    dateKey,
    dateLabel: formatDailyDateLabel(dateKey),
    themeTitle: DAILY_THEMES[themeIndex],
    questions,
  };
}

export function createInitialDailyProgress(): DailyProgressState {
  return {
    currentStreak: 0,
    longestStreak: 0,
    totalDaysCompleted: 0,
    lastCompletedDate: null,
    todayResult: null,
  };
}

/**
 * Returns the live active streak as of `todayKey`.
 * If the user hasn't played today or yesterday, active streak resets to 0 while longestStreak stays intact.
 */
export function getActiveDailyStreak(
  progress: DailyProgressState,
  todayKey: string
): number {
  if (!progress.lastCompletedDate) return 0;
  const yesterdayKey = getPreviousDateKey(todayKey);
  if (
    progress.lastCompletedDate === todayKey ||
    progress.lastCompletedDate === yesterdayKey
  ) {
    return progress.currentStreak;
  }
  return 0;
}

export function hasCompletedDailyToday(
  progress: DailyProgressState,
  todayKey: string
): boolean {
  return progress.lastCompletedDate === todayKey && progress.todayResult?.dateKey === todayKey;
}

export interface DailyCompletionUpdate {
  progress: DailyProgressState;
  isFirstCompletionToday: boolean;
}

export function recordDailyCompletion(
  progress: DailyProgressState,
  todayKey: string,
  score: number,
  accuracyPercent: number,
  firstTryCount: number
): DailyCompletionUpdate {
  if (hasCompletedDailyToday(progress, todayKey)) {
    return {
      progress,
      isFirstCompletionToday: false,
    };
  }

  const yesterdayKey = getPreviousDateKey(todayKey);
  const nextStreak =
    progress.lastCompletedDate === yesterdayKey ? progress.currentStreak + 1 : 1;
  const nextLongest = Math.max(progress.longestStreak, nextStreak);

  return {
    progress: {
      currentStreak: nextStreak,
      longestStreak: nextLongest,
      totalDaysCompleted: progress.totalDaysCompleted + 1,
      lastCompletedDate: todayKey,
      todayResult: {
        dateKey: todayKey,
        score,
        accuracyPercent,
        firstTryCount,
      },
    },
    isFirstCompletionToday: true,
  };
}
