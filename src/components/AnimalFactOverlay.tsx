import { ArrowRight, Smartphone, Volume2, X } from 'lucide-react';
import type { AnimalProfile } from '../game/animals';
import { getAnimalImageSrc } from '../game/animalAssets';
import { withIndefiniteArticle } from '../game/rules';

interface AnimalFactOverlayProps {
  animal: AnimalProfile;
  pointsEarned: number;
  hapticsEnabled: boolean;
  isLastQuestion: boolean;
  onPlaySound: () => void;
  onClose: () => void;
  onNext: () => void;
}

export function AnimalFactOverlay({
  animal,
  pointsEarned,
  hapticsEnabled,
  isLastQuestion,
  onPlaySound,
  onClose,
  onNext,
}: AnimalFactOverlayProps) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#1C2B22]/65 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="animal-fact-heading"
    >
      <div className="animate-speech-pop w-full max-w-2xl rounded-3xl bg-[#FAF7F0] border-4 border-[#1B5E3C] p-5 sm:p-8 shadow-2xl">
        {/* Top Metadata Row & Close Button */}
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm sm:text-base font-extrabold uppercase tracking-wide text-[#1B5E3C] tabular-nums">
            <span>Animal Fact</span>
            <span aria-hidden="true" className="text-[#B8B0A0]">
              ·
            </span>
            <span className="text-[#B45309]">+{pointsEarned} pts</span>
            {hapticsEnabled && (
              <>
                <span aria-hidden="true" className="text-[#B8B0A0]">
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-[#1B5E3C] normal-case font-bold">
                  <Smartphone className="w-4 h-4" aria-hidden="true" />
                  <span>Haptic Pulse</span>
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onClose();
            }}
            aria-label="Close animal fact overlay"
            className="w-11 h-11 rounded-xl bg-[#FFFFFF] border-2 border-[#D6D0C4] hover:border-[#1B5E3C] text-[#1C2B22] inline-flex items-center justify-center transition-colors shrink-0 cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3C]"
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>

        {/* Animal Portrait & Humorous Greeting */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 mb-5">
          <img
            src={getAnimalImageSrc(animal.id)}
            alt={`Illustrated portrait of ${withIndefiniteArticle(animal.name)}`}
            referrerPolicy="no-referrer"
            className="w-full max-w-[240px] sm:w-48 aspect-[4/3] object-cover rounded-2xl border-2 border-[#D6D0C4] shrink-0"
          />

          <div className="text-center sm:text-left">
            <h2
              id="animal-fact-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-[#1C2B22] leading-tight mb-2 flex flex-wrap items-baseline justify-center sm:justify-start gap-x-3 gap-y-1"
            >
              <span>{animal.name}</span>
              <span lang="zh-Hans" className="text-2xl sm:text-3xl font-bold text-[#1B5E3C]">
                {animal.chineseName}
              </span>
            </h2>
            <p className="text-lg sm:text-xl font-semibold text-[#13442B] leading-snug">
              “{animal.funnySpeechCorrect}”
            </p>
          </div>
        </div>

        {/* Easy-to-Read Quirky Trivia Fact */}
        <div className="rounded-2xl bg-[#FFFFFF] p-5 sm:p-6 mb-6">
          <p className="text-sm font-extrabold uppercase tracking-wide text-[#B45309] mb-1.5">
            Did You Know?
          </p>
          <p className="text-xl sm:text-2xl font-medium text-[#1C2B22] leading-relaxed">
            {animal.funFact}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onPlaySound();
            }}
            className="min-h-[60px] px-6 py-3.5 rounded-2xl bg-[#FFFFFF] border-2 border-[#1B5E3C] text-[#1B5E3C] hover:bg-[#E9F5EE] inline-flex items-center justify-center gap-2.5 text-lg sm:text-xl font-bold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3C]"
          >
            <Volume2 className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>Hear Sound</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onNext();
            }}
            className="flex-1 min-h-[64px] px-8 py-3.5 rounded-2xl bg-[#B45309] hover:bg-[#92400E] active:scale-[0.99] text-white inline-flex items-center justify-center gap-3 text-xl sm:text-2xl font-bold shadow-sm transition-colors transition-transform whitespace-nowrap cursor-pointer focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#1C2B22]"
          >
            <span>{isLastQuestion ? 'See Safari Results' : 'Next Animal'}</span>
            <ArrowRight className="w-6 h-6 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
