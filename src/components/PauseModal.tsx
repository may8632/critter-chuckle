interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onTitle: () => void;
}

export function PauseModal({ onResume, onRestart, onTitle }: PauseModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C2B22]/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
    >
      <div className="w-full max-w-md rounded-3xl bg-[#FAF7F0] border-4 border-[#D6D0C4] p-7 sm:p-8 shadow-xl text-center">
        <h2
          id="pause-modal-title"
          className="font-display text-3xl sm:text-4xl font-bold text-[#1C2B22] mb-2"
        >
          Tea Break?
        </h2>
        <p className="text-lg font-medium text-[#4A5D51] mb-7">
          The animals will wait right here whenever you are ready to continue.
        </p>

        <div className="flex flex-col gap-3.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full min-h-[60px] px-6 py-3.5 rounded-2xl bg-[#1B5E3C] hover:bg-[#14482E] text-white text-xl font-bold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#B45309]"
          >
            Resume Safari
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="w-full min-h-[56px] px-6 py-3 rounded-2xl bg-[#FFFFFF] border-2 border-[#CFC8B8] hover:border-[#1B5E3C] text-[#1C2B22] text-xl font-bold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3C]"
          >
            Start Fresh Round
          </button>

          <button
            type="button"
            onClick={onTitle}
            className="w-full min-h-[56px] px-6 py-3 rounded-2xl bg-transparent hover:bg-[#EFEAE0] text-[#4A5D51] text-lg font-bold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#1B5E3C]"
          >
            Back to Title Screen
          </button>
        </div>
      </div>
    </div>
  );
}
