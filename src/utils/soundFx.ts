let audioCtx: AudioContext | null = null;
let soundEnabled = true;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

export function setSoundFxEnabled(enabled: boolean) {
  soundEnabled = enabled;
}

export function isSoundFxEnabled(): boolean {
  return soundEnabled;
}

function playNote(
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = 'triangle',
  gainPeak = 0.16,
) {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playTapSound() {
  playNote(523.25, 0, 0.08, 'sine', 0.09);
}

export function playCorrectSound() {
  playNote(523.25, 0, 0.14, 'triangle', 0.18);
  playNote(659.25, 0.09, 0.16, 'triangle', 0.18);
  playNote(783.99, 0.18, 0.24, 'triangle', 0.2);
  playNote(1046.5, 0.28, 0.28, 'sine', 0.14);
}

export function playCoinSound() {
  playNote(987.77, 0, 0.08, 'sine', 0.16);
  playNote(1318.51, 0.07, 0.22, 'sine', 0.18);
}

export function playRetrySound() {
  // Playful descending cartoon "boop-bonk" loss sound
  playNote(349.23, 0, 0.14, 'sawtooth', 0.07);
  playNote(293.66, 0.12, 0.16, 'sawtooth', 0.07);
  playNote(220.0, 0.24, 0.24, 'triangle', 0.11);
}

export function playCelebrationSound() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, idx) => {
    playNote(n, idx * 0.09, 0.28, 'triangle', 0.2);
  });
  playNote(1318.5, 0.38, 0.42, 'sine', 0.15);
}

const clientTtsAudioCache = new Map<string, string>();
let activeAudioEl: HTMLAudioElement | null = null;

export function stopSpeaking() {
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

function speakWithBrowserFallback(text: string, lang: string, rateOverride?: number) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang;
  utter.rate = rateOverride ?? (lang.startsWith('es') ? 0.98 : 0.86);
  utter.pitch = 1.08;
  const voices = window.speechSynthesis.getVoices();
  const langPrefix = lang.split('-')[0].toLowerCase();
  const match = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
  if (match) utter.voice = match;
  window.speechSynthesis.speak(utter);
}

export async function speakPhrase(
  text: string,
  lang: 'en-US' | 'fr-FR' | 'de-DE' | 'zh-CN' | 'es-ES' = 'en-US',
  options?: { slow?: boolean },
): Promise<void> {
  if (!text.trim() || !soundEnabled) return;
  stopSpeaking();

  const slow = Boolean(options?.slow);
  const cacheKey = `${lang}:${slow ? 'slow' : 'norm'}:${text}`;
  const cachedSrc = clientTtsAudioCache.get(cacheKey);
  if (cachedSrc) {
    const audio = new Audio(cachedSrc);
    audio.playbackRate = slow ? 0.78 : 1.0;
    activeAudioEl = audio;
    await audio.play().catch(() => speakWithBrowserFallback(text, lang, slow ? 0.65 : undefined));
    return;
  }

  try {
    const res = await fetch('/api/gemini/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        language: lang,
        voiceName: lang === 'es-ES' ? 'Zephyr' : 'Kore',
      }),
    });

    if (!res.ok) {
      speakWithBrowserFallback(text, lang, slow ? 0.65 : undefined);
      return;
    }

    const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
    if (data.audioBase64) {
      const src = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
      if (clientTtsAudioCache.size > 80) {
        const firstKey = clientTtsAudioCache.keys().next().value;
        if (firstKey) clientTtsAudioCache.delete(firstKey);
      }
      clientTtsAudioCache.set(cacheKey, src);
      const audio = new Audio(src);
      audio.playbackRate = slow ? 0.78 : 1.0;
      activeAudioEl = audio;
      await audio.play().catch(() => speakWithBrowserFallback(text, lang, slow ? 0.65 : undefined));
      return;
    }
  } catch {
    speakWithBrowserFallback(text, lang, slow ? 0.65 : undefined);
    return;
  }

  speakWithBrowserFallback(text, lang, slow ? 0.65 : undefined);
}

const CHEER_PHRASES_ES = [
  '¡Genial! ¡Lo hiciste increíble!',
  '¡Bravo! ¡Eres súper listo!',
  '¡Fantástico! ¡Así se hace!',
  '¡Súper bien! ¡Ganaste estrellas!',
  '¡Campeón! ¡Sigue así!',
];

const RETRY_PHRASES_ES = [
  'No pasa nada, ¡inténtalo otra vez!',
  'No pasa nada, ¡tú puedes lograrlo!',
  '¡Casi casi! No pasa nada, prueba otra vez.',
  'No pasa nada, escuchamos de nuevo y acertamos.',
];

export function speakCheerPraise(childName?: string) {
  if (!soundEnabled) return;
  const pick = CHEER_PHRASES_ES[Math.floor(Math.random() * CHEER_PHRASES_ES.length)];
  const phrase = childName ? `${pick} ¡Muy bien, ${childName}!` : pick;
  window.setTimeout(() => {
    void speakPhrase(phrase, 'es-ES');
  }, 240);
}

export function speakGentleEncouragement() {
  if (!soundEnabled) return;
  const pick = RETRY_PHRASES_ES[Math.floor(Math.random() * RETRY_PHRASES_ES.length)];
  window.setTimeout(() => {
    void speakPhrase(pick, 'es-ES');
  }, 320);
}
