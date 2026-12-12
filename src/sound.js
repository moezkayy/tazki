// Real studio-quality, instrument-free Islamic audio engine for Tazki:
// - /audio/ambient-ramadan.mp3 : serene wordless acapella vocal humming loop (zero instruments)
// - /audio/logo-intro.mp3      : cinematic Ramadan 3D logo reveal sound
// - /audio/sfx-amin.mp3        : warm tactile seal & golden shimmer on Amin
// - /audio/sfx-send.mp3        : airy night-breeze whoosh on sending a dua
// - /audio/sfx-tap.mp3         : soft organic pebble tap

const KEY = 'tazki.sound.v2';
const AMB_KEY = 'tazki.ambience.v2';

let enabled = (() => { try { const v = localStorage.getItem(KEY); return v === null ? true : v === '1'; } catch { return true; } })();
let ambienceOn = (() => { try { return localStorage.getItem(AMB_KEY) === '1'; } catch { return false; } })();

let ambAudio = null;
let ambFadeRaf = 0;
let logoAudio = null;
let unlocked = false;

const TARGET_AMB_VOL = 0.24;

function fadeVolume(audio, to, ms = 900, onDone) {
  if (!audio) return;
  cancelAnimationFrame(ambFadeRaf);
  const from = audio.volume;
  const t0 = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - t0) / ms);
    audio.volume = Math.max(0, Math.min(1, from + (to - from) * p));
    if (p < 1) ambFadeRaf = requestAnimationFrame(step);
    else onDone?.();
  };
  ambFadeRaf = requestAnimationFrame(step);
}

function playClip(src, volume = 0.55) {
  if (!enabled || typeof Audio === 'undefined') return null;
  try {
    const a = new Audio(src);
    a.volume = volume;
    a.play().catch(() => {});
    return a;
  } catch {
    return null;
  }
}

function startAmbience() {
  if (!enabled || !ambienceOn || typeof Audio === 'undefined') return;
  if (!ambAudio) {
    ambAudio = new Audio('/audio/ambient-ramadan.mp3');
    ambAudio.loop = true;
    ambAudio.preload = 'auto';
    ambAudio.volume = 0.001;
  }
  if (ambAudio.paused) {
    ambAudio.volume = 0.001;
    ambAudio.play()
      .then(() => {
        unlocked = true;
        fadeVolume(ambAudio, TARGET_AMB_VOL, 1600);
      })
      .catch(() => {});
  } else {
    fadeVolume(ambAudio, TARGET_AMB_VOL, 900);
  }
}

function stopAmbience(immediate = false) {
  if (!ambAudio) return;
  cancelAnimationFrame(ambFadeRaf);
  if (immediate) {
    try { ambAudio.pause(); ambAudio.volume = 0; ambAudio.currentTime = 0; } catch {}
    return;
  }
  fadeVolume(ambAudio, 0, 350, () => {
    try { ambAudio?.pause(); } catch {}
  });
}

export const sound = {
  isEnabled: () => enabled,
  isAmbienceOn: () => ambienceOn,

  setEnabled(v) {
    enabled = !!v;
    try { localStorage.setItem(KEY, enabled ? '1' : '0'); } catch {}
    if (!enabled) {
      stopAmbience();
      try { logoAudio?.pause(); } catch {}
    } else {
      playClip('/audio/sfx-tap.mp3', 0.45);
      if (ambienceOn) startAmbience();
    }
  },

  setAmbience(v) {
    ambienceOn = !!v;
    try { localStorage.setItem(AMB_KEY, ambienceOn ? '1' : '0'); } catch {}
    if (ambienceOn && enabled) startAmbience();
    else stopAmbience(true);
  },

  unlock() {
    if (!enabled) return;
    if (ambienceOn && (!ambAudio || ambAudio.paused)) startAmbience();
    unlocked = true;
  },

  logo() {
    if (!enabled || typeof Audio === 'undefined') return;
    try {
      if (logoAudio) { logoAudio.pause(); logoAudio.currentTime = 0; }
      logoAudio = new Audio('/audio/logo-intro.mp3');
      logoAudio.volume = 0.62;
      logoAudio.play().catch(() => {});
    } catch {}
  },

  tap() { playClip('/audio/sfx-tap.mp3', 0.38); },
  send() { playClip('/audio/sfx-send.mp3', 0.52); },
  amin() { playClip('/audio/sfx-amin.mp3', 0.62); },

  // Gentle ducking of ambient sound during hold so Amin bloom feels intimate and clear
  holdStart() {
    if (ambAudio && !ambAudio.paused) fadeVolume(ambAudio, TARGET_AMB_VOL * 0.55, 350);
  },
  holdUpdate() {},
  holdStop() {
    if (ambAudio && !ambAudio.paused && enabled && ambienceOn) fadeVolume(ambAudio, TARGET_AMB_VOL, 600);
  },
  isUnlocked: () => unlocked,
};
