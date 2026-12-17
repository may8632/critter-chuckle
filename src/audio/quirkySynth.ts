import type { AnimalId } from '../game/animals';

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playTone(
  ctx: AudioContext,
  freqStart: number,
  freqEnd: number,
  duration: number,
  delay = 0,
  type: OscillatorType = 'sine',
  gainPeak = 0.16
) {
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
  }

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/**
 * Warm wooden marimba-like tap sound for button presses.
 */
export function playTapPop(muted: boolean) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 420, 540, 0.09, 0, 'triangle', 0.12);
}

/**
 * Gentle, comedic rubber-ducky wobble when an option isn't right (never harsh).
 */
export function playWrongWobble(muted: boolean) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 310, 220, 0.16, 0, 'triangle', 0.14);
  playTone(ctx, 240, 195, 0.18, 0.12, 'triangle', 0.11);
}

/**
 * Joyful celebratory chime + quirky upward slide sparkle on correct identification!
 */
export function playSuccessFanfare(muted: boolean) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  // Bright major arpeggio chime
  playTone(ctx, 523.25, 523.25, 0.16, 0.0, 'triangle', 0.16); // C5
  playTone(ctx, 659.25, 659.25, 0.16, 0.08, 'triangle', 0.16); // E5
  playTone(ctx, 783.99, 783.99, 0.22, 0.16, 'triangle', 0.18); // G5
  playTone(ctx, 1046.5, 1046.5, 0.34, 0.24, 'sine', 0.18); // C6
  // Playful little cartoon slide-up sparkle
  playTone(ctx, 620, 1320, 0.18, 0.28, 'sine', 0.09);
}

/**
 * Grand cheerful victory jingle when finishing a Safari round.
 */
export function playVictoryJingle(muted: boolean) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 659.25, 783.99, 1046.5];
  const delays = [0, 0.11, 0.22, 0.33, 0.44, 0.56];
  const durs = [0.14, 0.14, 0.14, 0.12, 0.14, 0.48];
  notes.forEach((n, idx) => {
    playTone(ctx, n, n, durs[idx], delays[idx], idx === notes.length - 1 ? 'triangle' : 'sine', 0.17);
  });
}

/**
 * Bespoke quirky synthesized animal sound effects — zero external files!
 */
export function playAnimalSound(animalId: AnimalId, muted: boolean) {
  if (muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  switch (animalId) {
    case 'flamingo': {
      // Comical nasal kazoo-honk
      playTone(ctx, 340, 460, 0.14, 0, 'sawtooth', 0.09);
      playTone(ctx, 430, 310, 0.22, 0.16, 'sawtooth', 0.09);
      break;
    }
    case 'capybara': {
      // Serene bubbly pond bloop + gentle purr
      playTone(ctx, 180, 290, 0.14, 0, 'sine', 0.15);
      playTone(ctx, 240, 410, 0.14, 0.15, 'sine', 0.14);
      playTone(ctx, 115, 110, 0.28, 0.32, 'triangle', 0.1);
      break;
    }
    case 'owl': {
      // Classic cozy "hoo... hoo-hooo!"
      playTone(ctx, 460, 440, 0.22, 0, 'sine', 0.18);
      playTone(ctx, 460, 450, 0.12, 0.32, 'sine', 0.16);
      playTone(ctx, 410, 360, 0.38, 0.47, 'sine', 0.18);
      break;
    }
    case 'penguin': {
      // Cheerful double waddle-honk
      playTone(ctx, 390, 520, 0.12, 0, 'square', 0.06);
      playTone(ctx, 440, 590, 0.16, 0.16, 'square', 0.06);
      break;
    }
    case 'elephant': {
      // Joyful brassy trunk trumpet
      playTone(ctx, 210, 490, 0.28, 0, 'sawtooth', 0.1);
      playTone(ctx, 480, 390, 0.36, 0.24, 'sawtooth', 0.09);
      break;
    }
    case 'chameleon': {
      // Springy ziiip-pop tongue flick
      playTone(ctx, 300, 1280, 0.15, 0, 'sine', 0.14);
      playTone(ctx, 900, 340, 0.1, 0.17, 'triangle', 0.14);
      break;
    }
    case 'alpaca': {
      // Soft melodic inquisitive hum
      playTone(ctx, 250, 315, 0.28, 0, 'triangle', 0.15);
      playTone(ctx, 315, 295, 0.22, 0.26, 'sine', 0.13);
      break;
    }
    case 'otter': {
      // Playful chirpy water splash squeaks
      playTone(ctx, 740, 1120, 0.11, 0, 'sine', 0.14);
      playTone(ctx, 880, 1240, 0.11, 0.14, 'sine', 0.14);
      playTone(ctx, 680, 980, 0.14, 0.28, 'triangle', 0.12);
      break;
    }
    case 'sloth': {
      // Cozy slow-motion ascending-then-descending yawn glide
      playTone(ctx, 220, 290, 0.42, 0, 'sine', 0.13);
      playTone(ctx, 290, 165, 0.55, 0.36, 'sine', 0.12);
      break;
    }
    case 'platypus': {
      // Quirky creek quack-chirp
      playTone(ctx, 320, 440, 0.11, 0, 'sawtooth', 0.08);
      playTone(ctx, 460, 280, 0.14, 0.13, 'triangle', 0.12);
      playTone(ctx, 560, 720, 0.1, 0.29, 'sine', 0.11);
      break;
    }
    case 'peacock': {
      // Dramatic regal fanfare squawk
      playTone(ctx, 520, 680, 0.16, 0, 'triangle', 0.14);
      playTone(ctx, 680, 540, 0.24, 0.18, 'sawtooth', 0.08);
      playTone(ctx, 780, 920, 0.18, 0.42, 'sine', 0.14);
      break;
    }
    case 'hedgehog': {
      // Rapid adorable nose-sniffle squeaks
      playTone(ctx, 860, 1040, 0.08, 0, 'sine', 0.13);
      playTone(ctx, 920, 1120, 0.08, 0.11, 'sine', 0.13);
      playTone(ctx, 780, 960, 0.1, 0.22, 'triangle', 0.12);
      break;
    }
    case 'red_panda': {
      // Bouncy little fluffy huff-squeaks
      playTone(ctx, 640, 980, 0.1, 0, 'triangle', 0.13);
      playTone(ctx, 760, 1140, 0.12, 0.13, 'sine', 0.14);
      playTone(ctx, 540, 420, 0.1, 0.28, 'triangle', 0.1);
      break;
    }
    case 'koala': {
      // Cozy low eucalyptus grumble-snore
      playTone(ctx, 145, 115, 0.26, 0, 'sawtooth', 0.06);
      playTone(ctx, 130, 165, 0.28, 0.28, 'triangle', 0.12);
      break;
    }
    case 'meerkat': {
      // Perky sentry lookout chirps
      playTone(ctx, 960, 1340, 0.08, 0, 'sine', 0.14);
      playTone(ctx, 1080, 1480, 0.08, 0.12, 'sine', 0.14);
      playTone(ctx, 980, 1280, 0.09, 0.24, 'triangle', 0.12);
      break;
    }
  }
}
