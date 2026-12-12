import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, CheckCircle2, HelpCircle, Mic, RotateCcw, Sparkles, Star, Volume2 } from 'lucide-react';
import { ChildProfile, GameChallenge, LanguageCategoryId, SubjectId } from '../types';
import {
  ENGLISH_5YO_SCHOOL_UNITS,
  LANGUAGE_CATEGORIES,
  SUBJECTS,
  generateChallengesForSubject,
} from '../data/curriculum';
import { AnimatedAvatar, STICKER_CATALOG } from './AnimatedAvatar';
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

interface GamePlayArenaProps {
  subject: SubjectId;
  child: ChildProfile;
  parentVoiceNotes: string[];
  onOpenPronunciation?: (lang: 'english' | 'french' | 'german' | 'chinese') => void;
  onCompleteRound: (result: {
    subject: SubjectId;
    activityTitle: string;
    score: number;
    starsEarned: number;
    coinsEarned: number;
    durationSeconds: number;
    unlockedStickerId?: string;
    masteredTopic?: string;
  }) => void;
  onExit: () => void;
}

export const GamePlayArena: React.FC<GamePlayArenaProps> = ({
  subject,
  child,
  parentVoiceNotes,
  onOpenPronunciation,
  onCompleteRound,
  onExit,
}) => {
  const subjectMeta = SUBJECTS.find((s) => s.id === subject)!;
  const isLanguageSubject = ['english', 'french', 'german', 'chinese'].includes(subject);

  const [selectedCategory, setSelectedCategory] = useState<LanguageCategoryId>('all');
  const [challenges, setChallenges] = useState<GameChallenge[]>(() =>
    generateChallengesForSubject(subject, child.level, 'all'),
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);
  const [status, setStatus] = useState<'answering' | 'correct' | 'retry'>('answering');
  const [mistakes, setMistakes] = useState(0);
  const [correctFirstTryCount, setCorrectFirstTryCount] = useState(0);
  const [showParentHelp, setShowParentHelp] = useState(true);
  const [isLoadingAiRound, setIsLoadingAiRound] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const [earnedSticker, setEarnedSticker] = useState<(typeof STICKER_CATALOG)[number] | null>(null);
  const [startTime] = useState(() => Date.now());
  const [recentTopics, setRecentTopics] = useState<string[]>([]);
  const [fireworksTrigger, setFireworksTrigger] = useState(0);

  const current = challenges[currentIndex];

  useEffect(() => {
    if (current?.targetPhrase && current.targetLang && !finished) {
      const timer = window.setTimeout(() => {
        void speakPhrase(current.targetPhrase!, current.targetLang);
      }, 280);
      return () => window.clearTimeout(timer);
    }
  }, [currentIndex, current, finished]);

  const handleCategorySwitch = (cat: LanguageCategoryId) => {
    playTapSound();
    setSelectedCategory(cat);
    setChallenges(generateChallengesForSubject(subject, child.level, cat));
    setCurrentIndex(0);
    setSelectedOptionId(null);
    setStatus('answering');
    setMistakes(0);
    setCorrectFirstTryCount(0);
    setFinished(false);
  };

  const handleSelectOption = (optId: string) => {
    if (status === 'correct' || !current) return;
    setSelectedOptionId(optId);

    if (optId === current.correctOptionId) {
      playCorrectSound();
      setFireworksTrigger((k) => k + 1);
      speakCheerPraise(child.name);
      if (status === 'answering') {
        setCorrectFirstTryCount((c) => c + 1);
      }
      setStatus('correct');
    } else {
      playRetrySound();
      speakGentleEncouragement();
      setMistakes((m) => m + 1);
      setStatus('retry');
    }
  };

  const handleNext = () => {
    playTapSound();
    if (!current) return;
    setRecentTopics((prev) => [...prev.slice(-8), current.topicTag]);

    if (currentIndex + 1 < challenges.length) {
      setCurrentIndex((i) => i + 1);
      setSelectedOptionId(null);
      setStatus('answering');
    } else {
      playCelebrationSound();
      setFireworksTrigger((k) => k + 1);
      const total = challenges.length;
      const score = Math.max(40, Math.round(((total - Math.min(mistakes, total)) / total) * 100));
      const starsEarned = Math.max(4, correctFirstTryCount * 2 + 2);
      const coinsEarned = 3 + Math.min(3, correctFirstTryCount);
      const durationSeconds = Math.max(15, Math.round((Date.now() - startTime) / 1000));

      const nextSticker = STICKER_CATALOG.find((s) => !child.unlockedStickers.includes(s.id));
      setEarnedSticker(nextSticker ?? null);
      setFinished(true);

      onCompleteRound({
        subject,
        activityTitle: `${subjectMeta.title} (${child.age} años)`,
        score,
        starsEarned,
        coinsEarned,
        durationSeconds,
        unlockedStickerId: nextSticker?.id,
        masteredTopic: current.topicTag,
      });
    }
  };

  const handleRequestFreshAiRound = async () => {
    playTapSound();
    setIsLoadingAiRound(true);
    setAiError(null);
    try {
      const res = await fetch('/api/gemini/dynamic-round', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject,
          category: selectedCategory,
          childName: child.name,
          childAge: child.age,
          recentTopics,
          parentVoiceNote: parentVoiceNotes[0] || '',
        }),
      });
      const data = (await res.json()) as { challenges?: GameChallenge[]; error?: string };
      if (!res.ok || !data.challenges || data.challenges.length === 0) {
        throw new Error(data.error || 'No se pudieron generar nuevos retos ahora.');
      }
      setChallenges(data.challenges);
      setCurrentIndex(0);
      setSelectedOptionId(null);
      setStatus('answering');
      setMistakes(0);
      setCorrectFirstTryCount(0);
      setFinished(false);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Error generando nuevos retos.');
      setChallenges(generateChallengesForSubject(subject, child.level, selectedCategory));
      setCurrentIndex(0);
      setSelectedOptionId(null);
      setStatus('answering');
      setFinished(false);
    } finally {
      setIsLoadingAiRound(false);
    }
  };

  const handleLocalReplay = () => {
    playTapSound();
    setChallenges(generateChallengesForSubject(subject, child.level, selectedCategory));
    setCurrentIndex(0);
    setSelectedOptionId(null);
    setStatus('answering');
    setMistakes(0);
    setCorrectFirstTryCount(0);
    setFinished(false);
  };

  if (finished) {
    const earnedStars = Math.max(4, correctFirstTryCount * 2 + 2);
    const earnedCoins = 3 + Math.min(3, correctFirstTryCount);
    return (
      <div className="max-w-3xl mx-auto bg-white border border-[#EAE2D0] rounded-3xl p-8 shadow-sm text-center">
        <FireworksCelebration triggerKey={fireworksTrigger} intense />
        <div className="flex justify-center mb-4">
          <AnimatedAvatar
            avatarId={child.avatarId}
            color={child.avatarColor}
            mood="celebrating"
            size="xl"
            stickers={earnedSticker ? [...child.unlockedStickers, earnedSticker.id] : child.unlockedStickers}
          />
        </div>

        <h2 className="text-3xl font-bold text-slate-900 mb-2">
          ¡Misión completada, {child.name}!
        </h2>
        <p className="text-slate-600 mb-6">
          Terminaste {challenges.length} retos de {subjectMeta.title}. ¡Tu avatar celebra con fuegos artificiales y monedas para tu banco!
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 text-left">
          <div className="bg-[#FFFBEB] border border-amber-200 rounded-2xl p-4">
            <div className="text-xs font-medium text-amber-800 mb-1">Recompensa</div>
            <div className="text-xl font-bold text-amber-600 font-mono-num flex items-center gap-2">
              <span className="inline-flex items-center gap-1">
                <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
                +{earnedStars}
              </span>
              <span>·</span>
              <span>+{earnedCoins} 🪙</span>
            </div>
          </div>
          <div className="bg-[#ECFDF5] border border-emerald-200 rounded-2xl p-4">
            <div className="text-xs font-medium text-emerald-800 mb-1">Aciertos a la primera</div>
            <div className="text-2xl font-bold text-emerald-700 font-mono-num">
              {correctFirstTryCount} / {challenges.length}
            </div>
          </div>
          <div className="bg-[#F0F9FF] border border-sky-200 rounded-2xl p-4">
            <div className="text-xs font-medium text-sky-800 mb-1">Nueva insignia</div>
            <div className="text-lg font-bold text-sky-800 truncate">
              {earnedSticker ? `${earnedSticker.emoji} ${earnedSticker.name}` : '🏆 Colección completa'}
            </div>
          </div>
        </div>

        {aiError && (
          <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4">
            {aiError}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={handleRequestFreshAiRound}
            disabled={isLoadingAiRound}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            <Sparkles className="w-4 h-4" />
            {isLoadingAiRound ? 'Creando preguntas nuevas...' : 'Jugar ronda nueva con IA'}
          </button>
          <button
            onClick={handleLocalReplay}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F7F3EA] hover:bg-[#EFE8D8] text-slate-800 font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            Mezclar otros retos
          </button>
          <button
            onClick={onExit}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#EAE2D0] hover:bg-slate-50 text-slate-700 font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            Volver al mapa
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <FireworksCelebration triggerKey={fireworksTrigger} />

      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <button
          onClick={() => {
            playTapSound();
            onExit();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#EAE2D0] text-slate-700 hover:bg-[#F7F3EA] font-medium transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver
        </button>

        <div className="flex items-center gap-3 text-sm text-slate-600">
          <span>{subjectMeta.badgeEmoji} {subjectMeta.title}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num font-semibold text-slate-800">
            Reto {currentIndex + 1} de {challenges.length}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isLanguageSubject && onOpenPronunciation && (
            <button
              onClick={() =>
                onOpenPronunciation(subject as 'english' | 'french' | 'german' | 'chinese')
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Mic className="w-3.5 h-3.5" />
              Practicar con micro
            </button>
          )}
          {isLanguageSubject && (
            <button
              onClick={() => setShowParentHelp((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#EAE2D0] text-xs font-medium text-slate-700 hover:bg-[#F7F3EA] cursor-pointer whitespace-nowrap"
            >
              <HelpCircle className="w-4 h-4 text-sky-600" />
              {showParentHelp ? 'Ocultar guía' : 'Guía padres'}
            </button>
          )}
          <button
            onClick={handleRequestFreshAiRound}
            disabled={isLoadingAiRound}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {isLoadingAiRound ? 'Creando...' : 'Preguntas nuevas'}
          </button>
        </div>
      </div>

      {/* Organized Language Category Filter */}
      {isLanguageSubject && (
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-2">
          {LANGUAGE_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategorySwitch(cat.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                selectedCategory === cat.id
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-[#EAE2D0] text-slate-700 hover:border-amber-400'
              }`}
            >
              <span>{cat.emoji}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Animated Rocket Progress Bar */}
      <div className="relative w-full h-4 bg-[#EFE8D8] rounded-full overflow-hidden mb-6">
        <motion.div
          className="h-full rounded-full"
          initial={{ width: 0 }}
          animate={{
            width: `${Math.max(8, ((currentIndex + (status === 'correct' ? 1 : 0)) / challenges.length) * 100)}%`,
          }}
          transition={{ type: 'spring', stiffness: 120, damping: 18 }}
          style={{ backgroundColor: subjectMeta.accentHex }}
        />
      </div>

      {current && (
        <motion.div
          key={current.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="bg-white border border-[#EAE2D0] rounded-3xl p-6 md:p-8 shadow-sm"
        >
          <div className="flex items-start justify-between gap-4 mb-6">
            <div>
              <div className="text-xs font-medium text-slate-500 mb-1">
                {current.topicTag} · Nivel {child.age} años
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900 leading-snug">
                {current.questionEs}
              </h2>
            </div>

            <AnimatedAvatar
              avatarId={child.avatarId}
              color={child.avatarColor}
              mood={status === 'correct' ? 'celebrating' : status === 'retry' ? 'thinking' : 'idle'}
              size="md"
            />
          </div>

          {current.targetPhrase && (
            <div className="bg-[#F7F3EA] rounded-2xl p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
                  {current.targetPhrase}
                </div>
                {showParentHelp && (current.phoneticHint || current.translationEs) && (
                  <div className="mt-1.5 text-sm text-slate-600 flex flex-wrap items-center gap-2">
                    {current.phoneticHint && (
                      <span>Cómo suena: <strong className="text-slate-800">{current.phoneticHint}</strong></span>
                    )}
                    {current.phoneticHint && current.translationEs && <span aria-hidden="true">·</span>}
                    {current.translationEs && (
                      <span>Significa: <strong className="text-slate-800">{current.translationEs}</strong></span>
                    )}
                  </div>
                )}
              </div>

              <button
                onClick={() => void speakPhrase(current.targetPhrase!, current.targetLang || 'en-US')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold shadow-sm transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Volume2 className="w-5 h-5" />
                Escuchar voz
              </button>
            </div>
          )}

          {current.visualItems && current.visualItems.length > 0 && (
            <div className="bg-[#FFFBEB] border border-amber-200 rounded-2xl p-5 mb-6 flex flex-wrap items-center justify-center gap-3">
              {current.visualItems.map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: idx * 0.04 }}
                  className="flex flex-col items-center bg-white border border-amber-100 rounded-xl px-3.5 py-2.5"
                >
                  <span className="text-3xl leading-none">{item.emoji}</span>
                  {item.label && <span className="text-xs text-slate-500 mt-1">{item.label}</span>}
                </motion.div>
              ))}
            </div>
          )}

          {current.sequenceItems && current.sequenceItems.length > 0 && (
            <div className="bg-[#F7F3EA] rounded-2xl p-5 mb-6 flex flex-wrap items-center justify-center gap-3">
              {current.sequenceItems.map((tile, idx) => (
                <div
                  key={idx}
                  className={`min-w-14 h-14 px-3 rounded-2xl flex items-center justify-center text-2xl font-bold font-mono-num ${
                    tile === '❓'
                      ? 'bg-amber-100 border-2 border-dashed border-amber-500 text-amber-800'
                      : 'bg-white border border-[#EAE2D0] text-slate-900'
                  }`}
                >
                  {tile}
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            {current.options.map((opt) => {
              const isSelected = selectedOptionId === opt.id;
              const isCorrectChoice = opt.id === current.correctOptionId;
              let cardClass =
                'bg-white border-2 border-[#EAE2D0] hover:border-amber-400 hover:bg-[#FFFDF7] text-slate-900';

              if (status === 'correct' && isCorrectChoice) {
                cardClass = 'bg-emerald-50 border-2 border-emerald-500 text-emerald-950';
              } else if (status === 'retry' && isSelected) {
                cardClass = 'bg-rose-50 border-2 border-rose-300 text-rose-900';
              }

              return (
                <motion.button
                  key={opt.id}
                  whileHover={{ y: -3, scale: 1.01 }}
                  whileTap={{ scale: 0.96 }}
                  animate={
                    status === 'retry' && isSelected
                      ? { x: [0, -6, 6, -4, 4, 0] }
                      : status === 'correct' && isCorrectChoice
                      ? { scale: [1, 1.05, 1] }
                      : {}
                  }
                  transition={{ duration: 0.3 }}
                  onClick={() => handleSelectOption(opt.id)}
                  className={`rounded-2xl p-5 text-left transition-colors cursor-pointer flex flex-col justify-between gap-3 min-h-[116px] ${cardClass}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-4xl leading-none select-none">{opt.emoji || '✨'}</span>
                    {opt.spokenText && (
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          void speakPhrase(opt.spokenText!, current.targetLang || 'en-US');
                        }}
                        role="button"
                        tabIndex={0}
                        aria-label={`Escuchar ${opt.label}`}
                        className="p-2 rounded-lg bg-slate-100 hover:bg-sky-100 text-slate-600 hover:text-sky-700"
                      >
                        <Volume2 className="w-4 h-4" />
                      </span>
                    )}
                  </div>
                  <div className="text-lg font-bold leading-snug">{opt.label}</div>
                </motion.button>
              );
            })}
          </div>

          {status === 'retry' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between gap-4"
            >
              <p className="text-sm font-medium text-amber-900">
                ¡No pasa nada, {child.name}! Inténtalo otra vez, ¡tú puedes lograrlo!
              </p>
            </motion.div>
          )}

          {status === 'correct' && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-emerald-900">¡Fantástico, {child.name}!</div>
                  <p className="text-sm text-emerald-800">{current.funExplanation}</p>
                </div>
              </div>
              <button
                onClick={handleNext}
                className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              >
                {currentIndex + 1 < challenges.length ? 'Siguiente reto' : 'Ver mi recompensa'}
              </button>
            </motion.div>
          )}
        </motion.div>
      )}

      {subject === 'english' && child.level === 'infantil-5' && (
        <div className="mt-8 bg-white border border-[#EAE2D0] rounded-2xl p-6">
          <h3 className="text-base font-bold text-slate-900 mb-1">
            Guía del Trimestre Escolar (Inglés 5 años)
          </h3>
          <p className="text-sm text-slate-600 mb-4">
            Basado en el temario oficial del cole. Pulsa cualquier palabra para escuchar cómo se pronuncia en inglés.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ENGLISH_5YO_SCHOOL_UNITS.map((unit) => (
              <div key={unit.id} className="bg-[#FFFDF7] border border-[#EAE2D0] rounded-xl p-4">
                <div className="font-semibold text-slate-900 text-sm">{unit.unitLabel}</div>
                <p className="text-xs text-slate-500 mb-2">{unit.topicEs}</p>
                <div className="flex flex-wrap gap-1.5">
                  {unit.keyWords.slice(0, 8).map((kw) => (
                    <button
                      key={kw}
                      onClick={() => void speakPhrase(kw, 'en-US')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#EAE2D0] hover:border-sky-400 text-xs font-medium text-slate-700 cursor-pointer"
                    >
                      <Volume2 className="w-3 h-3 text-sky-500" />
                      {kw}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
