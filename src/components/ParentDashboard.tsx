import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Lock,
  Mic,
  Plus,
  RotateCcw,
  Sparkles,
  Square,
  Star,
  Trash2,
  TrendingUp,
  Volume2,
} from 'lucide-react';
import { ChildProfile, CustomActivity, FamilyProfile, ProgressLog, SubjectId } from '../types';
import { ENGLISH_5YO_SCHOOL_UNITS, SUBJECTS } from '../data/curriculum';
import { AnimatedAvatar } from './AnimatedAvatar';
import { playCorrectSound, playTapSound, speakPhrase } from '../utils/soundFx';

interface ParentDashboardProps {
  family: FamilyProfile;
  childrenList: ChildProfile[];
  progressLogs: ProgressLog[];
  customActivities: CustomActivity[];
  onUpdateFamilyPin: (pin: string) => void;
  onUpdateChildSettings: (childId: string, patch: Partial<ChildProfile>) => void;
  onCreateCustomActivity: (activity: Omit<CustomActivity, 'id' | 'ownerId' | 'createdAtIso'>) => void;
  onDeleteCustomActivity: (activityId: string) => void;
  onPlayCustomActivity: (activity: CustomActivity) => void;
  onExit: () => void;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  family,
  childrenList,
  progressLogs,
  customActivities,
  onUpdateFamilyPin,
  onUpdateChildSettings,
  onCreateCustomActivity,
  onDeleteCustomActivity,
  onPlayCustomActivity,
  onExit,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [selectedChildId, setSelectedChildId] = useState<string>(childrenList[0]?.id || '');
  const [activeTab, setActiveTab] = useState<'voice' | 'progress' | 'limits' | 'school'>('voice');

  // Voice Personalization State
  const [instructionText, setInstructionText] = useState('');
  const [targetSubject, setTargetSubject] = useState<SubjectId>('english');
  const [targetKind, setTargetKind] = useState<'story' | 'quiz_adventure'>('story');
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [newPinInput, setNewPinInput] = useState(family.parentPin);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const selectedChild = childrenList.find((c) => c.id === selectedChildId) || childrenList[0];

  const handleVerifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === family.parentPin) {
      playCorrectSound();
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError('PIN incorrecto. Si es la primera vez, prueba 1234.');
    }
  };

  const handleToggleRecording = async () => {
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }

    setVoiceFeedback(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setVoiceFeedback({
        type: 'err',
        text: 'Tu navegador no permite micrófono aquí. Escribe tu instrucción en el cuadro de texto.',
      });
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType });
        if (blob.size < 400) {
          setVoiceFeedback({ type: 'err', text: 'La grabación fue muy corta. Intenta hablar unos segundos.' });
          return;
        }
        setIsTranscribing(true);
        try {
          const reader = new FileReader();
          const base64: string = await new Promise((resolve, reject) => {
            reader.onloadend = () => {
              const result = String(reader.result || '');
              resolve(result.split(',')[1] || '');
            };
            reader.onerror = () => reject(new Error('No se pudo leer el audio grabado.'));
            reader.readAsDataURL(blob);
          });

          const res = await fetch('/api/gemini/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ audioBase64: base64, mimeType }),
          });
          const data = (await res.json()) as { transcript?: string; error?: string };
          if (!res.ok || !data.transcript) {
            throw new Error(data.error || 'No se pudo transcribir el audio.');
          }
          setInstructionText((prev) => (prev ? `${prev} ${data.transcript}` : data.transcript!));
          setVoiceFeedback({
            type: 'ok',
            text: 'Nota de voz transcrita. Ya puedes crear el cuento o actividad personalizada.',
          });
        } catch (err) {
          setVoiceFeedback({
            type: 'err',
            text: err instanceof Error ? err.message : 'Error al transcribir voz.',
          });
        } finally {
          setIsTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setVoiceFeedback({
        type: 'err',
        text: 'No se pudo acceder al micrófono. Revisa los permisos o escribe tu referencia abajo.',
      });
    }
  };

  const handleGenerateCustomActivity = async () => {
    if (!selectedChild || instructionText.trim().length < 4) {
      setVoiceFeedback({
        type: 'err',
        text: 'Graba una nota de voz o escribe qué quieres que practiquen hoy.',
      });
      return;
    }

    setIsGenerating(true);
    setVoiceFeedback(null);
    try {
      const res = await fetch('/api/gemini/personalize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instruction: instructionText.trim(),
          childName: selectedChild.name,
          childAge: selectedChild.age,
          level: selectedChild.level,
          subject: targetSubject,
          kind: targetKind,
        }),
      });
      const data = (await res.json()) as {
        title?: string;
        summary?: string;
        items?: CustomActivity['items'];
        error?: string;
      };
      if (!res.ok || !data.items || data.items.length === 0) {
        throw new Error(data.error || 'No se pudo crear la actividad.');
      }

      onCreateCustomActivity({
        childId: selectedChild.id,
        createdByVoice: true,
        voiceTranscript: instructionText.trim().slice(0, 900),
        title: data.title || 'Aventura Personalizada',
        subject: targetSubject,
        kind: targetKind,
        summary: data.summary || 'Actividad creada a medida.',
        items: data.items,
      });

      playCorrectSound();
      setInstructionText('');
      setVoiceFeedback({
        type: 'ok',
        text: `¡Listo! "${data.title}" ya aparece en las aventuras de ${selectedChild.name}.`,
      });
    } catch (err) {
      setVoiceFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Error generando actividad.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  if (!unlocked) {
    return (
      <div className="max-w-md mx-auto bg-white border border-[#EAE2D0] rounded-3xl p-8 shadow-sm text-center">
        <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-4">
          <Lock className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-1">Portal para Padres</h2>
        <p className="text-sm text-slate-600 mb-6">
          Introduce el PIN familiar para ver el progreso, grabar referencias por voz y ajustar el tiempo diario. (PIN inicial: <span className="font-mono-num font-bold">1234</span>)
        </p>

        <form onSubmit={handleVerifyPin} className="space-y-4">
          <input
            type="password"
            inputMode="numeric"
            maxLength={4}
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
            placeholder="PIN de 4 dígitos"
            className="w-full text-center text-2xl tracking-[0.5em] font-mono-num px-4 py-3 rounded-xl border border-[#EAE2D0] bg-[#FFFDF7] focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
          {pinError && <p className="text-sm text-rose-600 font-medium">{pinError}</p>}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onExit}
              className="flex-1 py-3 rounded-xl border border-[#EAE2D0] text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
            >
              Volver
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 cursor-pointer"
            >
              Entrar
            </button>
          </div>
        </form>
      </div>
    );
  }

  const childLogs = progressLogs.filter((l) => l.childId === selectedChild?.id);
  const childCustom = customActivities.filter((a) => a.childId === selectedChild?.id);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              playTapSound();
              onExit();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#EAE2D0] text-slate-700 hover:bg-[#F7F3EA] font-medium cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al modo niños
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Panel Familiar y Control Parental</h1>
            <p className="text-xs text-slate-500">Personaliza actividades por voz, revisa avances escolares y limita el tiempo diario</p>
          </div>
        </div>

        {/* Child selector */}
        <div className="flex items-center gap-2 bg-[#EFE8D8] p-1 rounded-xl">
          {childrenList.map((ch) => (
            <button
              key={ch.id}
              onClick={() => {
                playTapSound();
                setSelectedChildId(ch.id);
              }}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                selectedChild?.id === ch.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span>{ch.name}</span>
              <span className="text-xs text-slate-500">({ch.age} años)</span>
            </button>
          ))}
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFE8D8] rounded-xl w-fit">
        {[
          { id: 'voice', label: 'Personalizar por Voz', icon: Mic },
          { id: 'progress', label: 'Progreso y Logros', icon: TrendingUp },
          { id: 'limits', label: 'Tiempo Diario y Perfiles', icon: Clock },
          { id: 'school', label: 'Guía PDF Cole (5 años)', icon: Volume2 },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => {
                playTapSound();
                setActiveTab(tab.id as typeof activeTab);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === tab.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'voice' && selectedChild && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white border border-[#EAE2D0] rounded-3xl p-6 space-y-5">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Estudio de Voz para {selectedChild.name} ({selectedChild.age} años)
              </h2>
              <p className="text-sm text-slate-600">
                Cuéntale con tu voz qué le cuesta en el cole esta semana, sus gustos o los personajes que quiere ver. Crearemos un cuento estilo "Ley de Murphy" o una aventura nueva al instante.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => void handleToggleRecording()}
                disabled={isTranscribing}
                className={`inline-flex items-center gap-2.5 px-5 py-3 rounded-xl font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap ${
                  isRecording
                    ? 'bg-rose-600 hover:bg-rose-700 text-white'
                    : 'bg-amber-500 hover:bg-amber-600 text-white'
                }`}
              >
                {isRecording ? <Square className="w-4 h-4 fill-white" /> : <Mic className="w-4 h-4" />}
                {isRecording
                  ? 'Detener grabación'
                  : isTranscribing
                  ? 'Transcribiendo voz...'
                  : 'Grabar referencia por voz'}
              </button>

              <span className="text-xs text-slate-500">
                Ej: "Esta semana en inglés ven los días y frutas; haz un cuento gracioso con un dragón"
              </span>
            </div>

            <textarea
              rows={4}
              value={instructionText}
              onChange={(e) => setInstructionText(e.target.value)}
              placeholder="Aquí aparecerá tu nota de voz transcrita (o puedes escribir directamente lo que quieres reforzar)..."
              className="w-full rounded-2xl border border-[#EAE2D0] bg-[#FFFDF7] p-4 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Materia</label>
                <select
                  value={targetSubject}
                  onChange={(e) => setTargetSubject(e.target.value as SubjectId)}
                  className="w-full rounded-xl border border-[#EAE2D0] bg-white px-3 py-2.5 text-sm text-slate-900"
                >
                  {SUBJECTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.badgeEmoji} {s.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Formato</label>
                <select
                  value={targetKind}
                  onChange={(e) => setTargetKind(e.target.value as 'story' | 'quiz_adventure')}
                  className="w-full rounded-xl border border-[#EAE2D0] bg-white px-3 py-2.5 text-sm text-slate-900"
                >
                  <option value="story">Cuento Interactivo (humor y lectura)</option>
                  <option value="quiz_adventure">Aventura de Retos Variados</option>
                </select>
              </div>
            </div>

            {voiceFeedback && (
              <div
                className={`rounded-xl p-3 text-sm font-medium ${
                  voiceFeedback.type === 'ok'
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-900'
                    : 'bg-rose-50 border border-rose-200 text-rose-900'
                }`}
              >
                {voiceFeedback.text}
              </div>
            )}

            <button
              onClick={() => void handleGenerateCustomActivity()}
              disabled={isGenerating}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4" />
              {isGenerating ? 'Creando actividad mágica...' : 'Crear actividad personalizada'}
            </button>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#EAE2D0] rounded-3xl p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Actividades creadas para {selectedChild.name}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Pueden abrirlas desde su mapa o probarlas aquí mismo.
            </p>

            {childCustom.length === 0 ? (
              <div className="bg-[#FFFDF7] border border-dashed border-[#EAE2D0] rounded-2xl p-6 text-center text-sm text-slate-500">
                Aún no has creado actividades personalizadas para {selectedChild.name}. ¡Graba una nota de voz para empezar!
              </div>
            ) : (
              <div className="space-y-3">
                {childCustom.map((act) => (
                  <div key={act.id} className="bg-[#FFFDF7] border border-[#EAE2D0] rounded-2xl p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs text-slate-500">
                          {act.kind === 'story' ? 'Cuento' : 'Aventura'} · {act.items.length} escenas
                        </div>
                        <div className="font-bold text-slate-900 text-sm">{act.title}</div>
                      </div>
                      <button
                        onClick={() => onDeleteCustomActivity(act.id)}
                        aria-label="Eliminar actividad"
                        className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-600 mt-1 mb-3">{act.summary}</p>
                    <button
                      onClick={() => onPlayCustomActivity(act)}
                      className="text-xs font-semibold text-amber-700 hover:text-amber-800 cursor-pointer"
                    >
                      Abrir actividad →
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'progress' && selectedChild && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-white border border-[#EAE2D0] rounded-2xl p-5 flex items-center gap-4">
              <AnimatedAvatar
                avatarId={selectedChild.avatarId}
                color={selectedChild.avatarColor}
                size="md"
                stickers={selectedChild.unlockedStickers}
              />
              <div>
                <div className="font-bold text-slate-900">{selectedChild.name}</div>
                <div className="text-xs text-slate-500">
                  {selectedChild.level === 'infantil-5' ? 'Infantil 5 años' : 'Primaria 7 años'}
                </div>
              </div>
            </div>
            <div className="bg-white border border-[#EAE2D0] rounded-2xl p-5">
              <div className="text-xs text-slate-500 mb-1">Estrellas acumuladas</div>
              <div className="text-2xl font-bold text-amber-600 font-mono-num flex items-center gap-1.5">
                <Star className="w-5 h-5 fill-amber-400 text-amber-500" />
                {selectedChild.stars}
              </div>
            </div>
            <div className="bg-white border border-[#EAE2D0] rounded-2xl p-5">
              <div className="text-xs text-slate-500 mb-1">Actividades completadas</div>
              <div className="text-2xl font-bold text-slate-900 font-mono-num">{childLogs.length}</div>
            </div>
            <div className="bg-white border border-[#EAE2D0] rounded-2xl p-5">
              <div className="text-xs text-slate-500 mb-1">Uso hoy</div>
              <div className="text-2xl font-bold text-sky-700 font-mono-num">
                {selectedChild.minutesUsedToday} / {selectedChild.dailyLimitMinutes} min
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#EAE2D0] rounded-3xl p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Historial de aprendizaje reciente</h3>
            {childLogs.length === 0 ? (
              <p className="text-sm text-slate-500">
                Todavía no hay sesiones registradas para {selectedChild.name}. ¡Cuando complete una misión aparecerá aquí!
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-[#EAE2D0] text-xs text-slate-500">
                      <th className="py-2.5 pr-4 font-semibold">Actividad</th>
                      <th className="py-2.5 px-4 font-semibold">Materia</th>
                      <th className="py-2.5 px-4 font-semibold">Acierto</th>
                      <th className="py-2.5 px-4 font-semibold">Estrellas</th>
                      <th className="py-2.5 pl-4 font-semibold">Duración</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3EDE0]">
                    {childLogs.slice(0, 15).map((log) => {
                      const subj = SUBJECTS.find((s) => s.id === log.subject);
                      return (
                        <tr key={log.id}>
                          <td className="py-3 pr-4 font-medium text-slate-900">{log.activityTitle}</td>
                          <td className="py-3 px-4 text-slate-600">{subj?.title || log.subject}</td>
                          <td className="py-3 px-4 font-mono-num font-semibold text-emerald-700">{log.score}%</td>
                          <td className="py-3 px-4 font-mono-num text-amber-600">+{log.starsEarned}</td>
                          <td className="py-3 pl-4 font-mono-num text-slate-500">{log.durationSeconds}s</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'limits' && selectedChild && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-[#EAE2D0] rounded-3xl p-6 space-y-5">
            <h3 className="text-lg font-bold text-slate-900">
              Control de Tiempo Diario · {selectedChild.name}
            </h3>
            <div>
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-slate-600">Límite diario permitido</span>
                <span className="font-mono-num font-bold text-slate-900">
                  {selectedChild.dailyLimitMinutes} minutos
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={90}
                step={5}
                value={selectedChild.dailyLimitMinutes}
                onChange={(e) =>
                  onUpdateChildSettings(selectedChild.id, {
                    dailyLimitMinutes: Number(e.target.value),
                  })
                }
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            <div className="bg-[#FFFDF7] border border-[#EAE2D0] rounded-2xl p-4 flex items-center justify-between">
              <div>
                <div className="text-xs text-slate-500">Tiempo usado hoy</div>
                <div className="text-xl font-bold font-mono-num text-slate-900">
                  {selectedChild.minutesUsedToday} min
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    onUpdateChildSettings(selectedChild.id, {
                      dailyLimitMinutes: Math.min(180, selectedChild.dailyLimitMinutes + 15),
                    })
                  }
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  15 min hoy
                </button>
                <button
                  onClick={() => onUpdateChildSettings(selectedChild.id, { minutesUsedToday: 0 })}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reiniciar
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#EAE2D0] rounded-3xl p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Datos del Perfil y PIN Parental</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nombre del niño/a</label>
              <input
                type="text"
                maxLength={40}
                value={selectedChild.name}
                onChange={(e) =>
                  onUpdateChildSettings(selectedChild.id, { name: e.target.value || 'Peque' })
                }
                className="w-full rounded-xl border border-[#EAE2D0] px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Edad</label>
                <input
                  type="number"
                  min={4}
                  max={12}
                  value={selectedChild.age}
                  onChange={(e) => {
                    const age = Math.min(12, Math.max(4, Number(e.target.value) || 5));
                    onUpdateChildSettings(selectedChild.id, {
                      age,
                      level: age <= 6 ? 'infantil-5' : 'primaria-7',
                    });
                  }}
                  className="w-full rounded-xl border border-[#EAE2D0] px-3 py-2 text-sm font-mono-num"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">PIN Parental (4 dígitos)</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={4}
                    value={newPinInput}
                    onChange={(e) => setNewPinInput(e.target.value.replace(/\D/g, ''))}
                    className="w-full rounded-xl border border-[#EAE2D0] px-3 py-2 text-sm font-mono-num"
                  />
                  <button
                    onClick={() => {
                      if (/^\d{4}$/.test(newPinInput)) {
                        onUpdateFamilyPin(newPinInput);
                        playCorrectSound();
                      }
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Guardar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'school' && (
        <div className="bg-white border border-[#EAE2D0] rounded-3xl p-6 space-y-5">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Temario Escolar del PDF: Inglés 5 Años (Primer Trimestre)
            </h2>
            <p className="text-sm text-slate-600">
              Guía completa para que puedas escuchar y repasar cada palabra y estructura con tus hijos aunque no sepas inglés.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ENGLISH_5YO_SCHOOL_UNITS.map((unit) => (
              <div key={unit.id} className="bg-[#FFFDF7] border border-[#EAE2D0] rounded-2xl p-5 space-y-3">
                <div>
                  <h3 className="font-bold text-slate-900">{unit.unitLabel}</h3>
                  <p className="text-xs text-slate-600">{unit.topicEs}</p>
                </div>
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-700">Frases clave del cole:</div>
                  {unit.structures.map((st) => (
                    <button
                      key={st}
                      onClick={() => void speakPhrase(st, 'en-US')}
                      className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-[#EAE2D0] hover:border-sky-400 text-xs font-medium text-slate-800 cursor-pointer text-left"
                    >
                      <span>{st}</span>
                      <Volume2 className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {unit.keyWords.map((w) => (
                    <button
                      key={w}
                      onClick={() => void speakPhrase(w, 'en-US')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-900 text-xs font-medium cursor-pointer"
                    >
                      <Volume2 className="w-3 h-3" />
                      {w}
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
