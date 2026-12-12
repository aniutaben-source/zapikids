import React, { useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, Sparkles, Star, Volume2 } from 'lucide-react';
import { ChildProfile, CustomActivity, InteractiveStory, SubjectId } from '../types';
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

interface InteractiveStoryReaderProps {
  child: ChildProfile;
  story?: InteractiveStory;
  customActivity?: CustomActivity;
  onComplete: (result: {
    subject: SubjectId;
    activityTitle: string;
    score: number;
    starsEarned: number;
    coinsEarned?: number;
    durationSeconds: number;
  }) => void;
  onExit: () => void;
}

const SCENE_COLORS: Record<string, { bg: string; emoji: string }> = {
  park: { bg: 'from-amber-50 to-emerald-50', emoji: '🌳🦋☀️' },
  forest: { bg: 'from-emerald-50 to-teal-50', emoji: '🌲🐻🍃' },
  kitchen: { bg: 'from-orange-50 to-amber-50', emoji: '🍓🥐🐸' },
  space: { bg: 'from-sky-50 to-indigo-50', emoji: '🚀🪐✨' },
  ocean: { bg: 'from-cyan-50 to-sky-50', emoji: '🐠🌊🦆' },
  castle: { bg: 'from-violet-50 to-amber-50', emoji: '🔭🌟☄️' },
};

export const InteractiveStoryReader: React.FC<InteractiveStoryReaderProps> = ({
  child,
  story,
  customActivity,
  onComplete,
  onExit,
}) => {
  const [pageIdx, setPageIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [reaction, setReaction] = useState<{ ok: boolean; text: string } | null>(null);
  const [finished, setFinished] = useState(false);
  const [fireworksTrigger, setFireworksTrigger] = useState(0);
  const [startTime] = useState(() => Date.now());

  // Normalize either InteractiveStory or CustomActivity into uniform pages
  const title = story?.title || customActivity?.title || 'Cuento Interactivo';
  const subtitle = story?.subtitle || customActivity?.summary || 'Lectura divertida';

  const pages = story
    ? story.pages.map((p) => ({
        key: String(p.pageNumber),
        sceneEmoji: SCENE_COLORS[p.illustrationScene]?.emoji || '📖✨',
        sceneGradient: SCENE_COLORS[p.illustrationScene]?.bg || 'from-amber-50 to-orange-50',
        narration: p.narrationEs,
        twist: p.murphyTwistEs,
        spokenText: p.englishHighlight?.phrase,
        spokenLang: 'en-US' as const,
        spokenMeaning: p.englishHighlight?.meaningEs,
        question: p.questionEs,
        choices: p.choices.map((c) => ({
          id: c.id,
          label: c.label,
          emoji: c.emoji,
          isCorrect: c.isCorrect,
          feedback: c.reactionEs,
        })),
      }))
    : (customActivity?.items ?? []).map((item, idx) => ({
        key: String(idx + 1),
        sceneEmoji: item.visualEmoji || '✨',
        sceneGradient: 'from-amber-50 to-rose-50',
        narration: item.prompt,
        twist: item.funTwist,
        spokenText: item.spokenText,
        spokenLang: (item.spokenLang as 'en-US' | 'fr-FR' | 'de-DE' | 'zh-CN' | 'es-ES') || 'es-ES',
        spokenMeaning: undefined,
        question: '¿Qué eliges en esta escena?',
        choices: item.options.map((opt, oIdx) => ({
          id: `custom-${idx}-${oIdx}`,
          label: opt,
          emoji: oIdx === item.correctIndex ? item.visualEmoji || '🌟' : '🎈',
          isCorrect: oIdx === item.correctIndex,
          feedback: oIdx === item.correctIndex ? item.encouragement : 'No pasa nada, ¡mira bien la pista de la historia y prueba otra vez!',
        })),
      }));

  const currentPage = pages[pageIdx];

  const handleChoose = (choiceId: string) => {
    if (!currentPage) return;
    const found = currentPage.choices.find((c) => c.id === choiceId);
    if (!found) return;
    setSelectedId(choiceId);

    if (found.isCorrect) {
      playCorrectSound();
      setFireworksTrigger((k) => k + 1);
      speakCheerPraise(child.name);
      setReaction({ ok: true, text: found.feedback });
    } else {
      playRetrySound();
      speakGentleEncouragement();
      setReaction({ ok: false, text: found.feedback });
    }
  };

  const handleNextPage = () => {
    playTapSound();
    if (pageIdx + 1 < pages.length) {
      setPageIdx((p) => p + 1);
      setSelectedId(null);
      setReaction(null);
    } else {
      playCelebrationSound();
      setFireworksTrigger((k) => k + 1);
      setFinished(true);
      onComplete({
        subject: customActivity?.subject || 'spanish_reading',
        activityTitle: title,
        score: 100,
        starsEarned: 8,
        coinsEarned: 4,
        durationSeconds: Math.max(20, Math.round((Date.now() - startTime) / 1000)),
      });
    }
  };

  if (finished) {
    return (
      <div className="max-w-3xl mx-auto bg-white border border-[#EAE2D0] rounded-3xl p-8 text-center shadow-sm">
        <FireworksCelebration triggerKey={fireworksTrigger} intense />
        <div className="flex justify-center mb-4">
          <AnimatedAvatar
            avatarId={child.avatarId}
            color={child.avatarColor}
            mood="celebrating"
            size="xl"
            stickers={child.unlockedStickers}
          />
        </div>
        <h2 className="text-3xl font-bold text-slate-900 mb-2">¡Capítulo terminado!</h2>
        <p className="text-slate-600 mb-6">
          Leíste "{title}" con mucha atención y ganaste +8 estrellas para tu aventura.
        </p>
        <div className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 font-bold text-lg font-mono-num mb-6">
          <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
          +8 Estrellas
        </div>
        <div>
          <button
            onClick={onExit}
            className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold transition-colors cursor-pointer"
          >
            Volver a los cuentos
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <FireworksCelebration triggerKey={fireworksTrigger} />
      <div className="flex items-center justify-between gap-4 mb-5">
        <button
          onClick={() => {
            playTapSound();
            onExit();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#EAE2D0] text-slate-700 hover:bg-[#F7F3EA] font-medium cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          Cerrar cuento
        </button>

        <div className="text-sm text-slate-600 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-violet-600" />
          <span className="font-semibold text-slate-800 truncate max-w-[260px]">{title}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num">
            Página {pageIdx + 1} / {pages.length}
          </span>
        </div>
      </div>

      {currentPage && (
        <div className="bg-white border border-[#EAE2D0] rounded-3xl overflow-hidden shadow-sm">
          {/* Illustrated scene banner */}
          <div className={`bg-gradient-to-r ${currentPage.sceneGradient} px-6 py-8 border-b border-[#EAE2D0] flex flex-col sm:flex-row items-center justify-between gap-4`}>
            <div>
              <div className="text-xs font-medium text-slate-500 mb-1">{subtitle}</div>
              <div className="text-5xl tracking-widest select-none">{currentPage.sceneEmoji}</div>
            </div>
            <button
              onClick={() => void speakPhrase(`${currentPage.narration} ${currentPage.twist}`, 'es-ES')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#EAE2D0] hover:border-violet-400 text-slate-800 font-semibold text-sm cursor-pointer shadow-xs whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4 text-violet-600" />
              Leer página en voz alta
            </button>
          </div>

          <div className="p-6 md:p-8 space-y-6">
            <p className="text-xl md:text-2xl font-medium text-slate-900 leading-relaxed">
              {currentPage.narration}
            </p>

            {/* Humor Twist Card (Murphy style) */}
            {currentPage.twist && (
              <div className="bg-[#FFFBEB] border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-bold text-amber-900 mb-0.5">Giro curioso de la historia</div>
                  <p className="text-sm md:text-base text-amber-950">{currentPage.twist}</p>
                </div>
              </div>
            )}

            {/* Foreign phrase spotlight */}
            {currentPage.spokenText && (
              <div className="bg-[#F0F9FF] border border-sky-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-sky-800">Frase mágica para practicar</div>
                  <div className="text-lg font-bold text-slate-900">{currentPage.spokenText}</div>
                  {currentPage.spokenMeaning && (
                    <div className="text-xs text-slate-600">Significa: {currentPage.spokenMeaning}</div>
                  )}
                </div>
                <button
                  onClick={() => void speakPhrase(currentPage.spokenText!, currentPage.spokenLang)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4" />
                  Escuchar
                </button>
              </div>
            )}

            {/* Decision / Comprehension Question */}
            <div className="pt-2 border-t border-[#EAE2D0]">
              <h3 className="text-lg font-bold text-slate-900 mb-4">{currentPage.question}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentPage.choices.map((ch) => {
                  const isPicked = selectedId === ch.id;
                  const showSuccess = reaction?.ok && isPicked;
                  const showFail = reaction && !reaction.ok && isPicked;
                  return (
                    <button
                      key={ch.id}
                      onClick={() => handleChoose(ch.id)}
                      className={`p-4 rounded-2xl border-2 text-left flex items-center gap-3 transition-all cursor-pointer ${
                        showSuccess
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                          : showFail
                          ? 'bg-rose-50 border-rose-300 text-rose-900'
                          : 'bg-white border-[#EAE2D0] hover:border-violet-400 text-slate-900'
                      }`}
                    >
                      <span className="text-3xl leading-none">{ch.emoji}</span>
                      <span className="font-semibold text-base">{ch.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {reaction && (
              <div
                className={`rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border ${
                  reaction.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {reaction.ok && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />}
                  <p className="text-sm font-medium">{reaction.text}</p>
                </div>
                {reaction.ok && (
                  <button
                    onClick={handleNextPage}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    {pageIdx + 1 < pages.length ? 'Siguiente página' : 'Terminar cuento'}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
