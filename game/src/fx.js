// Ember Duel feel: particle bursts, floating damage numbers, screen shake
// and small synthesized card sounds. No audio files, everything is generated.

export const particles = [];
export const floaters = [];
let shakeUntil = 0;
let shakePower = 0;

export function burst(x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const velocity = (0.3 + Math.random() * 0.7) * (speed || 260);
    particles.push({
      x, y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - 90,
      life: 0.55 + Math.random() * 0.6,
      born: performance.now(),
      size: 2 + Math.random() * 5,
      color,
    });
  }
}

export function emberRain(width, height) {
  for (let i = 0; i < 90; i++) {
    particles.push({
      x: Math.random() * width,
      y: height + Math.random() * 60,
      vx: (Math.random() - 0.5) * 40,
      vy: -(120 + Math.random() * 220),
      life: 1.4 + Math.random() * 1.4,
      born: performance.now(),
      size: 2 + Math.random() * 4,
      color: ["#ffb03a", "#ff7a26", "#ffd9a8"][i % 3],
    });
  }
}

export function floatText(x, y, text, color, size) {
  floaters.push({ x, y, text, color, size: size || 44, born: performance.now() });
}

export function shake(power, ms) {
  shakePower = power;
  shakeUntil = performance.now() + ms;
}

export function shakeOffset(now) {
  if (now > shakeUntil) return { x: 0, y: 0 };
  const left = (shakeUntil - now) / 300;
  return {
    x: (Math.random() - 0.5) * shakePower * left,
    y: (Math.random() - 0.5) * shakePower * left,
  };
}

export function drawFx(ctx, now) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    const age = (now - p.born) / 1000;
    if (age > p.life) { particles.splice(i, 1); continue; }
    const x = p.x + p.vx * age;
    const y = p.y + p.vy * age + 300 * age * age;
    ctx.globalAlpha = Math.max(0, 1 - age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(x, y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i];
    const age = (now - f.born) / 1000;
    if (age > 1.25) { floaters.splice(i, 1); continue; }
    ctx.globalAlpha = Math.max(0, 1 - age / 1.25);
    ctx.font = "900 " + f.size + "px Georgia, serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 7;
    ctx.strokeStyle = "rgba(20,6,2,0.9)";
    const y = f.y - age * 74;
    ctx.strokeText(f.text, f.x, y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, y);
  }
  ctx.globalAlpha = 1;
}

// Tiny WebAudio synth: card snap, counter chime, wyrm roar, win flourish.
let audioCtx = null;
export let muted = false;
export function toggleMute() { muted = !muted; return muted; }

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, audioCtx.currentTime + dur);
    amp.gain.setValueAtTime(gain || 0.12, audioCtx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch (err) { /* sound is decoration; never break the duel */ }
}

export function soundCardSnap() { tone(520, 0.09, "square", 0.05, 180); }
export function soundCounter() { tone(880, 0.16, "triangle", 0.14); setTimeout(() => tone(1320, 0.22, "triangle", 0.14), 70); }
export function soundWyrmHit() { tone(140, 0.3, "sawtooth", 0.16, 60); }
export function soundShield() { tone(340, 0.18, "sine", 0.16, 520); }
export function soundHeal() { tone(660, 0.25, "sine", 0.1, 990); }
export function soundWinFlourish() {
  [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.34, "triangle", 0.15), i * 130));
}
export function soundLoss() { tone(392, 0.5, "triangle", 0.14, 196); }
