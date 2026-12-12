import React, { useState } from 'react';
import { ArrowLeft, Compass, Leaf, Orbit, Sparkles, Volume2 } from 'lucide-react';
import { ChildProfile } from '../types';
import { playCorrectSound, playTapSound, speakPhrase } from '../utils/soundFx';

interface UniverseScienceLabProps {
  child: ChildProfile;
  onLaunchQuiz: () => void;
  onExit: () => void;
}

interface PlanetInfo {
  id: string;
  nameEs: string;
  nameEn: string;
  emoji: string;
  color: string;
  gravityFactor: number;
  distanceAu: string;
  curiosity5: string;
  curiosity7: string;
}

const PLANETS: PlanetInfo[] = [
  {
    id: 'mercury',
    nameEs: 'Mercurio',
    nameEn: 'Mercury',
    emoji: '🪨',
    color: '#94A3B8',
    gravityFactor: 0.38,
    distanceAu: 'Muy cerca del Sol',
    curiosity5: 'Es el planeta más pequeñito y rápido alrededor del Sol.',
    curiosity7: 'Un año en Mercurio dura solo 88 días terrestres porque gira rapidísimo cerca del Sol.',
  },
  {
    id: 'earth',
    nameEs: 'La Tierra',
    nameEn: 'Earth',
    emoji: '🌍',
    color: '#0EA5E9',
    gravityFactor: 1.0,
    distanceAu: 'Distancia ideal para la vida',
    curiosity5: 'Nuestro hogar azul lleno de océanos, bosques, ríos y animales.',
    curiosity7: 'Es el único planeta conocido con agua líquida abundante en su superficie y atmósfera protectora.',
  },
  {
    id: 'mars',
    nameEs: 'Marte',
    nameEn: 'Mars',
    emoji: '🔴',
    color: '#EF4444',
    gravityFactor: 0.38,
    distanceAu: 'El Planeta Rojo',
    curiosity5: 'Su tierra roja parece polvo oxidado y allí saltamos casi tres veces más alto.',
    curiosity7: 'Tiene el volcán más alto del Sistema Solar (el Monte Olimpo), tres veces más alto que el Everest.',
  },
  {
    id: 'saturn',
    nameEs: 'Saturno',
    nameEn: 'Saturn',
    emoji: '🪐',
    color: '#F59E0B',
    gravityFactor: 1.07,
    distanceAu: 'Gigante de anillos',
    curiosity5: 'Lleva unos anillos brillantes preciosos hechos de trocitos de hielo.',
    curiosity7: 'Es tan ligero en comparación con su tamaño gigante que, si hubiera una bañera cósmica enorme, ¡flotaría en agua!',
  },
];

const NATURE_STAGES = [
  {
    step: 1,
    titleEs: 'Huevo sobre la hoja',
    english: 'A tiny egg on a green leaf',
    emoji: '🥚',
    fact: 'Todo empieza con un diminuto huevo escondido bajo una hoja verde para protegerlo del viento.',
  },
  {
    step: 2,
    titleEs: 'La oruga glotona',
    english: 'The hungry caterpillar eats leaves',
    emoji: '🐛',
    fact: 'Al nacer, la oruga come hojas verdes y frutas sin parar para crecer fuerte y llenar su energía.',
  },
  {
    step: 3,
    titleEs: 'Capullo o crisálida',
    english: 'A safe chrysalis on the tree',
    emoji: '🫛',
    fact: 'Cuando está lista, se cuelga de una ramita y construye una casita mágica donde se transforma.',
  },
  {
    step: 4,
    titleEs: '¡Mariposa voladora!',
    english: 'A beautiful butterfly can fly!',
    emoji: '🦋',
    fact: 'Sale con alas coloridas que ayudan a llevar polen de flor en flor por todo el bosque.',
  },
];

export const UniverseScienceLab: React.FC<UniverseScienceLabProps> = ({
  child,
  onLaunchQuiz,
  onExit,
}) => {
  const [labTab, setLabTab] = useState<'universe' | 'nature'>('universe');
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetInfo>(PLANETS[1]);
  const [earthWeightKg, setEarthWeightKg] = useState<number>(child.age <= 5 ? 18 : 24);
  const [natureStageIdx, setNatureStageIdx] = useState(0);

  const planetWeight = (earthWeightKg * selectedPlanet.gravityFactor).toFixed(1);
  const currentStage = NATURE_STAGES[natureStageIdx];

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          onClick={() => {
            playTapSound();
            onExit();
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#EAE2D0] text-slate-700 hover:bg-[#F7F3EA] font-medium cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al mapa
        </button>

        <div className="flex items-center gap-1 p-1 bg-[#EFE8D8] rounded-xl">
          <button
            onClick={() => {
              playTapSound();
              setLabTab('universe');
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              labTab === 'universe' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Orbit className="w-4 h-4 text-sky-600" />
            Explorador Espacial
          </button>
          <button
            onClick={() => {
              playTapSound();
              setLabTab('nature');
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              labTab === 'nature' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Leaf className="w-4 h-4 text-emerald-600" />
            Naturaleza Viva
          </button>
        </div>

        <button
          onClick={onLaunchQuiz}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
        >
          <Sparkles className="w-4 h-4" />
          Jugar preguntas de Ciencia
        </button>
      </div>

      {labTab === 'universe' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Interactive Stage */}
          <div className="lg:col-span-7 bg-[#0F172A] text-white rounded-3xl p-6 md:p-8 flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-center justify-between gap-4 z-10">
              <div>
                <div className="text-xs font-medium text-sky-300">Simulador del Sistema Solar</div>
                <h2 className="text-2xl font-bold text-white">Toca un planeta para explorarlo</h2>
              </div>
              <Compass className="w-6 h-6 text-amber-400" />
            </div>

            {/* Visual Orbital Ring Stage */}
            <div className="my-8 flex items-center justify-around gap-3 flex-wrap z-10">
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 rounded-full bg-amber-400 shadow-[0_0_32px_rgba(251,191,36,0.6)] flex items-center justify-center text-3xl">
                  ☀️
                </div>
                <span className="text-xs text-amber-200 mt-2 font-medium">Sol</span>
              </div>

              {PLANETS.map((p) => {
                const active = selectedPlanet.id === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => {
                      playCorrectSound();
                      setSelectedPlanet(p);
                    }}
                    className={`flex flex-col items-center p-3 rounded-2xl transition-all cursor-pointer ${
                      active
                        ? 'bg-white/15 ring-2 ring-amber-400 scale-105'
                        : 'bg-white/5 hover:bg-white/10 opacity-85'
                    }`}
                  >
                    <span className="text-4xl leading-none">{p.emoji}</span>
                    <span className="text-xs font-semibold text-white mt-2">{p.nameEs}</span>
                  </button>
                );
              })}
            </div>

            <div className="bg-white/10 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 z-10">
              <div>
                <div className="text-xs text-sky-200">Nombre en inglés</div>
                <div className="text-lg font-bold text-white">{selectedPlanet.nameEn}</div>
              </div>
              <button
                onClick={() => void speakPhrase(selectedPlanet.nameEn, 'en-US')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-sm font-semibold cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                Escuchar en inglés
              </button>
            </div>
          </div>

          {/* Right Control & Curiosity Deck */}
          <div className="lg:col-span-5 bg-white border border-[#EAE2D0] rounded-3xl p-6 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-4xl">{selectedPlanet.emoji}</span>
                <div>
                  <h3 className="text-2xl font-bold text-slate-900">{selectedPlanet.nameEs}</h3>
                  <div className="text-xs text-slate-500">{selectedPlanet.distanceAu}</div>
                </div>
              </div>

              <div className="bg-[#FFFBEB] border border-amber-200 rounded-2xl p-4 mb-5">
                <div className="text-xs font-bold text-amber-900 mb-1">
                  ¿Sabías que...? ({child.age} años)
                </div>
                <p className="text-sm text-slate-800 leading-relaxed">
                  {child.age <= 5 ? selectedPlanet.curiosity5 : selectedPlanet.curiosity7}
                </p>
              </div>

              <div className="bg-[#F7F3EA] rounded-2xl p-4">
                <label className="block text-sm font-semibold text-slate-900 mb-2">
                  Tu peso en la Tierra: <span className="font-mono-num text-sky-700">{earthWeightKg} kg</span>
                </label>
                <input
                  type="range"
                  min={12}
                  max={45}
                  value={earthWeightKg}
                  onChange={(e) => setEarthWeightKg(Number(e.target.value))}
                  className="w-full accent-sky-600 cursor-pointer"
                />
                <div className="mt-3 pt-3 border-t border-[#EAE2D0] flex items-center justify-between">
                  <span className="text-sm text-slate-600">En {selectedPlanet.nameEs} pesarías:</span>
                  <span className="text-xl font-bold font-mono-num text-slate-900">{planetWeight} kg</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => void speakPhrase(child.age <= 5 ? selectedPlanet.curiosity5 : selectedPlanet.curiosity7, 'es-ES')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#F7F3EA] hover:bg-[#EFE8D8] text-slate-800 font-semibold text-sm cursor-pointer"
            >
              <Volume2 className="w-4 h-4 text-sky-600" />
              Escuchar dato curioso
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#EAE2D0] rounded-3xl p-6 md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <div className="text-xs font-medium text-emerald-700">Experimento Interactivo · Conectado con Unidad 3</div>
              <h2 className="text-2xl font-bold text-slate-900">El viaje de la oruga hasta convertirse en mariposa</h2>
            </div>
            <div className="text-sm font-mono-num font-semibold text-slate-600">
              Paso {currentStage.step} de {NATURE_STAGES.length}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            {NATURE_STAGES.map((st, idx) => (
              <button
                key={st.step}
                onClick={() => {
                  playCorrectSound();
                  setNatureStageIdx(idx);
                }}
                className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  natureStageIdx === idx
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                    : 'bg-[#FFFDF7] border-[#EAE2D0] hover:border-emerald-300 text-slate-700'
                }`}
              >
                <div className="text-3xl mb-2">{st.emoji}</div>
                <div className="text-xs font-medium text-slate-500">Fase {st.step}</div>
                <div className="font-bold text-sm">{st.titleEs}</div>
              </button>
            ))}
          </div>

          <div className="bg-[#ECFDF5] border border-emerald-200 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-20 h-20 rounded-2xl bg-white border border-emerald-200 flex items-center justify-center text-5xl shrink-0">
                {currentStage.emoji}
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-1">{currentStage.titleEs}</h3>
                <p className="text-sm text-slate-700 mb-2 max-w-xl">{currentStage.fact}</p>
                <div className="text-xs font-semibold text-emerald-800">
                  En inglés: "{currentStage.english}"
                </div>
              </div>
            </div>
            <button
              onClick={() => void speakPhrase(currentStage.english, 'en-US')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4" />
              Escuchar en inglés
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
