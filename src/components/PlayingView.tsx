import { useState } from 'react';
import {
  Volume2,
  VolumeX,
  Lightbulb,
  Pause,
  Check,
  X,
  ArrowRight,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { getAnimalChineseName } from '../game/animals';
import { getAnimalImageSrc } from '../game/animalAssets';
import { DIFFICULTY_SETTINGS, withIndefiniteArticle, type GameSessionState } from '../game/rules';

interface PlayingViewProps {
  session: GameSessionState;
  timeLeftSeconds: number | null;
  muted: boolean;
  hapticsEnabled: boolean;
  hapticPulseKey: number;
  wobbleKey: number;
  lastFeedback: {
    type: 'correct' | 'wrong' | 'timeout' | null;
    message: string;
    pointsEarned: number;
  };
  onGuess: (optionName: string) => void;
  onRevealHint: () => void;
  onPlayAnimalSound: () => void;
  onOpenFactOverlay: () => void;
  onNext: () => void;
  onToggleMute: () => void;
  onToggleHaptics: () => void;
  onPause: () => void;
}

const CONFETTI_OFFSETS = [
  { x: '16%', y: '20%', color: '#D97706', delay: '0ms' },
  { x: '82%', y: '18%', color: '#1B5E3C', delay: '60ms' },
  { x: '26%', y: '12%', color: '#E11D48', delay: '110ms' },
  { x: '72%', y: '14%', color: '#0284C7', delay: '40ms' },
  { x: '50%', y: '10%', color: '#D97706', delay: '90ms' },
];

export function PlayingView({
  session,
  timeLeftSeconds,
  muted,
  hapticsEnabled,
  hapticPulseKey,
  wobbleKey,
  lastFeedback,
  onGuess,
  onRevealHint,
  onPlayAnimalSound,
  onOpenFactOverlay,
  onNext,
  onToggleMute,
  onToggleHaptics,
  onPause,
}: PlayingViewProps) {
  const [imageError, setImageError] = useState<Record<string, boolean>>({});
  const question = session.questions[session.currentIndex];
  const { animal } = question;
  const totalQuestions = session.questions.length;
  const isLastQuestion = session.currentIndex === totalQuestions - 1;
  const difficultyConfig = DIFFICULTY_SETTINGS[session.difficulty];
  const isTimedOut = lastFeedback.type === 'timeout';
  const hasManyOptions = question.options.length > 4;

  return (
    <div className="min-h-screen w-full bg-[#FAF7F0] text-[#1C2B22] flex flex-col">
      {/* Compact Perimeter HUD Header */}
      <header className="w-full border-b-2 border-[#E6DFD1] bg-[#FFFFFF]/85 px-4 py-2.5 sm:px-8 sm:py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          {/* Live Tabular Metrics */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-base sm:text-xl font-bold tabular-nums">
            {session.mode === 'daily' && session.dailyMeta && (
              <>
                <span className="text-[#B45309]">Daily · {session.dailyMeta.dateLabel}</span>
                <span aria-hidden="true" className="text-[#B8B0A0]">
                  ·
                </span>
              </>
            )}
            <span className="text-[#1C2B22]">
              Animal {session.currentIndex + 1} of {totalQuestions}
            </span>
            <span aria-hidden="true" className="text-[#B8B0A0]">
              ·
            </span>
            <span className="text-[#4A5D51]">{difficultyConfig.label}</span>
            <span aria-hidden="true" className="text-[#B8B0A0]">
              ·
            </span>
            <span className="text-[#1B5E3C]">Score {session.score}</span>
            {timeLeftSeconds !== null && (
              <>
                <span aria-hidden="true" className="text-[#B8B0A0]">
                  ·
                </span>
                <span
                  aria-label={`Time remaining ${timeLeftSeconds} seconds`}
                  className={
                    isTimedOut || timeLeftSeconds <= 5
                      ? 'text-[#9A3412]'
                      : timeLeftSeconds <= 10
                        ? 'text-[#B45309]'
                        : 'text-[#1C2B22]'
                  }
                >
                  {isTimedOut ? "Time's Up" : `Time ${timeLeftSeconds}s`}
                </span>
              </>
            )}
            {session.streak > 0 && (
              <>
                <span aria-hidden="true" className="text-[#B8B0A0]">
                  ·
                </span>
                <span className="text-[#B45309]">Streak {session.streak}</span>
              </>
            )}
          </div>

          {/* Utility Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleHaptics();
              }}
              aria-pressed={hapticsEnabled}
              aria-label={hapticsEnabled ? 'Turn haptic vibration off' : 'Turn haptic vibration on'}
              className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7F0] border-2 border-[#D6D0C4] text-[#1C2B22] text-base font-semibold hover:border-[#1B5E3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Smartphone
                className={`w-5 h-5 ${hapticsEnabled ? 'text-[#1B5E3C]' : 'text-[#78716C]'}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">{hapticsEnabled ? 'Haptics' : 'No Haptics'}</span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onToggleMute();
              }}
              aria-pressed={!muted}
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              className="inline-flex items-center gap-2 min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7F0] border-2 border-[#D6D0C4] text-[#1C2B22] text-base font-semibold hover:border-[#1B5E3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-5 h-5 text-[#9A3412]" aria-hidden="true" />
              ) : (
                <Volume2 className="w-5 h-5 text-[#1B5E3C]" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{muted ? 'Muted' : 'Sound'}</span>
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onPause();
              }}
              aria-label="Pause game"
              className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FAF7F0] border-2 border-[#D6D0C4] text-[#1C2B22] text-base font-semibold hover:border-[#1B5E3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Pause className="w-5 h-5 text-[#1C2B22]" aria-hidden="true" />
              <span>Pause</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Playfield */}
      <main className="flex-1 flex items-start lg:items-center justify-center px-4 py-4 sm:px-8 sm:py-7">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-9 items-start">
          {/* Left Column: Large Clear Animal Portrait + Sound & Hint */}
          <section className="lg:col-span-6 flex flex-col gap-3.5" aria-label="Animal portrait">
            <div className="relative">
              {/* Visual Haptic Pulse Rings on successful identification */}
              {hapticPulseKey > 0 && session.isSolved && (
                <div
                  key={`pulse-${hapticPulseKey}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-2 rounded-[28px] border-4 border-[#1B5E3C] animate-haptic-ripple z-20"
                />
              )}

              {/* Portrait Container with humorous dance / cheeky wobble */}
              <div
                key={`portrait-${animal.id}-${session.isSolved ? 'solved' : wobbleKey}`}
                className={`relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-[#F2EDE1] border-4 ${
                  session.isSolved ? 'border-[#1B5E3C] animate-critter-dance' : 'border-[#D6D0C4]'
                } ${!session.isSolved && wobbleKey > 0 ? 'animate-critter-wobble' : ''} shadow-sm`}
              >
                {!imageError[animal.id] ? (
                  <img
                    src={getAnimalImageSrc(animal.id)}
                    alt={
                      session.isSolved
                        ? `Illustrated portrait of ${withIndefiniteArticle(animal.name)}`
                        : 'Illustrated animal waiting to be guessed'
                    }
                    referrerPolicy="no-referrer"
                    onError={() => setImageError((prev) => ({ ...prev, [animal.id]: true }))}
                    className="h-full w-full object-cover select-none"
                  />
                ) : (
                  <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#EFE9DB] to-[#E3DAC6]">
                    <Sparkles className="w-14 h-14 text-[#1B5E3C] mb-3" aria-hidden="true" />
                    <p className="text-xl font-bold text-[#1C2B22]">
                      {session.isSolved
                        ? `${animal.name} (${animal.chineseName})`
                        : 'Mystery Meadow Critter'}
                    </p>
                  </div>
                )}

                {/* Celebratory floating geometric confetti bursts when solved */}
                {session.isSolved && (
                  <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                    {CONFETTI_OFFSETS.map((bit, i) => (
                      <svg
                        key={`${hapticPulseKey}-${i}`}
                        viewBox="0 0 24 24"
                        style={{
                          left: bit.x,
                          top: bit.y,
                          animationDelay: bit.delay,
                        }}
                        className="absolute w-7 h-7 animate-confetti-float"
                      >
                        <path
                          d="M12 2L14.8 8.5L22 9.3L16.5 14L18.2 21L12 17.3L5.8 21L7.5 14L2 9.3L9.2 8.5L12 2Z"
                          fill={bit.color}
                        />
                      </svg>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Speech Bubble Quip (appears on wrong guess or correct answer) */}
            {lastFeedback.type && (
              <div
                key={`speech-${lastFeedback.type}-${wobbleKey}-${session.isSolved}`}
                role="status"
                aria-live="polite"
                className={`animate-speech-pop rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4 border-2 text-lg sm:text-xl font-semibold leading-snug ${
                  lastFeedback.type === 'correct'
                    ? 'bg-[#E9F5EE] border-[#1B5E3C] text-[#13442B]'
                    : 'bg-[#FEF3C7] border-[#D97706] text-[#78350F]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span>“{lastFeedback.message}”</span>
                  {lastFeedback.type === 'correct' && hapticsEnabled && (
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1B5E3C] whitespace-nowrap shrink-0 pt-0.5">
                      <Smartphone className="w-4 h-4" aria-hidden="true" />
                      Haptic Pulse
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Animal Sound & Clue Action Bar */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onPlayAnimalSound();
                }}
                className="flex-1 min-w-[190px] min-h-[54px] sm:min-h-[60px] inline-flex items-center justify-center gap-2.5 px-4 py-3 rounded-2xl bg-[#FFFFFF] border-2 border-[#1B5E3C] text-[#1B5E3C] hover:bg-[#E9F5EE] text-base sm:text-xl font-bold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3C]"
              >
                <Volume2 className="w-6 h-6 shrink-0" aria-hidden="true" />
                <span>Hear Sound · {animal.soundLabel}</span>
              </button>

              {!session.isSolved && !session.hintRevealed && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onRevealHint();
                  }}
                  className="min-h-[54px] sm:min-h-[60px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#FFFBEB] border-2 border-[#D97706] text-[#92400E] hover:bg-[#FEF3C7] text-base sm:text-xl font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]"
                >
                  <Lightbulb className="w-6 h-6 shrink-0" aria-hidden="true" />
                  <span>Show Clue</span>
                </button>
              )}
            </div>

            {/* Revealed Humorous Clue */}
            {session.hintRevealed && !session.isSolved && (
              <div className="rounded-2xl bg-[#FFFBEB] border-2 border-[#D97706] px-5 py-3.5 text-lg sm:text-xl font-medium text-[#78350F] leading-relaxed">
                <span className="font-bold">Clue: </span>
                {animal.hint}
              </div>
            )}
          </section>

          {/* Right Column: Large Tap-to-Select Answers + Fun Fact */}
          <section className="lg:col-span-6 flex flex-col gap-4 sm:gap-5" aria-label="Answer choices">
            <div>
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#1C2B22] leading-tight">
                {session.isSolved
                  ? isTimedOut
                    ? `Time’s up! It is ${withIndefiniteArticle(animal.name)} (${animal.chineseName})!`
                    : `Yes! It is ${withIndefiniteArticle(animal.name)} (${animal.chineseName})!`
                  : 'Who is this charming critter?'}
              </h1>
              {!session.isSolved && (
                <p className="mt-1 text-base sm:text-lg font-medium text-[#4A5D51]">
                  {timeLeftSeconds !== null
                    ? `Tap the animal name below (${timeLeftSeconds}s left).`
                    : 'Tap the animal name below — take your time, no rush!'}
                </p>
              )}
            </div>

            {/* Extra-Large Senior-Friendly Tap Buttons */}
            <div
              className={
                hasManyOptions
                  ? 'grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3'
                  : 'flex flex-col gap-2.5 sm:gap-3.5'
              }
            >
              {question.options.map((option, idx) => {
                const isTriedWrong = session.wrongGuesses.includes(option);
                const isCorrectOption = session.isSolved && option === question.correctAnswer;
                const isDisabled = session.isSolved || isTriedWrong;

                let btnClasses =
                  'bg-[#FFFFFF] border-[#CFC8B8] text-[#1C2B22] hover:border-[#1B5E3C] hover:bg-[#F2F7F4] cursor-pointer';
                if (isCorrectOption) {
                  btnClasses = 'bg-[#1B5E3C] border-[#14482E] text-white cursor-default';
                } else if (isTriedWrong) {
                  btnClasses = 'bg-[#EFECE3] border-[#DDD7C8] text-[#6E746C] cursor-not-allowed';
                } else if (session.isSolved) {
                  btnClasses = 'bg-[#F5F1E7] border-[#E2DDD0] text-[#787F75] cursor-default opacity-75';
                }

                return (
                  <button
                    key={option}
                    type="button"
                    disabled={isDisabled}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      onGuess(option);
                    }}
                    className={`w-full ${
                      hasManyOptions
                        ? 'min-h-[60px] sm:min-h-[70px] px-3.5 sm:px-4 py-2.5 sm:py-3'
                        : 'min-h-[62px] sm:min-h-[78px] px-4 sm:px-5 py-3 sm:py-4'
                    } rounded-2xl border-2 flex items-center justify-between gap-3 text-left transition-colors transition-transform active:scale-[0.99] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3C] ${btnClasses}`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        aria-hidden="true"
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-base sm:text-lg font-extrabold shrink-0 tabular-nums ${
                          isCorrectOption
                            ? 'bg-white/20 text-white'
                            : isTriedWrong
                              ? 'bg-[#E2DDD0] text-[#6E746C]'
                              : 'bg-[#F2EDE1] text-[#1C2B22]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 min-w-0">
                        <span
                          className={`${
                            hasManyOptions ? 'text-lg sm:text-xl' : 'text-xl sm:text-[25px]'
                          } font-bold leading-tight`}
                        >
                          {option}
                        </span>
                        <span
                          lang="zh-Hans"
                          className={`${
                            hasManyOptions ? 'text-base sm:text-lg' : 'text-lg sm:text-2xl'
                          } font-bold leading-tight whitespace-nowrap ${
                            isCorrectOption
                              ? 'text-white/95'
                              : isTriedWrong
                                ? 'text-[#6E746C]'
                                : 'text-[#4A5D51]'
                          }`}
                        >
                          {getAnimalChineseName(option)}
                        </span>
                      </div>
                    </div>

                    {/* Explicit non-hue state indicator */}
                    {isCorrectOption && (
                      <span className="inline-flex items-center gap-1.5 text-base sm:text-lg font-bold text-white whitespace-nowrap shrink-0">
                        <Check className="w-5 h-5 sm:w-6 sm:h-6" aria-hidden="true" />
                        <span>{isTimedOut ? 'Answer' : `+${lastFeedback.pointsEarned} pts`}</span>
                      </span>
                    )}
                    {isTriedWrong && (
                      <span className="inline-flex items-center gap-1 text-sm sm:text-base font-semibold text-[#6E746C] whitespace-nowrap shrink-0">
                        <X className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                        <span>Tried</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Solved Actions (plus button to reopen Animal Fact overlay if dismissed) */}
            {session.isSolved && (
              <div className="animate-speech-pop flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onOpenFactOverlay();
                  }}
                  className="min-h-[64px] inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-[#FFFFFF] border-2 border-[#1B5E3C] text-[#1B5E3C] hover:bg-[#E9F5EE] text-xl font-bold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3C]"
                >
                  <Sparkles className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>Animal Fact</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onNext();
                  }}
                  className="flex-1 min-h-[64px] inline-flex items-center justify-center gap-3 px-8 py-3.5 rounded-2xl bg-[#B45309] hover:bg-[#92400E] active:scale-[0.99] text-white text-2xl font-bold shadow-sm transition-colors transition-transform whitespace-nowrap cursor-pointer focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#1C2B22]"
                >
                  <span>{isLastQuestion ? 'See Safari Results' : 'Next Animal'}</span>
                  <ArrowRight className="w-6 h-6 shrink-0" aria-hidden="true" />
                </button>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
