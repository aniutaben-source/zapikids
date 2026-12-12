import React, { useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ChevronLeft, ChevronRight, Mic, RotateCcw, Square, Star, Turtle, Volume2 } from 'lucide-react';
import { ChildProfile, LanguageCategoryId, PronunciationCard } from '../types';
import { LANGUAGE_CATEGORIES, PRONUNCIATION_CARDS } from '../data/curriculum';
import { AnimatedAvatar } from './AnimatedAvatar';
import { FireworksCelebration } from './FireworksCelebration';
import {
  playCelebrationSound,
  playCorrectSound,
  playRetrySound,
  playTapSound,
  speakCheerPraise,
  speakGentleEncouragement,
  speakPhrase,
} from '../utils/soundFx';

interface PronunciationStudioProps {
  child: ChildProfile;
  initialLanguage?: 'english' | 'french' | 'german' | 'chinese';
  onEarnedPracticeReward: (stars: number, coins: number, topicLabel: string) => void;
  onExit: () => void;
}

const LANG_TABS: { id: 'english' | 'french' | 'german' | 'chinese'; label: string; emoji: string }[] = [
  { id: 'english', label: 'Inglés', emoji: '🇬🇧' },
  { id: 'french', label: 'Francés', emoji: '🇫🇷' },
  { id: 'german', label: 'Alemán', emoji: '🇩🇪' },
  { id: 'chinese', label: 'Chino', emoji: '🇨🇳' },
];

interface EvalResult {
  heardText: string;
  score: number;
  stars: number;
  isPass: boolean;
  feedbackEs: string;
}

export const PronunciationStudio: React.FC<PronunciationStudioProps> = ({
  child,
  initialLanguage = 'english',
  onEarnedPracticeReward,
  onExit,
}) => {
  const [language, setLanguage] = useState<'english' | 'french' | 'german' | 'chinese'>(initialLanguage);
  const [category, setCategory] = useState<LanguageCategoryId>('all');
  const [cardIndex, setCardIndex] = useState(0);

  const [isRecording, setIsRecording] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState<EvalResult | null>(null);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [repeatCounts, setRepeatCounts] = useState<Record<string, number>>({});
  const [fireworksTrigger, setFireworksTrigger] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const filteredCards: PronunciationCard[] = useMemo(() => {
    return PRONUNCIATION_CARDS.filter(
      (c) => c.language === language && (category === 'all' || c.category === category),
    );
  }, [language, category]);

  const currentCard = filteredCards[cardIndex] || filteredCards[0];

  const changeCard = (nextIdx: number) => {
    playTapSound();
    const safeIdx = (nextIdx + filteredCards.length) % filteredCards.length;
    setCardIndex(safeIdx);
    setEvalResult(null);
    setEvalError(null);
  };

  const handleLanguageChange = (lang: 'english' | 'french' | 'german' | 'chinese') => {
    playTapSound();
    setLanguage(lang);
    setCardIndex(0);
    setEvalResult(null);
    setEvalError(null);
  };

  const handleCategoryChange = (cat: LanguageCategoryId) => {
    playTapSound();
    setCategory(cat);
    setCardIndex(0);
    setEvalResult(null);
    setEvalError(null);
  };

  const handleToggleMic = async () => {
    if (!currentCard) return;

    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }

    setEvalError(null);
    setEvalResult(null);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setEvalError('No detectamos micrófono en este navegador. Escucha la palabra y practica repitiendo en voz alta.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (blob.size < 300) {
          playRetrySound();
          speakGentleEncouragement();
          setEvalResult({
            heardText: '',
            score: 25,
            stars: 1,
            isPass: false,
            feedbackEs: 'No pasa nada, fue muy cortito. ¡Pulsa el micrófono y dilo fuerte!',
          });
          return;
        }

        setIsEvaluating(true);
        try {
          const reader = new FileReader();
          const base64: string = await new Promise((resolve, reject) => {
            reader.onloadend = () => resolve(String(reader.result || '').split(',')[1] || '');
            reader.onerror = () => reject(new Error('No se pudo leer tu voz.'));
            reader.readAsDataURL(blob);
          });

          const res = await fetch('/api/gemini/evaluate-pronunciation', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: base64,
              mimeType,
              targetPhrase: currentCard.spokenWord,
              targetLang: currentCard.langCode,
              childAge: child.age,
            }),
          });

          const data = (await res.json()) as EvalResult & { error?: string };
          if (!res.ok) {
            throw new Error(data.error || 'No se pudo valorar la pronunciación.');
          }

          setEvalResult(data);
          setRepeatCounts((prev) => ({
            ...prev,
            [currentCard.id]: (prev[currentCard.id] || 0) + 1,
          }));

          if (data.isPass) {
            playCorrectSound();
            if (data.score >= 80) playCelebrationSound();
            setFireworksTrigger((k) => k + 1);
            speakCheerPraise(child.name);
            onEarnedPracticeReward(data.stars, data.stars >= 3 ? 2 : 1, currentCard.translationEs);
          } else {
            playRetrySound();
            speakGentleEncouragement();
          }
        } catch (err) {
          setEvalError(err instanceof Error ? err.message : 'Error al valorar tu voz.');
        } finally {
          setIsEvaluating(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setEvalError('Activa el permiso del micrófono en tu navegador para escuchar cómo pronuncias.');
    }
  };

  const currentRepeats = currentCard ? repeatCounts[currentCard.id] || 0 : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <FireworksCelebration triggerKey={fireworksTrigger} intense={(evalResult?.score ?? 0) >= 85} />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={() => {
            playTapSound();
            onExit();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#EAE2D0] text-slate-700 hover:bg-[#F7F3EA] font-medium cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver
        </button>

        <div className="flex items-center gap-1 p-1 bg-[#EFE8D8] rounded-xl">
          {LANG_TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => handleLanguageChange(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                language === t.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>{t.emoji}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {LANGUAGE_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => handleCategoryChange(cat.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              category === cat.id
                ? 'bg-slate-900 border-slate-900 text-white'
                : 'bg-white border-[#EAE2D0] text-slate-700 hover:border-amber-400'
            }`}
          >
            <span>{cat.emoji}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {currentCard && (
        <div className="bg-white border border-[#EAE2D0] rounded-3xl p-6 md:p-8 shadow-sm">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="text-xs font-semibold text-slate-500">
              Tarjeta <span className="font-mono-num">{cardIndex + 1} / {filteredCards.length}</span>
              {currentRepeats > 0 && (
                <span> · Repetida <strong className="text-amber-700">{currentRepeats}</strong> veces</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => changeCard(cardIndex - 1)}
                aria-label="Tarjeta anterior"
                className="p-2 rounded-xl border border-[#EAE2D0] hover:bg-[#F7F3EA] text-slate-700 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => changeCard(cardIndex + 1)}
                aria-label="Siguiente tarjeta"
                className="p-2 rounded-xl border border-[#EAE2D0] hover:bg-[#F7F3EA] text-slate-700 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Picture & Word Card */}
            <motion.div
              key={currentCard.id}
              initial={{ opacity: 0.7, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.22 }}
              className="md:col-span-6 rounded-3xl p-7 text-center border border-[#EAE2D0] flex flex-col items-center justify-center gap-3"
              style={{ backgroundColor: currentCard.visualBadgeBg }}
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut' }}
                className="text-7xl leading-none select-none my-2"
              >
                {currentCard.emoji}
              </motion.div>
              <div className="text-2xl md:text-3xl font-extrabold text-slate-900">
                {currentCard.word}
              </div>
              <div className="text-sm font-semibold text-slate-700">
                Significa: <span className="text-slate-900">{currentCard.translationEs}</span>
              </div>
              <div className="text-xs text-slate-600 bg-white/80 px-3 py-1.5 rounded-xl border border-black/5">
                Cómo suena: <strong>{currentCard.phonetic}</strong>
              </div>
            </motion.div>

            {/* Listen & Speak Studio */}
            <div className="md:col-span-6 space-y-5">
              <div className="flex items-center gap-3">
                <AnimatedAvatar
                  avatarId={child.avatarId}
                  color={child.avatarColor}
                  mood={evalResult ? (evalResult.isPass ? 'celebrating' : 'thinking') : 'idle'}
                  size="md"
                />
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    1. Escucha · 2. Repite con el micro
                  </h2>
                  <p className="text-xs text-slate-600">
                    ¡Repite tantas veces como quieras para conseguir las 3 estrellas!
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => void speakPhrase(currentCard.spokenWord, currentCard.langCode)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold text-sm cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4" />
                  Escuchar voz
                </button>
                <button
                  onClick={() => void speakPhrase(currentCard.spokenWord, currentCard.langCode, { slow: true })}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-xl bg-[#F7F3EA] hover:bg-[#EFE8D8] border border-[#EAE2D0] text-slate-800 font-semibold text-sm cursor-pointer whitespace-nowrap"
                >
                  <Turtle className="w-4 h-4 text-emerald-600" />
                  Despacito
                </button>
              </div>

              {/* Microphone Action */}
              <div className="bg-[#FFFDF7] border border-[#EAE2D0] rounded-2xl p-5 text-center space-y-3">
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  animate={isRecording ? { scale: [1, 1.07, 1] } : {}}
                  transition={isRecording ? { repeat: Infinity, duration: 0.9 } : {}}
                  onClick={() => void handleToggleMic()}
                  disabled={isEvaluating}
                  className={`mx-auto w-20 h-20 rounded-full flex items-center justify-center text-white shadow-md cursor-pointer transition-colors disabled:opacity-60 ${
                    isRecording
                      ? 'bg-rose-600 hover:bg-rose-700 ring-4 ring-rose-200'
                      : 'bg-amber-500 hover:bg-amber-600 ring-4 ring-amber-100'
                  }`}
                >
                  {isRecording ? <Square className="w-7 h-7 fill-white" /> : <Mic className="w-8 h-8" />}
                </motion.button>

                <div className="text-sm font-bold text-slate-900">
                  {isRecording
                    ? 'Escuchando... pulsa para terminar'
                    : isEvaluating
                    ? 'Valorando tu pronunciación...'
                    : 'Pulsa el micrófono y dilo en voz alta'}
                </div>
              </div>

              {evalError && (
                <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl p-3">
                  {evalError}
                </p>
              )}

              {evalResult && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`rounded-2xl p-4 border space-y-2 ${
                    evalResult.isPass
                      ? 'bg-emerald-50 border-emerald-200'
                      : 'bg-amber-50 border-amber-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-5 h-5 ${
                            s <= evalResult.stars
                              ? 'fill-amber-400 text-amber-500'
                              : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-lg font-extrabold font-mono-num text-slate-900">
                      {evalResult.score}%
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900">{evalResult.feedbackEs}</p>
                  {evalResult.heardText && (
                    <p className="text-xs text-slate-600">
                      Escuchamos: <em>"{evalResult.heardText}"</em>
                    </p>
                  )}
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => void handleToggleMic()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#EAE2D0] text-xs font-semibold text-slate-800 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Repetir otra vez
                    </button>
                    <button
                      onClick={() => changeCard(cardIndex + 1)}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer"
                    >
                      Siguiente palabra →
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
