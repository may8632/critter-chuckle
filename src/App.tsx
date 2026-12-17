import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  advanceQuestion,
  computeAccuracyPercent,
  createInitialSession,
  DIFFICULTY_SETTINGS,
  expireQuestionTime,
  revealHint,
  startNewDailySafari,
  startNewSafari,
  submitGuess,
  type DifficultyLevel,
  type GameMode,
  type GamePhase,
  type GameSessionState,
  type SafariLength,
} from './game/rules';
import {
  buildDailyChallenge,
  createInitialDailyProgress,
  getActiveDailyStreak,
  getLocalDateKey,
  hasCompletedDailyToday,
  recordDailyCompletion,
  type DailyProgressState,
} from './game/daily';
import {
  playAnimalSound,
  playSuccessFanfare,
  playTapPop,
  playVictoryJingle,
  playWrongWobble,
} from './audio/quirkySynth';
import {
  triggerGentleNudgeHaptic,
  triggerSuccessHaptic,
  triggerVictoryHaptic,
} from './utils/haptics';
import { TitleScreen } from './components/TitleScreen';
import { PlayingView } from './components/PlayingView';
import { PauseModal } from './components/PauseModal';
import { SummaryModal } from './components/SummaryModal';
import { AnimalFactOverlay } from './components/AnimalFactOverlay';

const BEST_SCORE_KEY = 'critter_chuckle_best_score_v1';
const DAILY_PROGRESS_KEY = 'critter_chuckle_daily_v1';

function readStoredBestScore(): number {
  try {
    const raw = window.localStorage.getItem(BEST_SCORE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function saveBestScore(score: number) {
  try {
    window.localStorage.setItem(BEST_SCORE_KEY, String(score));
  } catch {
    // Ignore storage restriction errors
  }
}

function readStoredDailyProgress(): DailyProgressState {
  try {
    const raw = window.localStorage.getItem(DAILY_PROGRESS_KEY);
    if (!raw) return createInitialDailyProgress();
    const parsed = JSON.parse(raw) as Partial<DailyProgressState>;
    return {
      currentStreak: typeof parsed.currentStreak === 'number' ? parsed.currentStreak : 0,
      longestStreak: typeof parsed.longestStreak === 'number' ? parsed.longestStreak : 0,
      totalDaysCompleted:
        typeof parsed.totalDaysCompleted === 'number' ? parsed.totalDaysCompleted : 0,
      lastCompletedDate:
        typeof parsed.lastCompletedDate === 'string' ? parsed.lastCompletedDate : null,
      todayResult: parsed.todayResult ?? null,
    };
  } catch {
    return createInitialDailyProgress();
  }
}

function saveDailyProgress(progress: DailyProgressState) {
  try {
    window.localStorage.setItem(DAILY_PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage restriction errors
  }
}

function mapPhaseToBodyState(phase: GamePhase): string {
  switch (phase) {
    case 'TITLE_MENU':
      return 'title';
    case 'PLAYING':
      return 'playing';
    case 'PAUSED':
      return 'paused';
    case 'ROUND_SUMMARY':
      return 'gameover';
  }
}

function parseDifficultyParam(raw: string | null): DifficultyLevel {
  if (raw === 'easy' || raw === 'medium' || raw === 'hard') return raw;
  return 'medium';
}

export default function App() {
  const initialDifficulty: DifficultyLevel =
    typeof window !== 'undefined'
      ? parseDifficultyParam(new URLSearchParams(window.location.search).get('difficulty'))
      : 'medium';

  const todayKey = useMemo(() => getLocalDateKey(), []);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(initialDifficulty);
  const dailyDeck = useMemo(
    () => buildDailyChallenge(todayKey, difficulty),
    [todayKey, difficulty]
  );

  const [selectedMode, setSelectedMode] = useState<GameMode>('daily');
  const [safariLength, setSafariLength] = useState<SafariLength>(5);
  const [dailyProgress, setDailyProgress] = useState<DailyProgressState>(() =>
    typeof window !== 'undefined' ? readStoredDailyProgress() : createInitialDailyProgress()
  );
  const [isFirstDailyCompletionToday, setIsFirstDailyCompletionToday] = useState(false);

  const [session, setSession] = useState<GameSessionState>(() => {
    const best = typeof window !== 'undefined' ? readStoredBestScore() : 0;
    const params =
      typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const diff = parseDifficultyParam(params?.get('difficulty') ?? null);
    if (params?.get('autostart') === '1') {
      if (params.get('mode') === 'daily') {
        const key = getLocalDateKey();
        const deck = buildDailyChallenge(key, diff);
        return startNewDailySafari(
          deck.questions,
          { dateKey: deck.dateKey, dateLabel: deck.dateLabel, themeTitle: deck.themeTitle },
          best,
          diff
        );
      }
      return startNewSafari(15, best, Math.random, diff);
    }
    return createInitialSession(15, best, Math.random, diff);
  });

  const [timeLeftSeconds, setTimeLeftSeconds] = useState<number | null>(
    () => DIFFICULTY_SETTINGS[session.difficulty].timeLimitSeconds
  );
  const [muted, setMuted] = useState(false);
  const [hapticsEnabled, setHapticsEnabled] = useState(true);
  const [hapticPulseKey, setHapticPulseKey] = useState(0);
  const [wobbleKey, setWobbleKey] = useState(0);
  const [lastFeedback, setLastFeedback] = useState<{
    type: 'correct' | 'wrong' | 'timeout' | null;
    message: string;
    pointsEarned: number;
  }>({ type: null, message: '', pointsEarned: 0 });
  const [showFactOverlay, setShowFactOverlay] = useState(false);
  const factTimerRef = useRef<number | null>(null);

  const clearFactTimer = useCallback(() => {
    if (factTimerRef.current !== null) {
      window.clearTimeout(factTimerRef.current);
      factTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearFactTimer();
  }, [clearFactTimer]);

  const activeDailyStreak = getActiveDailyStreak(dailyProgress, todayKey);
  const completedDailyToday = hasCompletedDailyToday(dailyProgress, todayKey);
  const todayDailyScore = completedDailyToday ? dailyProgress.todayResult?.score ?? null : null;

  // Mirror game state to document.body.dataset.state
  useEffect(() => {
    document.body.dataset.state = mapPhaseToBodyState(session.phase);
  }, [session.phase]);

  // Ensure viewport always lands at top on mobile/desktop when transitioning screens or questions
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [session.phase, session.currentIndex]);

  // Persist best score
  useEffect(() => {
    if (session.bestScore > 0) {
      saveBestScore(session.bestScore);
    }
  }, [session.bestScore]);

  // Persist daily progress
  useEffect(() => {
    saveDailyProgress(dailyProgress);
  }, [dailyProgress]);

  // Countdown timer per animal when difficulty sets a time limit (pauses automatically in PAUSED)
  useEffect(() => {
    if (
      session.phase !== 'PLAYING' ||
      session.isSolved ||
      timeLeftSeconds === null ||
      timeLeftSeconds <= 0
    ) {
      return;
    }

    const timerId = window.setInterval(() => {
      setTimeLeftSeconds((prev) => (prev !== null && prev > 0 ? prev - 1 : prev));
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [session.phase, session.isSolved, timeLeftSeconds]);

  // Handle timer reaching zero gently
  useEffect(() => {
    if (session.phase !== 'PLAYING' || session.isSolved || timeLeftSeconds !== 0) {
      return;
    }
    const animal = session.questions[session.currentIndex]?.animal;
    if (!animal) return;

    triggerGentleNudgeHaptic(hapticsEnabled);
    playWrongWobble(muted);
    setSession((prev) => expireQuestionTime(prev));
    setLastFeedback({
      type: 'timeout',
      message: `Time slipped by! Say hello to our ${animal.name} (${animal.chineseName})—tap Next Animal when ready.`,
      pointsEarned: 0,
    });
  }, [
    hapticsEnabled,
    muted,
    session.currentIndex,
    session.isSolved,
    session.phase,
    session.questions,
    timeLeftSeconds,
  ]);

  const handleStartGame = useCallback(
    (
      modeOverride?: GameMode,
      lengthOverride?: SafariLength,
      difficultyOverride?: DifficultyLevel
    ) => {
      const mode = modeOverride ?? selectedMode;
      const len = lengthOverride ?? safariLength;
      const diff = difficultyOverride ?? difficulty;
      const deckForDifficulty =
        diff === difficulty ? dailyDeck : buildDailyChallenge(todayKey, diff);
      playTapPop(muted);

      const nextSession =
        mode === 'daily'
          ? startNewDailySafari(
              deckForDifficulty.questions,
              {
                dateKey: deckForDifficulty.dateKey,
                dateLabel: deckForDifficulty.dateLabel,
                themeTitle: deckForDifficulty.themeTitle,
              },
              session.bestScore,
              diff
            )
          : startNewSafari(len === 5 ? 15 : len, session.bestScore, Math.random, diff);

      clearFactTimer();
      setShowFactOverlay(false);
      setSession(nextSession);
      setTimeLeftSeconds(DIFFICULTY_SETTINGS[diff].timeLimitSeconds);
      setIsFirstDailyCompletionToday(false);
      setLastFeedback({ type: null, message: '', pointsEarned: 0 });
      setWobbleKey(0);
      setHapticPulseKey(0);

      const firstAnimal = nextSession.questions[0]?.animal;
      if (firstAnimal) {
        setTimeout(() => playAnimalSound(firstAnimal.id, muted), 180);
      }
    },
    [clearFactTimer, dailyDeck, difficulty, muted, safariLength, selectedMode, session.bestScore, todayKey]
  );

  const handleSelectPreset = useCallback(
    (mode: GameMode, len: SafariLength) => {
      playTapPop(muted);
      setSelectedMode(mode);
      setSafariLength(len);
    },
    [muted]
  );

  const handleSelectDifficulty = useCallback(
    (nextDifficulty: DifficultyLevel) => {
      playTapPop(muted);
      setDifficulty(nextDifficulty);
    },
    [muted]
  );

  const handleGuess = useCallback(
    (optionName: string) => {
      if (session.phase !== 'PLAYING' || session.isSolved) return;
      const result = submitGuess(session, optionName);
      if (result.wasDuplicate) return;

      const animal = session.questions[session.currentIndex].animal;
      setSession(result.state);

      if (result.wasCorrect) {
        triggerSuccessHaptic(hapticsEnabled);
        playSuccessFanfare(muted);
        setTimeout(() => playAnimalSound(animal.id, muted), 380);
        setHapticPulseKey((k) => k + 1);
        setLastFeedback({
          type: 'correct',
          message: animal.funnySpeechCorrect,
          pointsEarned: result.pointsEarned,
        });
        clearFactTimer();
        factTimerRef.current = window.setTimeout(() => {
          setShowFactOverlay(true);
          factTimerRef.current = null;
        }, 380);
      } else {
        triggerGentleNudgeHaptic(hapticsEnabled);
        playWrongWobble(muted);
        setWobbleKey((k) => k + 1);
        setLastFeedback({
          type: 'wrong',
          message: animal.funnySpeechWrong,
          pointsEarned: 0,
        });
      }
    },
    [clearFactTimer, hapticsEnabled, muted, session]
  );

  const handleRevealHint = useCallback(() => {
    if (session.phase !== 'PLAYING' || session.isSolved || session.hintRevealed) return;
    playTapPop(muted);
    setSession((prev) => revealHint(prev));
  }, [muted, session.hintRevealed, session.isSolved, session.phase]);

  const handlePlayCurrentSound = useCallback(() => {
    if (session.phase !== 'PLAYING') return;
    const animal = session.questions[session.currentIndex]?.animal;
    if (animal) {
      playAnimalSound(animal.id, muted);
    }
  }, [muted, session.currentIndex, session.phase, session.questions]);

  const handleNext = useCallback(() => {
    if (session.phase !== 'PLAYING' || !session.isSolved) return;
    playTapPop(muted);
    clearFactTimer();
    setShowFactOverlay(false);
    const next = advanceQuestion(session);
    setSession(next);
    setLastFeedback({ type: null, message: '', pointsEarned: 0 });
    setWobbleKey(0);

    if (next.phase === 'ROUND_SUMMARY') {
      triggerVictoryHaptic(hapticsEnabled);
      playVictoryJingle(muted);

      if (next.mode === 'daily') {
        const accuracy = computeAccuracyPercent(next.outcomes);
        const firstTryCount = next.outcomes.filter((o) => o.firstTry).length;
        const update = recordDailyCompletion(
          dailyProgress,
          todayKey,
          next.score,
          accuracy,
          firstTryCount
        );
        setDailyProgress(update.progress);
        setIsFirstDailyCompletionToday(update.isFirstCompletionToday);
      }
    } else {
      setTimeLeftSeconds(DIFFICULTY_SETTINGS[next.difficulty].timeLimitSeconds);
      const nextAnimal = next.questions[next.currentIndex]?.animal;
      if (nextAnimal) {
        setTimeout(() => playAnimalSound(nextAnimal.id, muted), 180);
      }
    }
  }, [clearFactTimer, dailyProgress, hapticsEnabled, muted, session, todayKey]);

  const handlePause = useCallback(() => {
    if (session.phase === 'PLAYING') {
      playTapPop(muted);
      setSession((prev) => ({ ...prev, phase: 'PAUSED' }));
    } else if (session.phase === 'PAUSED') {
      playTapPop(muted);
      setSession((prev) => ({ ...prev, phase: 'PLAYING' }));
    }
  }, [muted, session.phase]);

  const handleBackToTitle = useCallback(() => {
    playTapPop(muted);
    clearFactTimer();
    setShowFactOverlay(false);
    setTimeLeftSeconds(DIFFICULTY_SETTINGS[difficulty].timeLimitSeconds);
    setSession((prev) => createInitialSession(safariLength, prev.bestScore, Math.random, difficulty));
    setLastFeedback({ type: null, message: '', pointsEarned: 0 });
  }, [clearFactTimer, difficulty, muted, safariLength]);

  // Global keyboard shortcuts matched to Title & Playing states
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const key = e.key;

      if (key === 'm' || key === 'M') {
        setMuted((prev) => !prev);
        return;
      }

      if (session.phase === 'TITLE_MENU') {
        if (key === 'Enter' || key === ' ') {
          e.preventDefault();
          handleStartGame();
        }
        return;
      }

      if (session.phase === 'PAUSED') {
        if (key === 'Escape' || key === 'p' || key === 'P') {
          e.preventDefault();
          handlePause();
        }
        return;
      }

      if (session.phase === 'PLAYING') {
        if (key === 'Escape' || key === 'p' || key === 'P') {
          e.preventDefault();
          handlePause();
          return;
        }
        if (key === 'h' || key === 'H') {
          handleRevealHint();
          return;
        }
        if (key === 's' || key === 'S') {
          handlePlayCurrentSound();
          return;
        }
        if (session.isSolved && (key === 'Enter' || key === ' ')) {
          e.preventDefault();
          handleNext();
          return;
        }
        if (!session.isSolved && ['1', '2', '3', '4', '5', '6'].includes(key)) {
          const idx = Number.parseInt(key, 10) - 1;
          const option = session.questions[session.currentIndex]?.options[idx];
          if (option) {
            handleGuess(option);
          }
        }
        return;
      }

      if (session.phase === 'ROUND_SUMMARY') {
        if (key === 'Enter' || key === ' ') {
          e.preventDefault();
          handleStartGame(session.mode, session.safariLength, session.difficulty);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    handleGuess,
    handleNext,
    handlePause,
    handlePlayCurrentSound,
    handleRevealHint,
    handleStartGame,
    session.currentIndex,
    session.difficulty,
    session.isSolved,
    session.mode,
    session.phase,
    session.questions,
    session.safariLength,
  ]);

  if (session.phase === 'TITLE_MENU') {
    return (
      <TitleScreen
        selectedMode={selectedMode}
        safariLength={safariLength}
        difficulty={difficulty}
        onSelectPreset={handleSelectPreset}
        onSelectDifficulty={handleSelectDifficulty}
        onStart={() => handleStartGame()}
        dailyDeck={dailyDeck}
        dailyStreak={activeDailyStreak}
        longestDailyStreak={dailyProgress.longestStreak}
        completedDailyToday={completedDailyToday}
        todayDailyScore={todayDailyScore}
        muted={muted}
        onToggleMute={() => setMuted((m) => !m)}
        hapticsEnabled={hapticsEnabled}
        onToggleHaptics={() => setHapticsEnabled((h) => !h)}
        bestScore={session.bestScore}
      />
    );
  }

  if (session.phase === 'ROUND_SUMMARY') {
    return (
      <SummaryModal
        session={session}
        dailyStreak={activeDailyStreak}
        longestDailyStreak={dailyProgress.longestStreak}
        isFirstDailyCompletionToday={isFirstDailyCompletionToday}
        onPlayAgain={() => handleStartGame(session.mode, session.safariLength, session.difficulty)}
        onTitle={handleBackToTitle}
      />
    );
  }

  const currentQuestion = session.questions[session.currentIndex];

  return (
    <>
      <PlayingView
        session={session}
        timeLeftSeconds={timeLeftSeconds}
        muted={muted}
        hapticsEnabled={hapticsEnabled}
        hapticPulseKey={hapticPulseKey}
        wobbleKey={wobbleKey}
        lastFeedback={lastFeedback}
        onGuess={handleGuess}
        onRevealHint={handleRevealHint}
        onPlayAnimalSound={handlePlayCurrentSound}
        onOpenFactOverlay={() => setShowFactOverlay(true)}
        onNext={handleNext}
        onToggleMute={() => setMuted((m) => !m)}
        onToggleHaptics={() => setHapticsEnabled((h) => !h)}
        onPause={handlePause}
      />
      {session.phase === 'PLAYING' && session.isSolved && showFactOverlay && currentQuestion && (
        <AnimalFactOverlay
          animal={currentQuestion.animal}
          pointsEarned={lastFeedback.pointsEarned}
          hapticsEnabled={hapticsEnabled}
          isLastQuestion={session.currentIndex === session.questions.length - 1}
          onPlaySound={handlePlayCurrentSound}
          onClose={() => setShowFactOverlay(false)}
          onNext={handleNext}
        />
      )}
      {session.phase === 'PAUSED' && (
        <PauseModal
          onResume={handlePause}
          onRestart={() => handleStartGame(session.mode, session.safariLength, session.difficulty)}
          onTitle={handleBackToTitle}
        />
      )}
    </>
  );
}
