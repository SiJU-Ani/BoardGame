type SoundEffect =
  | 'dice_roll'
  | 'buy_property'
  | 'pay_rent'
  | 'go_to_jail'
  | 'pass_go'
  | 'auction_bid'
  | 'trade_complete'
  | 'build_house'
  | 'bankruptcy'
  | 'victory'
  | 'card_draw'
  | 'button_click'
  | 'notification';

const SOUND_URLS: Record<SoundEffect, string> = {
  dice_roll: 'data:audio/wav;base64,UklGRl4FAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YToFAACAgICAgICAgICAgICAgICAgICAgICAgICA',
  buy_property: 'data:audio/wav;base64,UklGRl4FAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YToFAACAgICAgICAgICAgICAgICAgICAgICAgICAgA',
  pay_rent: '',
  go_to_jail: '',
  pass_go: '',
  auction_bid: '',
  trade_complete: '',
  build_house: '',
  bankruptcy: '',
  victory: '',
  card_draw: '',
  button_click: '',
  notification: '',
};

let audioContext: AudioContext | null = null;
let isMuted = false;

function getAudioContext(): AudioContext {
  if (!audioContext) {
    audioContext = new AudioContext();
  }
  return audioContext;
}

function playTone(frequency: number, duration: number, type: OscillatorType = 'sine', volume = 0.3) {
  if (isMuted) return;
  try {
    const ctx = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = type;

    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
  } catch {
    // Audio not supported
  }
}

export function playSound(effect: SoundEffect) {
  switch (effect) {
    case 'dice_roll':
      playTone(800, 0.05, 'square', 0.1);
      setTimeout(() => playTone(600, 0.05, 'square', 0.1), 50);
      setTimeout(() => playTone(400, 0.1, 'square', 0.1), 100);
      break;
    case 'buy_property':
      playTone(523, 0.1, 'sine', 0.2);
      setTimeout(() => playTone(659, 0.1, 'sine', 0.2), 100);
      setTimeout(() => playTone(784, 0.15, 'sine', 0.2), 200);
      break;
    case 'pay_rent':
      playTone(400, 0.15, 'sawtooth', 0.15);
      setTimeout(() => playTone(300, 0.2, 'sawtooth', 0.15), 150);
      break;
    case 'go_to_jail':
      playTone(200, 0.3, 'square', 0.2);
      setTimeout(() => playTone(150, 0.3, 'square', 0.2), 200);
      break;
    case 'pass_go':
      playTone(523, 0.1, 'sine', 0.2);
      setTimeout(() => playTone(659, 0.1, 'sine', 0.2), 100);
      setTimeout(() => playTone(784, 0.1, 'sine', 0.2), 200);
      setTimeout(() => playTone(1047, 0.2, 'sine', 0.25), 300);
      break;
    case 'victory':
      [523, 659, 784, 1047].forEach((freq, i) => {
        setTimeout(() => playTone(freq, 0.2, 'sine', 0.2), i * 150);
      });
      break;
    case 'button_click':
      playTone(600, 0.03, 'sine', 0.1);
      break;
    case 'notification':
      playTone(880, 0.1, 'sine', 0.15);
      setTimeout(() => playTone(1100, 0.15, 'sine', 0.15), 100);
      break;
    default:
      playTone(440, 0.05, 'sine', 0.1);
  }
}

export function setMuted(muted: boolean) {
  isMuted = muted;
}

export function getMuted() {
  return isMuted;
}
