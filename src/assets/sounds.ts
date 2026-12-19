// QBasic-style synthesized beep melodies using Web Audio API

let audioCtx: AudioContext | null = null;
let soundEnabled = true;

export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled;
}

function getAudioContext(): AudioContext | null {
  if (!soundEnabled || typeof window === 'undefined') return null;
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

type Step = [number, number, number?]; // [freq, durationMs, gapMs]

function playSequence(steps: Step[]) {
  const ctx = getAudioContext();
  if (!ctx) return;
  let offset = ctx.currentTime + 0.01;
  for (const [freq, durMs, gapMs = 15] of steps) {
    if (freq > 0) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, offset);
      gain.gain.setValueAtTime(0.04, offset);
      gain.gain.exponentialRampToValueAtTime(0.001, offset + durMs / 1000);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(offset);
      osc.stop(offset + durMs / 1000);
    }
    offset += (durMs + gapMs) / 1000;
  }
}

export function playStartup() {
  playSequence([
    [262, 80],
    [330, 80],
    [392, 80],
    [523, 120, 60],
    [523, 60],
    [587, 60],
    [659, 180, 80],
    [784, 80],
    [880, 300],
  ]);
}

export function playSave() {
  playSequence([
    [660, 60],
    [880, 100],
  ]);
}

export function playLevelUp() {
  playSequence([
    [523, 80],
    [523, 80],
    [523, 80, 40],
    [523, 80],
    [415, 80],
    [466, 80],
    [523, 200, 60],
    [466, 80],
    [523, 350],
  ]);
}

export function playAchievement() {
  playSequence([
    [659, 60],
    [784, 60],
    [1047, 120, 40],
    [1047, 60],
    [1175, 200],
  ]);
}

export function playSeal() {
  playSequence([
    [440, 150],
    [415, 150],
    [370, 150],
    [330, 300, 100],
    [220, 400],
  ]);
}

export function playLetterOpen() {
  playSequence([
    [330, 80],
    [392, 80, 40],
    [523, 80],
    [659, 80],
    [784, 80, 60],
    [1047, 200, 80],
    [784, 80],
    [1047, 80],
    [1175, 300],
  ]);
}

export function playBurn() {
  playSequence([
    [880, 80],
    [740, 80],
    [622, 80],
    [523, 80],
    [440, 80],
    [370, 80],
    [311, 80],
    [262, 80, 30],
    [196, 400],
  ]);
}

export function playSad() {
  playSequence([
    [330, 200],
    [311, 200],
    [294, 200, 80],
    [277, 200],
    [262, 400],
  ]);
}

export function playGorilla() {
  playSequence([
    [523, 100],
    [523, 100],
    [784, 100],
    [784, 100],
    [880, 200, 60],
    [784, 300, 60],
    [698, 100],
    [698, 100],
    [659, 100],
    [659, 100],
    [587, 200, 60],
    [523, 300],
  ]);
}

export function playError() {
  playSequence([
    [440, 80],
    [330, 80],
    [220, 200],
  ]);
}

export function playNotify() {
  playSequence([
    [880, 60, 30],
    [1047, 100],
  ]);
}

export function playAttach() {
  playSequence([
    [784, 60],
    [880, 60],
    [988, 80],
  ]);
}

export function playStreak(days: number) {
  if (days >= 30) {
    playSequence([
      [523, 60],
      [659, 60],
      [784, 60],
      [1047, 60],
      [1047, 60],
      [880, 60],
      [1047, 200, 60],
      [1175, 400],
    ]);
  } else if (days >= 7) {
    playSequence([
      [523, 80],
      [659, 80],
      [784, 200, 40],
      [880, 300],
    ]);
  } else {
    playSequence([
      [659, 80],
      [784, 80],
      [880, 150],
    ]);
  }
}

export function playPasswordOk() {
  playSequence([
    [440, 60],
    [660, 60],
    [880, 100],
  ]);
}

export function playPasswordFail() {
  playSequence([
    [440, 80],
    [415, 80],
    [370, 150],
  ]);
}

export function playKeyClick() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1150 + Math.random() * 180, now);
  gain.gain.setValueAtTime(0.015, now);
  gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.018);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.02);
}

export function playFloppyWrite() {
  playSequence([
    [160, 25, 10],
    [220, 25, 10],
    [180, 30, 10],
    [660, 45, 10],
    [880, 75],
  ]);
}

export function playPetChirp(petType: string) {
  if (petType === 'cat') {
    playSequence([
      [784, 55, 10],
      [988, 95],
    ]);
  } else if (petType === 'dog') {
    playSequence([
      [392, 55, 25],
      [523, 75],
    ]);
  } else if (petType === 'simorgh') {
    playSequence([
      [659, 45, 10],
      [880, 55, 10],
      [1175, 90],
    ]);
  } else if (petType === 'bot') {
    playSequence([
      [880, 35, 15],
      [440, 35, 15],
      [1047, 70],
    ]);
  } else {
    playSequence([
      [523, 45, 15],
      [659, 45, 15],
      [784, 70],
    ]);
  }
}
