import { TITLE_BACKDROP_SRC } from '../game/animalAssets';
import type { DailyChallengeDeck } from '../game/daily';
import {
  DIFFICULTY_SETTINGS,
  type DifficultyLevel,
  type GameMode,
  type SafariLength,
} from '../game/rules';
import { Volume2, VolumeX, Smartphone, Calendar, Flame } from 'lucide-react';

interface TitleScreenProps {
  selectedMode: GameMode;
  safariLength: SafariLength;
  difficulty: DifficultyLevel;
  onSelectPreset: (mode: GameMode, length: SafariLength) => void;
  onSelectDifficulty: (difficulty: DifficultyLevel) => void;
  onStart: () => void;
  dailyDeck: DailyChallengeDeck;
  dailyStreak: number;
  longestDailyStreak: number;
  completedDailyToday: boolean;
  todayDailyScore: number | null;
  muted: boolean;
  onToggleMute: () => void;
  hapticsEnabled: boolean;
  onToggleHaptics: () => void;
  bestScore: number;
}

export function TitleScreen({
  selectedMode,
  safariLength,
  difficulty,
  onSelectPreset,
  onSelectDifficulty,
  onStart,
  dailyDeck,
  dailyStreak,
  longestDailyStreak,
  completedDailyToday,
  todayDailyScore,
  muted,
  onToggleMute,
  hapticsEnabled,
  onToggleHaptics,
  bestScore,
}: TitleScreenProps) {
  const isDaily = selectedMode === 'daily';
  const activeDifficulty = DIFFICULTY_SETTINGS[difficulty];
  const startLabel = isDaily
    ? completedDailyToday
      ? 'Replay Daily 5'
      : 'Start Daily Challenge'
    : 'Start Safari';

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#FAF7F0] flex flex-col justify-between">
      {/* Illustrated Key-Art Backdrop */}
      <div className="absolute inset-0 pointer-events-none select-none">
        <img
          src={TITLE_BACKDROP_SRC}
          alt="Sunny wildflower meadow with a giraffe, owl, and bunny peeking playfully"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-right"
        />
        {/* Calm left-side negative-space gradient scrim for crisp WCAG AA/AAA text contrast */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(95deg, rgba(250,247,240,0.96) 0%, rgba(250,247,240,0.90) 44%, rgba(250,247,240,0.45) 70%, rgba(250,247,240,0.12) 100%)',
          }}
        />
      </div>

      {/* Top-right compact audio & haptics utility controls */}
      <div className="relative z-10 flex items-center justify-end gap-3 px-6 pt-5 sm:px-10">
        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleHaptics();
          }}
          aria-pressed={hapticsEnabled}
          aria-label={hapticsEnabled ? 'Turn haptic vibration off' : 'Turn haptic vibration on'}
          className="inline-flex items-center gap-2 min-h-[46px] px-4 py-2 rounded-xl bg-[#FFFFFF]/90 border-2 border-[#D6D0C4] text-[#1C2B22] text-base font-semibold hover:border-[#1B5E3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3C]"
        >
          <Smartphone className="w-5 h-5 text-[#1B5E3C]" aria-hidden="true" />
          <span>{hapticsEnabled ? 'Haptics On' : 'Haptics Off'}</span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleMute();
          }}
          aria-pressed={!muted}
          aria-label={muted ? 'Unmute quirky sound effects' : 'Mute quirky sound effects'}
          className="inline-flex items-center gap-2 min-h-[46px] px-4 py-2 rounded-xl bg-[#FFFFFF]/90 border-2 border-[#D6D0C4] text-[#1C2B22] text-base font-semibold hover:border-[#1B5E3C] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3C]"
        >
          {muted ? (
            <VolumeX className="w-5 h-5 text-[#9A3412]" aria-hidden="true" />
          ) : (
            <Volume2 className="w-5 h-5 text-[#1B5E3C]" aria-hidden="true" />
          )}
          <span>{muted ? 'Sound Off' : 'Sound On'}</span>
        </button>
      </div>

      {/* Main Title Lockup anchored in left negative space */}
      <main className="relative z-10 flex-1 flex items-center px-6 py-6 sm:px-12 lg:px-16">
        <div className="w-full max-w-2xl">
          {/* Bespoke inline SVG Title Emblem */}
          <div className="mb-3">
            <svg
              viewBox="0 0 460 128"
              className="w-full max-w-[420px] h-auto overflow-visible"
              role="img"
              aria-label="Critter Chuckle"
            >
              {/* Decorative Meadow Leaf & Paw Crest */}
              <g transform="translate(4, 14)">
                <circle cx="38" cy="40" r="34" fill="#E8EFE7" stroke="#1B5E3C" strokeWidth="3" />
                <ellipse cx="38" cy="47" rx="14" ry="11" fill="#1B5E3C" />
                <circle cx="22" cy="31" r="5.5" fill="#D97706" />
                <circle cx="33" cy="23" r="5.5" fill="#D97706" />
                <circle cx="45" cy="23" r="5.5" fill="#D97706" />
                <circle cx="55" cy="31" r="5.5" fill="#D97706" />
              </g>

              {/* Storybook Wordmark */}
              <text
                x="92"
                y="54"
                fill="#1C2B22"
                fontFamily="Fraunces, Georgia, serif"
                fontWeight="700"
                fontSize="52"
                letterSpacing="-0.5"
              >
                Critter
              </text>
              <text
                x="92"
                y="108"
                fill="#B45309"
                fontFamily="Fraunces, Georgia, serif"
                fontWeight="700"
                fontSize="54"
                letterSpacing="-0.5"
              >
                Chuckle
              </text>
            </svg>
          </div>

          <p className="text-xl sm:text-2xl font-medium text-[#2F4236] leading-relaxed mb-5 max-w-lg">
            Spot the charming wildlife, hear their quirky sounds, and enjoy a good laugh at your own pace.
          </p>

          {/* Game Mode & Walk Length Selector */}
          <div className="mb-4">
            <p className="text-base font-bold text-[#3D5245] mb-2">
              Choose how you would like to play:
            </p>
            <div
              className="inline-flex flex-wrap p-1.5 rounded-2xl bg-[#EAE4D6] border-2 border-[#D6D0C4] gap-1.5"
              role="group"
              aria-label="Game mode selection"
            >
              <button
                type="button"
                onClick={() => onSelectPreset('daily', 5)}
                aria-pressed={isDaily}
                className={`inline-flex items-center gap-2 min-h-[46px] px-4 sm:px-5 py-2 rounded-xl text-lg font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3C] ${
                  isDaily
                    ? 'bg-[#FFFFFF] text-[#1C2B22] shadow-sm'
                    : 'text-[#4A5D51] hover:text-[#1C2B22]'
                }`}
              >
                <Calendar className="w-5 h-5 text-[#B45309] shrink-0" aria-hidden="true" />
                <span>Daily Challenge · 5</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectPreset('standard', 4)}
                aria-pressed={!isDaily && safariLength === 4}
                className={`min-h-[46px] px-4 sm:px-5 py-2 rounded-xl text-lg font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3C] ${
                  !isDaily && safariLength === 4
                    ? 'bg-[#FFFFFF] text-[#1C2B22] shadow-sm'
                    : 'text-[#4A5D51] hover:text-[#1C2B22]'
                }`}
              >
                Quick Walk · 4
              </button>

              <button
                type="button"
                onClick={() => onSelectPreset('standard', 15)}
                aria-pressed={!isDaily && safariLength === 15}
                className={`min-h-[46px] px-4 sm:px-5 py-2 rounded-xl text-lg font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3C] ${
                  !isDaily && safariLength === 15
                    ? 'bg-[#FFFFFF] text-[#1C2B22] shadow-sm'
                    : 'text-[#4A5D51] hover:text-[#1C2B22]'
                }`}
              >
                Full Safari · 15
              </button>
            </div>
          </div>

          {/* Difficulty Selector (Easy / Medium / Hard) */}
          <div className="mb-4">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 mb-2">
              <p className="text-base font-bold text-[#3D5245]">Difficulty:</p>
              <span className="text-sm sm:text-base font-semibold text-[#1B5E3C] tabular-nums">
                {activeDifficulty.summaryText}
              </span>
            </div>
            <div
              className="inline-flex flex-wrap p-1.5 rounded-2xl bg-[#EAE4D6] border-2 border-[#D6D0C4] gap-1.5"
              role="group"
              aria-label="Difficulty selection"
            >
              {(['easy', 'medium', 'hard'] as const).map((level) => {
                const cfg = DIFFICULTY_SETTINGS[level];
                const isSelected = difficulty === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => onSelectDifficulty(level)}
                    aria-pressed={isSelected}
                    className={`min-h-[46px] px-4 sm:px-5 py-2 rounded-xl text-lg font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3C] ${
                      isSelected
                        ? 'bg-[#FFFFFF] text-[#1C2B22] shadow-sm'
                        : 'text-[#4A5D51] hover:text-[#1C2B22]'
                    }`}
                  >
                    {cfg.label} · {cfg.optionCount} Choices
                  </button>
                );
              })}
            </div>
          </div>

          {/* Unboxed Daily Challenge Info & Streak Counter */}
          <div
            className="mb-6 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-base sm:text-lg font-semibold text-[#2F4236] tabular-nums"
            aria-label="Daily challenge status"
          >
            <span className="inline-flex items-center gap-1.5 font-bold text-[#B45309]">
              <Flame className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>
                Daily Streak: {dailyStreak} {dailyStreak === 1 ? 'Day' : 'Days'}
              </span>
            </span>
            <span aria-hidden="true" className="text-[#B8B0A0]">
              ·
            </span>
            {isDaily ? (
              <>
                <span>
                  {dailyDeck.dateLabel}: {dailyDeck.themeTitle}
                </span>
                {completedDailyToday && todayDailyScore !== null && (
                  <>
                    <span aria-hidden="true" className="text-[#B8B0A0]">
                      ·
                    </span>
                    <span className="text-[#1B5E3C] font-bold">
                      Done Today ({todayDailyScore} pts)
                    </span>
                  </>
                )}
              </>
            ) : (
              <span>
                Longest Streak: {longestDailyStreak}{' '}
                {longestDailyStreak === 1 ? 'Day' : 'Days'}
              </span>
            )}
          </div>

          {/* Primary Start CTA */}
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              data-start="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onStart();
              }}
              className="min-h-[68px] px-10 py-4 rounded-2xl bg-[#1B5E3C] hover:bg-[#14482E] active:scale-[0.98] text-white text-2xl font-bold shadow-md transition-transform transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-4 focus-visible:outline-offset-3 focus-visible:outline-[#B45309]"
            >
              {startLabel}
            </button>

            {bestScore > 0 && (
              <div className="text-lg font-bold text-[#2F4236] tabular-nums">
                Best Score · {bestScore}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Single flat control-hint line in bottom safe margin */}
      <footer className="relative z-10 px-6 pb-5 sm:px-12 lg:px-16">
        <p className="text-base font-semibold text-[#3D5245] tracking-normal">
          Tap an Animal Name · Keys 1–{activeDifficulty.optionCount} · H for Hint · S for Sound · M Mute
        </p>
      </footer>
    </div>
  );
}
