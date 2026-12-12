import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Coins, PiggyBank, ShoppingBag, Sparkles, Sprout, TrendingUp, Volume2 } from 'lucide-react';
import { ChildProfile } from '../types';
import { AnimatedAvatar } from './AnimatedAvatar';
import { FireworksCelebration } from './FireworksCelebration';
import { playCelebrationSound, playCoinSound, playRetrySound, playTapSound, speakCheerPraise, speakPhrase } from '../utils/soundFx';

interface MoneyLabProps {
  child: ChildProfile;
  onUpdateCoins: (patch: {
    walletCoins: number;
    savingsCoins: number;
    investedCoins: number;
    starsDelta?: number;
  }) => void;
  onLaunchMoneyQuiz: () => void;
  onExit: () => void;
}

interface InvestmentOption {
  id: string;
  title: string;
  emoji: string;
  cost: number;
  payout: number;
  lessonEs: string;
}

const INVESTMENTS: InvestmentOption[] = [
  {
    id: 'lemonade',
    title: 'Puesto de Limonada',
    emoji: '🍋',
    cost: 4,
    payout: 6,
    lessonEs: 'Compras limones hoy por 4 monedas, preparas vasos frescos y ganas 6 monedas.',
  },
  {
    id: 'strawberries',
    title: 'Huerto de Fresas',
    emoji: '🍓',
    cost: 6,
    payout: 9,
    lessonEs: 'Plantas semillas con paciencia y recoges cestitas de fresas con 3 monedas extra de ganancia.',
  },
  {
    id: 'rockets',
    title: 'Taller de Cohetes',
    emoji: '🚀',
    cost: 8,
    payout: 12,
    lessonEs: 'Construyes cohetes de papel y madera para vender en el barrio. ¡Gran beneficio!',
  },
];

const SHOP_ITEMS = [
  {
    id: 'snack-coupon',
    title: 'Elegir la merienda de hoy',
    emoji: '🍓',
    cost: 6,
    kind: 'Deseo divertido',
    desc: 'Un vale familiar para elegir tu fruta o merienda favorita.',
  },
  {
    id: 'story-night',
    title: 'Elegir cuento antes de dormir',
    emoji: '📖',
    cost: 8,
    kind: 'Experiencia en familia',
    desc: 'Tú eliges el libro o cuento especial de esta noche con mamá o papá.',
  },
  {
    id: 'big-goal-park',
    title: 'Meta Grande: Paseo o Juego en Familia',
    emoji: '🎡',
    cost: 20,
    kind: 'Meta de Ahorro',
    desc: 'Solo se consigue ahorrando varios días sin gastarlo todo antes.',
  },
];

export const MoneyLab: React.FC<MoneyLabProps> = ({
  child,
  onUpdateCoins,
  onLaunchMoneyQuiz,
  onExit,
}) => {
  const [fireworksTrigger, setFireworksTrigger] = useState(0);
  const [message, setMessage] = useState<string>(
    '¡Bienvenido a tu Banco de Explorador! Aquí aprendes a repartir tus monedas entre Ahorrar, Invertir y Comprar.',
  );
  const [growingId, setGrowingId] = useState<string | null>(null);
  const [earnedTaskToday, setEarnedTaskToday] = useState<string[]>([]);

  const handleEarnTask = (taskId: string, title: string, reward: number) => {
    if (earnedTaskToday.includes(taskId)) return;
    playCoinSound();
    setEarnedTaskToday((prev) => [...prev, taskId]);
    const nextWallet = child.walletCoins + reward;
    onUpdateCoins({
      walletCoins: nextWallet,
      savingsCoins: child.savingsCoins,
      investedCoins: child.investedCoins,
    });
    const msg = `¡Ganaste +${reward} monedas por "${title}"! Ahora decide cuánto ahorrar y cuánto invertir.`;
    setMessage(msg);
    void speakPhrase(msg, 'es-ES');
  };

  const handleMoveToSavings = (amount: number) => {
    if (child.walletCoins < amount) {
      playRetrySound();
      setMessage('No pasa nada, necesitas más monedas en tu monedero para pasarlas a tu hucha.');
      return;
    }
    playCoinSound();
    onUpdateCoins({
      walletCoins: child.walletCoins - amount,
      savingsCoins: child.savingsCoins + amount,
      investedCoins: child.investedCoins,
    });
    setMessage(`¡Genial! Guardaste ${amount} monedas en tu Hucha de Ahorro para metas grandes.`);
  };

  const handleInvest = (inv: InvestmentOption) => {
    if (growingId) return;
    if (child.walletCoins < inv.cost) {
      playRetrySound();
      const msg = `No pasa nada, necesitas ${inv.cost} monedas en tu monedero para empezar "${inv.title}".`;
      setMessage(msg);
      void speakPhrase(msg, 'es-ES');
      return;
    }

    playTapSound();
    setGrowingId(inv.id);
    const afterSpendWallet = child.walletCoins - inv.cost;
    const afterInvest = child.investedCoins + inv.cost;
    onUpdateCoins({
      walletCoins: afterSpendWallet,
      savingsCoins: child.savingsCoins,
      investedCoins: afterInvest,
    });
    setMessage(`Invirtiendo ${inv.cost} monedas en ${inv.title}... ¡Paciencia de inversor!`);

    window.setTimeout(() => {
      playCelebrationSound();
      setFireworksTrigger((k) => k + 1);
      setGrowingId(null);
      onUpdateCoins({
        walletCoins: afterSpendWallet + inv.payout,
        savingsCoins: child.savingsCoins,
        investedCoins: Math.max(0, afterInvest - inv.cost),
        starsDelta: 3,
      });
      const profit = inv.payout - inv.cost;
      const winMsg = `¡Tu inversión en ${inv.title} creció! Recuperaste tus ${inv.cost} monedas y ganaste +${profit} monedas extra.`;
      setMessage(winMsg);
      speakCheerPraise(child.name);
    }, 1800);
  };

  const handleBuyGoal = (item: (typeof SHOP_ITEMS)[number], fromSavings: boolean) => {
    const sourceCoins = fromSavings ? child.savingsCoins : child.walletCoins;
    if (sourceCoins < item.cost) {
      playRetrySound();
      const msg = `No pasa nada, te faltan ${item.cost - sourceCoins} monedas para "${item.title}". ¡Sigue ahorrando o jugando!`;
      setMessage(msg);
      void speakPhrase(msg, 'es-ES');
      return;
    }

    playCelebrationSound();
    setFireworksTrigger((k) => k + 1);
    onUpdateCoins({
      walletCoins: fromSavings ? child.walletCoins : child.walletCoins - item.cost,
      savingsCoins: fromSavings ? child.savingsCoins - item.cost : child.savingsCoins,
      investedCoins: child.investedCoins,
      starsDelta: 4,
    });
    const msg = `¡Felicidades! Conseguiste "${item.title}". ¡Ahorrar con propósito funciona!`;
    setMessage(msg);
    void speakPhrase(msg, 'es-ES');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <FireworksCelebration triggerKey={fireworksTrigger} intense />

      <div className="flex flex-wrap items-center justify-between gap-4">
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

        <button
          onClick={onLaunchMoneyQuiz}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm cursor-pointer whitespace-nowrap"
        >
          <Sparkles className="w-4 h-4" />
          Jugar retos de Finanzas
        </button>
      </div>

      {/* 3 Visual Money Jars Header */}
      <div className="bg-white border border-[#EAE2D0] rounded-3xl p-6 md:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <AnimatedAvatar avatarId={child.avatarId} color={child.avatarColor} mood="happy" size="lg" />
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900">
                Banco y Pequeños Inversores de {child.name}
              </h1>
              <p className="text-sm text-slate-600">
                Aprende en la vida real: gana con tu esfuerzo, ahorra una parte, invierte para crecer y gasta con cabeza.
              </p>
            </div>
          </div>

          <button
            onClick={() => void speakPhrase(message, 'es-ES')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F7F3EA] hover:bg-[#EFE8D8] text-slate-800 text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Volume2 className="w-4 h-4 text-amber-600" />
            Escuchar consejo
          </button>
        </div>

        <div className="bg-[#FFFBEB] border border-amber-200 rounded-2xl p-4 text-sm font-semibold text-amber-950">
          {message}
        </div>

        {/* The 3 Jars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div
            whileHover={{ y: -3 }}
            className="bg-[#FFFDF7] border border-[#EAE2D0] rounded-2xl p-5 flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                  <Coins className="w-5 h-5" />
                </span>
                <div>
                  <div className="font-bold text-slate-900">Monedero Libre</div>
                  <div className="text-xs text-slate-500">Para repartir o usar</div>
                </div>
              </div>
              <div className="text-2xl font-extrabold font-mono-num text-amber-600">
                {child.walletCoins} 🪙
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleMoveToSavings(2)}
                className="flex-1 py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold cursor-pointer"
              >
                Ahorrar +2 🪙
              </button>
              <button
                onClick={() => handleMoveToSavings(5)}
                className="flex-1 py-2 px-3 rounded-xl bg-[#F7F3EA] hover:bg-[#EFE8D8] text-slate-800 text-xs font-semibold cursor-pointer"
              >
                Ahorrar +5 🪙
              </button>
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -3 }}
            className="bg-[#F0F9FF] border border-sky-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center">
                  <PiggyBank className="w-5 h-5" />
                </span>
                <div>
                  <div className="font-bold text-slate-900">Hucha de Ahorro</div>
                  <div className="text-xs text-slate-600">Para metas grandes</div>
                </div>
              </div>
              <div className="text-2xl font-extrabold font-mono-num text-sky-700">
                {child.savingsCoins} 🐷
              </div>
            </div>
            <div className="text-xs text-sky-900">
              Cada moneda aquí te acerca a premios grandes sin gastarlo todo hoy.
            </div>
          </motion.div>

          <motion.div
            whileHover={{ y: -3 }}
            className="bg-[#ECFDF5] border border-emerald-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </span>
                <div>
                  <div className="font-bold text-slate-900">Hucha Inversora</div>
                  <div className="text-xs text-slate-600">Monedas trabajando</div>
                </div>
              </div>
              <div className="text-2xl font-extrabold font-mono-num text-emerald-700">
                {child.investedCoins} 🌱
              </div>
            </div>
            <div className="text-xs text-emerald-900">
              Invertir es poner monedas en un proyecto para que den frutos extra.
            </div>
          </motion.div>
        </div>
      </div>

      {/* Earn + Invest + Spend Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 1. Earn Coins */}
        <div className="bg-white border border-[#EAE2D0] rounded-3xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900">1. Gana monedas con esfuerzo</h2>
          <p className="text-xs text-slate-600">
            El dinero no aparece solo: se gana ayudando, creando o aprendiendo.
          </p>
          <div className="space-y-3">
            {[
              { id: 't1', title: 'Recoger mis juguetes', reward: 3, emoji: '🧸' },
              { id: 't2', title: 'Ayudar a poner la mesa', reward: 4, emoji: '🍽️' },
              { id: 't3', title: 'Leer 10 minutos hoy', reward: 5, emoji: '📚' },
            ].map((task) => {
              const done = earnedTaskToday.includes(task.id);
              return (
                <button
                  key={task.id}
                  onClick={() => handleEarnTask(task.id, task.title, task.reward)}
                  disabled={done}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                    done
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900 opacity-75'
                      : 'bg-[#FFFDF7] border-[#EAE2D0] hover:border-amber-400 text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{task.emoji}</span>
                    <span className="text-sm font-semibold">{task.title}</span>
                  </div>
                  <span className="text-xs font-mono-num font-bold text-amber-700 shrink-0">
                    {done ? 'Hecho ✓' : `+${task.reward} 🪙`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Mini-Investor Workshop */}
        <div className="bg-white border border-[#EAE2D0] rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Sprout className="w-5 h-5 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900">2. Pequeño Inversor</h2>
          </div>
          <p className="text-xs text-slate-600">
            Usa monedas de tu monedero para lanzar un mini-proyecto y recoger ganancias.
          </p>
          <div className="space-y-3">
            {INVESTMENTS.map((inv) => {
              const isGrowing = growingId === inv.id;
              return (
                <div key={inv.id} className="bg-[#FFFDF7] border border-[#EAE2D0] rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                      <span className="text-2xl">{inv.emoji}</span>
                      <span>{inv.title}</span>
                    </div>
                    <span className="text-xs font-mono-num font-bold text-emerald-700">
                      {inv.cost} 🪙 → {inv.payout} 🪙
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{inv.lessonEs}</p>
                  <button
                    onClick={() => handleInvest(inv)}
                    disabled={Boolean(growingId)}
                    className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-semibold cursor-pointer"
                  >
                    {isGrowing ? 'Creciendo inversión...' : `Invertir ${inv.cost} monedas`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Smart Spending & Goals */}
        <div className="bg-white border border-[#EAE2D0] rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-sky-600" />
            <h2 className="text-lg font-bold text-slate-900">3. Metas y Compras</h2>
          </div>
          <p className="text-xs text-slate-600">
            Decide cuándo gastar del monedero y cuándo usar tu Hucha de Ahorro para algo grande.
          </p>
          <div className="space-y-3">
            {SHOP_ITEMS.map((item) => {
              const useSavings = item.cost >= 15;
              return (
                <div key={item.id} className="bg-[#FFFDF7] border border-[#EAE2D0] rounded-2xl p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                      <span className="text-2xl">{item.emoji}</span>
                      <span>{item.title}</span>
                    </div>
                    <span className="text-xs font-mono-num font-bold text-sky-700">{item.cost} 🪙</span>
                  </div>
                  <p className="text-xs text-slate-600">{item.desc}</p>
                  <button
                    onClick={() => handleBuyGoal(item, useSavings)}
                    className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    {useSavings ? `Canjear con Ahorros (${item.cost} 🐷)` : `Comprar (${item.cost} 🪙)`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
