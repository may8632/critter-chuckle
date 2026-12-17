import { ANIMAL_BY_ID } from '../game/animals';
import { getAnimalImageSrc } from '../game/animalAssets';
import {
  computeAccuracyPercent,
  DIFFICULTY_SETTINGS,
  getSafariRank,
  type GameSessionState,
} from '../game/rules';

interface SummaryModalProps {
  session: GameSessionState;
  dailyStreak: number;
  longestDailyStreak: number;
  isFirstDailyCompletionToday: boolean;
  onPlayAgain: () => void;
  onTitle: () => void;
}

export function SummaryModal({
  session,
  dailyStreak,
  longestDailyStreak,
  isFirstDailyCompletionToday,
  onPlayAgain,
  onTitle,
}: SummaryModalProps) {
  const accuracy = computeAccuracyPercent(session.outcomes);
  const hintsUsed = session.outcomes.filter((o) => o.usedHint).length;
  const rank = getSafariRank(accuracy, hintsUsed);
  const isDaily = session.mode === 'daily';

  return (
    <div className="min-h-screen w-full bg-[#FAF7F0] flex items-center justify-center p-4 sm:p-6">
      <main className="w-full max-w-4xl rounded-3xl bg-[#FFFFFF] border-4 border-[#D6D0C4] p-5 sm:p-7 shadow-md">
        <div className="text-center mb-5">
          <p className="text-sm font-extrabold uppercase tracking-wide text-[#B45309] mb-1">
            {isDaily && session.dailyMeta
              ? `Daily Challenge · ${DIFFICULTY_SETTINGS[session.difficulty].label} · ${session.dailyMeta.dateLabel} · ${session.dailyMeta.themeTitle}`
              : `Safari Complete · ${DIFFICULTY_SETTINGS[session.difficulty].label}`}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1C2B22] mb-2">
            {rank.title}
          </h1>
          <p className="text-lg sm:text-xl font-medium text-[#4A5D51] max-w-xl mx-auto leading-snug">
            {isDaily
              ? isFirstDailyCompletionToday
                ? 'Daily streak updated! Come back tomorrow for 5 new curated animals.'
                : 'Practice replay complete — your official daily score for today is saved.'
              : rank.quip}
          </p>
        </div>

        {/* 3 Clean Tabular Stat Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-5 pb-5 border-b border-[#E6DFD1]">
          <div className="rounded-2xl bg-[#FAF7F0] p-4 text-center">
            <p className="text-sm font-bold uppercase tracking-wide text-[#4A5D51] mb-0.5">
              {isDaily ? 'Daily Score' : 'Total Score'}
            </p>
            <p className="text-3xl sm:text-4xl font-extrabold text-[#1B5E3C] tabular-nums">
              {session.score}
            </p>
          </div>

          <div className="rounded-2xl bg-[#FAF7F0] p-4 text-center">
            <p className="text-sm font-bold uppercase tracking-wide text-[#4A5D51] mb-0.5">
              First-Try Rate
            </p>
            <p className="text-3xl sm:text-4xl font-extrabold text-[#1C2B22] tabular-nums">
              {accuracy}%
            </p>
          </div>

          {isDaily ? (
            <div className="rounded-2xl bg-[#FAF7F0] p-4 text-center">
              <p className="text-sm font-bold uppercase tracking-wide text-[#4A5D51] mb-0.5">
                Daily Streak
              </p>
              <p className="text-3xl sm:text-4xl font-extrabold text-[#B45309] tabular-nums">
                {dailyStreak} {dailyStreak === 1 ? 'Day' : 'Days'}
              </p>
              <p className="text-xs font-bold text-[#4A5D51] tabular-nums mt-0.5">
                Best Streak · {longestDailyStreak} {longestDailyStreak === 1 ? 'Day' : 'Days'}
              </p>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#FAF7F0] p-4 text-center">
              <p className="text-sm font-bold uppercase tracking-wide text-[#4A5D51] mb-0.5">
                Best Score
              </p>
              <p className="text-3xl sm:text-4xl font-extrabold text-[#B45309] tabular-nums">
                {session.bestScore}
              </p>
            </div>
          )}
        </div>

        {/* Mini Portrait Gallery of Animals Spotted */}
        <div className="mb-6">
          <h2 className="text-lg font-bold text-[#2F4236] mb-2.5">
            {isDaily
              ? `Today's Curated 5 (${session.outcomes.length})`
              : `Critters You Spotted Today (${session.outcomes.length})`}
          </h2>
          <div
            className={`grid grid-cols-2 gap-3 ${
              session.outcomes.length === 5 ||
              session.outcomes.length === 10 ||
              session.outcomes.length === 15
                ? 'sm:grid-cols-5'
                : 'sm:grid-cols-4'
            }`}
          >
            {session.outcomes.map((outcome) => {
              const animal = ANIMAL_BY_ID[outcome.animalId];
              return (
                <div
                  key={outcome.animalId}
                  className="rounded-2xl bg-[#FAF7F0] p-2 flex flex-col items-center text-center"
                >
                  <img
                    src={getAnimalImageSrc(animal.id)}
                    alt={animal.name}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[16/10] object-cover rounded-xl mb-1.5"
                  />
                  <span className="text-base font-bold text-[#1C2B22] leading-tight">
                    {animal.name}
                  </span>
                  <span lang="zh-Hans" className="text-sm font-bold text-[#1B5E3C] leading-tight mt-0.5">
                    {animal.chineseName}
                  </span>
                  <span className="text-sm font-semibold text-[#4A5D51] tabular-nums mt-0.5">
                    {outcome.timedOut ? "Time's Up" : `+${outcome.pointsEarned} pts`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onPlayAgain();
            }}
            className="w-full sm:w-auto min-h-[60px] px-10 py-3.5 rounded-2xl bg-[#1B5E3C] hover:bg-[#14482E] text-white text-2xl font-bold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]"
          >
            {isDaily ? 'Replay Today’s 5' : 'Play Again'}
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onTitle();
            }}
            className="w-full sm:w-auto min-h-[64px] px-8 py-4 rounded-2xl bg-[#FFFFFF] border-2 border-[#CFC8B8] hover:border-[#1B5E3C] text-[#1C2B22] text-xl font-bold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3C]"
          >
            Title Screen
          </button>
        </div>
      </main>
    </div>
  );
}
