import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  BookOpen,
  Clock,
  Coins,
  Lock,
  LogOut,
  Mic,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';
import {
  AvatarId,
  ChildProfile,
  CustomActivity,
  FamilyProfile,
  ProgressLog,
  SubjectId,
} from './types';
import { INTERACTIVE_STORIES, SUBJECTS } from './data/curriculum';
import { AVATAR_OPTIONS, AnimatedAvatar, STICKER_CATALOG } from './components/AnimatedAvatar';
import { GamePlayArena } from './components/GamePlayArena';
import { InteractiveStoryReader } from './components/InteractiveStoryReader';
import { UniverseScienceLab } from './components/UniverseScienceLab';
import { ParentDashboard } from './components/ParentDashboard';
import { PronunciationStudio } from './components/PronunciationStudio';
import { MoneyLab } from './components/MoneyLab';
import { ErrorBoundary } from './components/ErrorBoundary';
import { isSoundFxEnabled, playCelebrationSound, playTapSound, setSoundFxEnabled } from './utils/soundFx';

type ViewMode =
  | 'adventures'
  | 'pronunciation'
  | 'stories'
  | 'money'
  | 'universe'
  | 'avatar'
  | 'play_subject'
  | 'play_story'
  | 'play_custom'
  | 'parent';

function todayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

const DEFAULT_CHILDREN: Omit<ChildProfile, 'ownerId'>[] = [
  {
    id: 'child-5yo',
    name: 'Sofía',
    age: 5,
    level: 'infantil-5',
    avatarId: 'fox',
    avatarColor: '#F97316',
    stars: 12,
    walletCoins: 8,
    savingsCoins: 4,
    investedCoins: 2,
    streakDays: 3,
    dailyLimitMinutes: 30,
    minutesUsedToday: 4,
    lastActiveDate: todayDateString(),
    unlockedStickers: ['crown-stars'],
    masteredTopics: ['Colores y Animales'],
  },
  {
    id: 'child-7yo',
    name: 'Mateo',
    age: 7,
    level: 'primaria-7',
    avatarId: 'owl',
    avatarColor: '#0EA5E9',
    stars: 24,
    walletCoins: 12,
    savingsCoins: 6,
    investedCoins: 4,
    streakDays: 5,
    dailyLimitMinutes: 40,
    minutesUsedToday: 6,
    lastActiveDate: todayDateString(),
    unlockedStickers: ['crown-stars', 'rocket-badge'],
    masteredTopics: ['Sistema Solar'],
  },
];

const LOCAL_STORAGE_KEY = 'mundo_curioso_guest_state_v2';

interface GuestState {
  family: FamilyProfile;
  childrenList: ChildProfile[];
  progressLogs: ProgressLog[];
  customActivities: CustomActivity[];
}

function createInitialGuestState(): GuestState {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as GuestState;
      if (parsed.childrenList?.length > 0) {
        const today = todayDateString();
        parsed.childrenList = parsed.childrenList.map((c) => ({
          ...c,
          walletCoins: c.walletCoins ?? 8,
          savingsCoins: c.savingsCoins ?? 4,
          investedCoins: c.investedCoins ?? 2,
          minutesUsedToday: c.lastActiveDate === today ? c.minutesUsedToday : 0,
          lastActiveDate: today,
        }));
        return parsed;
      }
    }
  } catch {
    // ignore corrupted storage
  }
  return {
    family: {
      ownerId: 'local-family',
      parentName: 'Familia',
      parentEmail: '',
      parentPin: '1234',
      preferredUiLanguage: 'es',
    },
    childrenList: DEFAULT_CHILDREN.map((c) => ({ ...c, ownerId: 'local-family' })),
    progressLogs: [],
    customActivities: [],
  };
}

function MundoCuriosoApp() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [guestMode, setGuestMode] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [family, setFamily] = useState<FamilyProfile>(() => createInitialGuestState().family);
  const [childrenList, setChildrenList] = useState<ChildProfile[]>(
    () => createInitialGuestState().childrenList,
  );
  const [progressLogs, setProgressLogs] = useState<ProgressLog[]>(
    () => createInitialGuestState().progressLogs,
  );
  const [customActivities, setCustomActivities] = useState<CustomActivity[]>(
    () => createInitialGuestState().customActivities,
  );

  const [activeChildId, setActiveChildId] = useState<string>('child-5yo');
  const [view, setView] = useState<ViewMode>('adventures');
  const [activeSubject, setActiveSubject] = useState<SubjectId>('english');
  const [pronunciationLang, setPronunciationLang] = useState<'english' | 'french' | 'german' | 'chinese'>('english');
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [activeCustomId, setActiveCustomId] = useState<string | null>(null);
  const [soundOn, setSoundOn] = useState(true);
  const [unlockPinPrompt, setUnlockPinPrompt] = useState('');

  useEffect(() => {
    if (!user && guestMode) {
      try {
        localStorage.setItem(
          LOCAL_STORAGE_KEY,
          JSON.stringify({ family, childrenList, progressLogs, customActivities }),
        );
      } catch {
        // ignore storage quota
      }
    }
  }, [user, guestMode, family, childrenList, progressLogs, customActivities]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;
    let cancelled = false;

    async function loadFamilyData(uid: string, currentUser: User) {
      setIsSyncing(true);
      const familyPath = `families/${uid}`;
      try {
        const familyRef = doc(db, 'families', uid);
        const familySnap = await getDoc(familyRef);

        if (!familySnap.exists()) {
          const initialFamily: FamilyProfile = {
            ownerId: uid,
            parentName: currentUser.displayName || 'Mamá / Papá',
            parentEmail: currentUser.email || 'familia@mundocurioso.app',
            parentPin: '1234',
            preferredUiLanguage: 'es',
          };
          await setDoc(familyRef, {
            ...initialFamily,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });

          const seededChildren: ChildProfile[] = [];
          for (const ch of DEFAULT_CHILDREN) {
            const childRef = doc(db, 'families', uid, 'children', ch.id);
            await setDoc(childRef, {
              ...ch,
              ownerId: uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
            seededChildren.push({ ...ch, ownerId: uid });
          }

          if (!cancelled) {
            setFamily(initialFamily);
            setChildrenList(seededChildren);
            setActiveChildId(seededChildren[0].id);
            setProgressLogs([]);
            setCustomActivities([]);
          }
        } else {
          const fData = familySnap.data();
          const loadedFamily: FamilyProfile = {
            ownerId: uid,
            parentName: String(fData.parentName || 'Mamá / Papá'),
            parentEmail: String(fData.parentEmail || ''),
            parentPin: String(fData.parentPin || '1234'),
            preferredUiLanguage: fData.preferredUiLanguage === 'en' ? 'en' : 'es',
          };

          const childrenSnap = await getDocs(
            query(collection(db, 'families', uid, 'children'), limit(10)),
          );
          const today = todayDateString();
          const loadedChildren: ChildProfile[] = childrenSnap.docs.map((d) => {
            const data = d.data();
            const isToday = data.lastActiveDate === today;
            return {
              id: d.id,
              ownerId: uid,
              name: String(data.name || 'Peque'),
              age: Number(data.age || 5),
              level: data.level === 'primaria-7' ? 'primaria-7' : 'infantil-5',
              avatarId: (data.avatarId as AvatarId) || 'fox',
              avatarColor: String(data.avatarColor || '#F97316'),
              stars: Number(data.stars || 0),
              walletCoins: Number(data.walletCoins ?? 8),
              savingsCoins: Number(data.savingsCoins ?? 4),
              investedCoins: Number(data.investedCoins ?? 2),
              streakDays: Number(data.streakDays || 1),
              dailyLimitMinutes: Number(data.dailyLimitMinutes || 30),
              minutesUsedToday: isToday ? Number(data.minutesUsedToday || 0) : 0,
              lastActiveDate: today,
              unlockedStickers: Array.isArray(data.unlockedStickers)
                ? data.unlockedStickers.map(String)
                : ['crown-stars'],
              masteredTopics: Array.isArray(data.masteredTopics)
                ? data.masteredTopics.map(String)
                : [],
            };
          });

          const logsSnap = await getDocs(
            query(
              collection(db, 'families', uid, 'progressLogs'),
              orderBy('completedAt', 'desc'),
              limit(30),
            ),
          );
          const loadedLogs: ProgressLog[] = logsSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              ownerId: uid,
              childId: String(data.childId),
              subject: data.subject as SubjectId,
              activityTitle: String(data.activityTitle),
              score: Number(data.score || 100),
              starsEarned: Number(data.starsEarned || 0),
              durationSeconds: Number(data.durationSeconds || 30),
              completedAtIso: new Date().toISOString(),
            };
          });

          const customSnap = await getDocs(
            query(
              collection(db, 'families', uid, 'customActivities'),
              orderBy('createdAt', 'desc'),
              limit(20),
            ),
          );
          const loadedCustom: CustomActivity[] = customSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              ownerId: uid,
              childId: String(data.childId),
              createdByVoice: Boolean(data.createdByVoice),
              voiceTranscript: String(data.voiceTranscript || ''),
              title: String(data.title),
              subject: data.subject as SubjectId,
              kind: data.kind === 'quiz_adventure' ? 'quiz_adventure' : 'story',
              summary: String(data.summary || ''),
              items: Array.isArray(data.items) ? data.items : [],
              createdAtIso: new Date().toISOString(),
            };
          });

          if (!cancelled) {
            setFamily(loadedFamily);
            if (loadedChildren.length > 0) {
              setChildrenList(loadedChildren);
              setActiveChildId(loadedChildren[0].id);
            }
            setProgressLogs(loadedLogs);
            setCustomActivities(loadedCustom);
          }
        }
      } catch (err) {
        if (!cancelled) {
          handleFirestoreError(err, OperationType.GET, familyPath);
        }
      } finally {
        if (!cancelled) setIsSyncing(false);
      }
    }

    void loadFamilyData(user.uid, user);
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const activeChild = childrenList.find((c) => c.id === activeChildId) || childrenList[0];

  useEffect(() => {
    if ((!user && !guestMode) || view === 'parent' || !activeChild) return;
    const timer = window.setInterval(() => {
      const nextMinutes = activeChild.minutesUsedToday + 1;
      const today = todayDateString();
      setChildrenList((prev) =>
        prev.map((c) =>
          c.id === activeChild.id ? { ...c, minutesUsedToday: nextMinutes, lastActiveDate: today } : c,
        ),
      );
      if (user) {
        const childRef = doc(db, 'families', user.uid, 'children', activeChild.id);
        void updateDoc(childRef, {
          minutesUsedToday: nextMinutes,
          lastActiveDate: today,
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, childRef.path));
      }
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [user, guestMode, view, activeChild]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      setGuestMode(false);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'No se pudo iniciar sesión con Google.');
    }
  };

  const handleSignOut = async () => {
    if (user) {
      await signOut(auth);
    }
    setGuestMode(false);
    setView('adventures');
  };

  const handleUpdateFamilyPin = (pin: string) => {
    setFamily((prev) => ({ ...prev, parentPin: pin }));
    if (user) {
      const famRef = doc(db, 'families', user.uid);
      void updateDoc(famRef, {
        parentPin: pin,
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, famRef.path));
    }
  };

  const handleUpdateChildSettings = (childId: string, patch: Partial<ChildProfile>) => {
    setChildrenList((prev) => prev.map((c) => (c.id === childId ? { ...c, ...patch } : c)));
    if (user) {
      const childRef = doc(db, 'families', user.uid, 'children', childId);
      const allowedUpdate: Record<string, unknown> = { updatedAt: serverTimestamp() };
      const keys: (keyof ChildProfile)[] = [
        'name',
        'age',
        'level',
        'avatarId',
        'avatarColor',
        'dailyLimitMinutes',
        'minutesUsedToday',
        'lastActiveDate',
      ];
      keys.forEach((k) => {
        if (patch[k] !== undefined) allowedUpdate[k] = patch[k];
      });
      void updateDoc(childRef, allowedUpdate).catch((err) =>
        handleFirestoreError(err, OperationType.UPDATE, childRef.path),
      );
    }
  };

  const handleUpdateCoins = (patch: {
    walletCoins: number;
    savingsCoins: number;
    investedCoins: number;
    starsDelta?: number;
  }) => {
    if (!activeChild) return;
    const nextStars = activeChild.stars + (patch.starsDelta || 0);
    setChildrenList((prev) =>
      prev.map((c) =>
        c.id === activeChild.id
          ? {
              ...c,
              walletCoins: patch.walletCoins,
              savingsCoins: patch.savingsCoins,
              investedCoins: patch.investedCoins,
              stars: nextStars,
            }
          : c,
      ),
    );
    if (user) {
      const childRef = doc(db, 'families', user.uid, 'children', activeChild.id);
      void updateDoc(childRef, {
        walletCoins: patch.walletCoins,
        savingsCoins: patch.savingsCoins,
        investedCoins: patch.investedCoins,
        stars: nextStars,
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, childRef.path));
    }
  };

  const handleCompleteActivity = (result: {
    subject: SubjectId;
    activityTitle: string;
    score: number;
    starsEarned: number;
    coinsEarned?: number;
    durationSeconds: number;
    unlockedStickerId?: string;
    masteredTopic?: string;
  }) => {
    if (!activeChild) return;
    const today = todayDateString();
    const nextStars = activeChild.stars + result.starsEarned;
    const nextCoins = activeChild.walletCoins + (result.coinsEarned ?? 3);
    const nextStickers =
      result.unlockedStickerId && !activeChild.unlockedStickers.includes(result.unlockedStickerId)
        ? [...activeChild.unlockedStickers, result.unlockedStickerId].slice(0, 40)
        : activeChild.unlockedStickers;
    const nextTopics =
      result.masteredTopic && !activeChild.masteredTopics.includes(result.masteredTopic)
        ? [...activeChild.masteredTopics, result.masteredTopic].slice(0, 80)
        : activeChild.masteredTopics;

    setChildrenList((prev) =>
      prev.map((c) =>
        c.id === activeChild.id
          ? {
              ...c,
              stars: nextStars,
              walletCoins: nextCoins,
              unlockedStickers: nextStickers,
              masteredTopics: nextTopics,
              lastActiveDate: today,
            }
          : c,
      ),
    );

    const logId = `log-${Date.now()}`;
    const newLog: ProgressLog = {
      id: logId,
      ownerId: user?.uid || 'local-family',
      childId: activeChild.id,
      subject: result.subject,
      activityTitle: result.activityTitle,
      score: result.score,
      starsEarned: result.starsEarned,
      durationSeconds: result.durationSeconds,
      completedAtIso: new Date().toISOString(),
    };
    setProgressLogs((prev) => [newLog, ...prev]);

    if (user) {
      const childRef = doc(db, 'families', user.uid, 'children', activeChild.id);
      void updateDoc(childRef, {
        stars: nextStars,
        walletCoins: nextCoins,
        unlockedStickers: nextStickers,
        masteredTopics: nextTopics,
        lastActiveDate: today,
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, childRef.path));

      const logRef = doc(db, 'families', user.uid, 'progressLogs', logId);
      void setDoc(logRef, {
        ownerId: user.uid,
        childId: activeChild.id,
        subject: result.subject,
        activityTitle: result.activityTitle,
        score: result.score,
        starsEarned: result.starsEarned,
        durationSeconds: result.durationSeconds,
        completedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.CREATE, logRef.path));
    }
  };

  const handlePronunciationReward = (stars: number, coins: number, topicLabel: string) => {
    if (!activeChild) return;
    const nextStars = activeChild.stars + stars;
    const nextCoins = activeChild.walletCoins + coins;
    const nextTopics = activeChild.masteredTopics.includes(topicLabel)
      ? activeChild.masteredTopics
      : [...activeChild.masteredTopics, topicLabel].slice(0, 80);

    setChildrenList((prev) =>
      prev.map((c) =>
        c.id === activeChild.id
          ? { ...c, stars: nextStars, walletCoins: nextCoins, masteredTopics: nextTopics }
          : c,
      ),
    );

    if (user) {
      const childRef = doc(db, 'families', user.uid, 'children', activeChild.id);
      void updateDoc(childRef, {
        stars: nextStars,
        walletCoins: nextCoins,
        masteredTopics: nextTopics,
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, childRef.path));
    }
  };

  const handleCreateCustomActivity = (
    draft: Omit<CustomActivity, 'id' | 'ownerId' | 'createdAtIso'>,
  ) => {
    const id = `custom-${Date.now()}`;
    const ownerId = user?.uid || 'local-family';
    const created: CustomActivity = {
      ...draft,
      id,
      ownerId,
      createdAtIso: new Date().toISOString(),
    };
    setCustomActivities((prev) => [created, ...prev]);

    if (user) {
      const actRef = doc(db, 'families', user.uid, 'customActivities', id);
      void setDoc(actRef, {
        ownerId: user.uid,
        childId: draft.childId,
        createdByVoice: draft.createdByVoice,
        voiceTranscript: draft.voiceTranscript,
        title: draft.title,
        subject: draft.subject,
        kind: draft.kind,
        summary: draft.summary,
        items: draft.items,
        createdAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.CREATE, actRef.path));
    }
  };

  const handleDeleteCustomActivity = (activityId: string) => {
    setCustomActivities((prev) => prev.filter((a) => a.id !== activityId));
    if (user) {
      const actRef = doc(db, 'families', user.uid, 'customActivities', activityId);
      void deleteDoc(actRef).catch((err) => handleFirestoreError(err, OperationType.DELETE, actRef.path));
    }
  };

  const handleUnlockSticker = (stickerId: string, cost: number) => {
    if (!activeChild || activeChild.unlockedStickers.includes(stickerId)) return;
    if (activeChild.stars < cost) return;
    playCelebrationSound();
    const nextStars = activeChild.stars - cost;
    const nextStickers = [...activeChild.unlockedStickers, stickerId];
    setChildrenList((prev) =>
      prev.map((c) =>
        c.id === activeChild.id ? { ...c, stars: nextStars, unlockedStickers: nextStickers } : c,
      ),
    );
    if (user) {
      const childRef = doc(db, 'families', user.uid, 'children', activeChild.id);
      void updateDoc(childRef, {
        stars: nextStars,
        unlockedStickers: nextStickers,
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, childRef.path));
    }
  };

  if (!authReady || isSyncing) {
    return (
      <div className="min-h-screen bg-[#FFFDF7] flex items-center justify-center p-6">
        <div className="text-center space-y-3">
          <div className="text-5xl animate-bounce">🦉</div>
          <p className="text-base font-semibold text-slate-700">Preparando Mundo Curioso...</p>
        </div>
      </div>
    );
  }

  if (!user && !guestMode) {
    return (
      <div className="min-h-screen bg-[#FFFDF7] flex flex-col justify-center px-6 py-12">
        <div className="max-w-4xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-5">
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Aprender jugando para tus hijos de 5 y 7 años
            </h1>
            <p className="text-lg text-slate-600 leading-relaxed max-w-xl">
              Idiomas organizados por temas con práctica oral con micrófono, lectura interactiva con humor, matemáticas, lógica, universo, banco de pequeños inversores y personalización por voz.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => void handleGoogleSignIn()}
                className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-base shadow-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Entrar con Google (Guardar en la nube)
              </button>
              <button
                onClick={() => {
                  playTapSound();
                  setGuestMode(true);
                }}
                className="px-6 py-3.5 rounded-xl bg-[#F7F3EA] hover:bg-[#EFE8D8] border border-[#EAE2D0] text-slate-800 font-semibold text-base transition-colors cursor-pointer whitespace-nowrap"
              >
                Probar ahora en este dispositivo
              </button>
            </div>

            {authError && (
              <p className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-xl p-3">
                {authError}
              </p>
            )}
          </div>

          <div className="lg:col-span-5 bg-white border border-[#EAE2D0] rounded-3xl p-6 space-y-5 shadow-xs">
            <div className="flex items-center justify-around">
              <AnimatedAvatar avatarId="fox" color="#F97316" mood="happy" size="lg" />
              <AnimatedAvatar avatarId="owl" color="#0EA5E9" mood="idle" size="lg" />
            </div>
            <div className="space-y-2 text-center">
              <h2 className="text-lg font-bold text-slate-900">Dos perfiles listos para jugar</h2>
              <p className="text-sm text-slate-600">
                Sofía (5 años, con el temario escolar de inglés) y Mateo (7 años, retos de primaria), más control parental por PIN.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const timeLimitReached =
    activeChild && activeChild.minutesUsedToday >= activeChild.dailyLimitMinutes && view !== 'parent';

  const parentVoiceNotes = customActivities
    .filter((a) => a.childId === activeChild?.id && a.voiceTranscript)
    .map((a) => a.voiceTranscript);

  const childCustomActivities = customActivities.filter((a) => a.childId === activeChild?.id);

  return (
    <div className="min-h-screen bg-[#FFFDF7] text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-[#FFFDF7]/95 backdrop-blur-sm border-b border-[#EAE2D0]">
        <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
          <button
            onClick={() => {
              playTapSound();
              setView('adventures');
            }}
            className="text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Mundo Curioso
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <button
              onClick={() => {
                playTapSound();
                setView('adventures');
              }}
              className={`hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'adventures' || view === 'play_subject' ? 'text-slate-900 underline' : ''
              }`}
            >
              Aventuras
            </button>
            <button
              onClick={() => {
                playTapSound();
                setView('pronunciation');
              }}
              className={`hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'pronunciation' ? 'text-slate-900 underline' : ''
              }`}
            >
              Hablar Idiomas
            </button>
            <button
              onClick={() => {
                playTapSound();
                setView('stories');
              }}
              className={`hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'stories' || view === 'play_story' ? 'text-slate-900 underline' : ''
              }`}
            >
              Cuentos
            </button>
            <button
              onClick={() => {
                playTapSound();
                setView('money');
              }}
              className={`hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'money' ? 'text-slate-900 underline' : ''
              }`}
            >
              Mi Banco
            </button>
            <button
              onClick={() => {
                playTapSound();
                setView('universe');
              }}
              className={`hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer ${
                view === 'universe' ? 'text-slate-900 underline' : ''
              }`}
            >
              Universo
            </button>
          </nav>

          <div className="shrink-0">
            <button
              onClick={() => {
                playTapSound();
                setView('parent');
              }}
              className="px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Portal Padres
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 md:py-8">
        {view !== 'parent' && activeChild && (
          <div className="bg-white border border-[#EAE2D0] rounded-2xl p-3.5 mb-7 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              {childrenList.map((ch) => {
                const isActive = ch.id === activeChild.id;
                return (
                  <button
                    key={ch.id}
                    onClick={() => {
                      playTapSound();
                      setActiveChildId(ch.id);
                      if (view === 'play_subject' || view === 'play_story' || view === 'play_custom') {
                        setView('adventures');
                      }
                    }}
                    className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl border transition-all cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-[#FFFBEB] border-amber-400 text-slate-900 shadow-2xs'
                        : 'bg-transparent border-transparent hover:bg-[#F7F3EA] text-slate-600'
                    }`}
                  >
                    <AnimatedAvatar
                      avatarId={ch.avatarId}
                      color={ch.avatarColor}
                      size="sm"
                      mood={isActive ? 'happy' : 'idle'}
                    />
                    <div className="text-left">
                      <div className="text-sm font-bold leading-tight">{ch.name}</div>
                      <div className="text-xs text-slate-500">{ch.age} años</div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm">
              <div className="flex items-center gap-1.5 font-mono-num font-bold text-amber-600">
                <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                <span>{activeChild.stars}</span>
              </div>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <button
                onClick={() => setView('money')}
                className="flex items-center gap-1.5 font-mono-num font-bold text-emerald-700 hover:underline cursor-pointer"
              >
                <Coins className="w-4 h-4 text-amber-500" />
                <span>{activeChild.walletCoins + activeChild.savingsCoins} 🪙</span>
              </button>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <div className="flex items-center gap-1.5 font-mono-num text-slate-700">
                <Clock className="w-4 h-4 text-sky-600" />
                <span>
                  {Math.max(0, activeChild.dailyLimitMinutes - activeChild.minutesUsedToday)} min
                </span>
              </div>
              <button
                onClick={() => {
                  const next = !isSoundFxEnabled();
                  setSoundFxEnabled(next);
                  setSoundOn(next);
                }}
                aria-label={soundOn ? 'Silenciar efectos' : 'Activar sonidos'}
                className="p-2 rounded-xl bg-[#F7F3EA] hover:bg-[#EFE8D8] text-slate-700 cursor-pointer"
              >
                {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
            </div>
          </div>
        )}

        {/* Mobile Quick Navigation */}
        {view !== 'parent' && (
          <div className="flex md:hidden items-center gap-2 overflow-x-auto pb-3 mb-4">
            {[
              { id: 'adventures', label: 'Aventuras' },
              { id: 'pronunciation', label: 'Hablar' },
              { id: 'stories', label: 'Cuentos' },
              { id: 'money', label: 'Mi Banco' },
              { id: 'universe', label: 'Universo' },
              { id: 'avatar', label: 'Mi Avatar' },
            ].map((nav) => (
              <button
                key={nav.id}
                onClick={() => setView(nav.id as ViewMode)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  view === nav.id ? 'bg-slate-900 text-white' : 'bg-white border border-[#EAE2D0] text-slate-700'
                }`}
              >
                {nav.label}
              </button>
            ))}
          </div>
        )}

        {timeLimitReached ? (
          <div className="max-w-lg mx-auto bg-white border border-[#EAE2D0] rounded-3xl p-8 text-center shadow-sm my-8">
            <div className="text-5xl mb-3">🌙</div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">
              ¡Tiempo completado por hoy, {activeChild.name}!
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Ya jugaste tus {activeChild.dailyLimitMinutes} minutos diarios. ¡Es momento de descansar los ojos, dibujar o jugar en familia!
            </p>
            <div className="bg-[#FFFDF7] border border-[#EAE2D0] rounded-2xl p-4 space-y-3">
              <div className="text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                Desbloqueo para Mamá o Papá (PIN)
              </div>
              <div className="flex gap-2">
                <input
                  type="password"
                  maxLength={4}
                  value={unlockPinPrompt}
                  onChange={(e) => setUnlockPinPrompt(e.target.value.replace(/\D/g, ''))}
                  placeholder="PIN (1234)"
                  className="flex-1 rounded-xl border border-[#EAE2D0] px-3 py-2 text-center font-mono-num"
                />
                <button
                  onClick={() => {
                    if (unlockPinPrompt === family.parentPin) {
                      handleUpdateChildSettings(activeChild.id, {
                        dailyLimitMinutes: activeChild.dailyLimitMinutes + 15,
                      });
                      setUnlockPinPrompt('');
                    }
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                >
                  +15 min
                </button>
              </div>
            </div>
          </div>
        ) : view === 'adventures' && activeChild ? (
          <div className="space-y-8">
            <section className="bg-white border border-[#EAE2D0] rounded-3xl p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 space-y-3">
                <div className="text-xs font-medium text-amber-700">
                  Nivel {activeChild.age} años · {activeChild.level === 'infantil-5' ? 'Infantil P5' : '2º Primaria'}
                </div>
                <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
                  ¡Hola {activeChild.name}! ¿Qué quieres descubrir hoy?
                </h1>
                <p className="text-slate-600 max-w-2xl">
                  Cada acierto lanza fuegos artificiales, voz de felicitación y monedas para tu banco. ¡Practica idiomas hablando al micrófono o invierte tus monedas!
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    onClick={() => {
                      playTapSound();
                      setPronunciationLang('english');
                      setView('pronunciation');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-rose-500 hover:bg-rose-600 text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Mic className="w-4 h-4" />
                    Hablar Idiomas con Micro
                  </button>
                  <button
                    onClick={() => {
                      playTapSound();
                      setView('money');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Coins className="w-4 h-4" />
                    Mi Banco e Inversión
                  </button>
                  <button
                    onClick={() => {
                      playTapSound();
                      setView('stories');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F7F3EA] hover:bg-[#EFE8D8] text-slate-800 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <BookOpen className="w-4 h-4" />
                    Leer Cuentos
                  </button>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col items-center justify-center bg-[#FFFDF7] border border-[#EAE2D0] rounded-2xl p-6">
                <AnimatedAvatar
                  avatarId={activeChild.avatarId}
                  color={activeChild.avatarColor}
                  mood="idle"
                  size="xl"
                  stickers={activeChild.unlockedStickers}
                />
                <div className="mt-3 text-sm font-bold text-slate-900">
                  {activeChild.unlockedStickers.length} insignias ganadas
                </div>
                <button
                  onClick={() => setView('avatar')}
                  className="text-xs font-semibold text-amber-700 hover:underline mt-1 cursor-pointer"
                >
                  Personalizar mi avatar →
                </button>
              </div>
            </section>

            {childCustomActivities.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-xl font-bold text-slate-900">
                  Creadas especialmente para {activeChild.name}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {childCustomActivities.map((act) => (
                    <motion.button
                      key={act.id}
                      whileHover={{ y: -3 }}
                      onClick={() => {
                        playTapSound();
                        setActiveCustomId(act.id);
                        setView('play_custom');
                      }}
                      className="bg-[#FFFBEB] border border-amber-300 hover:border-amber-500 rounded-2xl p-5 text-left transition-all cursor-pointer"
                    >
                      <div className="text-xs font-medium text-amber-800 mb-1 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        Hecho por Mamá/Papá
                      </div>
                      <div className="font-bold text-slate-900 text-lg mb-1">{act.title}</div>
                      <p className="text-xs text-slate-600 line-clamp-2">{act.summary}</p>
                    </motion.button>
                  ))}
                </div>
              </section>
            )}

            <section className="space-y-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Mundos para Aprender</h2>
                <p className="text-sm text-slate-600">Elige una materia para jugar y ganar estrellas y monedas</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {SUBJECTS.map((subj) => (
                  <motion.button
                    key={subj.id}
                    whileHover={{ y: -4, scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      playTapSound();
                      if (subj.id === 'science_universe') {
                        setView('universe');
                      } else if (subj.id === 'money_kids') {
                        setView('money');
                      } else {
                        setActiveSubject(subj.id);
                        setView('play_subject');
                      }
                    }}
                    className="bg-white border border-[#EAE2D0] hover:border-amber-400 rounded-2xl p-5 text-left transition-colors cursor-pointer flex flex-col justify-between gap-4 group"
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                        style={{ backgroundColor: subj.softBg }}
                      >
                        {subj.badgeEmoji}
                      </span>
                      <span className="text-xs font-semibold text-slate-400 group-hover:text-amber-600">
                        Jugar →
                      </span>
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-slate-900 mb-1">{subj.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{subj.subtitle}</p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </section>
          </div>
        ) : view === 'pronunciation' && activeChild ? (
          <PronunciationStudio
            child={activeChild}
            initialLanguage={pronunciationLang}
            onEarnedPracticeReward={handlePronunciationReward}
            onExit={() => setView('adventures')}
          />
        ) : view === 'money' && activeChild ? (
          <MoneyLab
            child={activeChild}
            onUpdateCoins={handleUpdateCoins}
            onLaunchMoneyQuiz={() => {
              setActiveSubject('money_kids');
              setView('play_subject');
            }}
            onExit={() => setView('adventures')}
          />
        ) : view === 'play_subject' && activeChild ? (
          <GamePlayArena
            subject={activeSubject}
            child={activeChild}
            parentVoiceNotes={parentVoiceNotes}
            onOpenPronunciation={(lang) => {
              setPronunciationLang(lang);
              setView('pronunciation');
            }}
            onCompleteRound={handleCompleteActivity}
            onExit={() => setView('adventures')}
          />
        ) : view === 'stories' && activeChild ? (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
                  Cuentos Interactivos (Estilo Ley de Murphy y Smart Kids)
                </h1>
                <p className="text-sm text-slate-600">
                  Historias divertidas donde pasan cosas inesperadas y tú decides cómo resolverlas.
                </p>
              </div>
              <button
                onClick={() => setView('parent')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                <Mic className="w-4 h-4" />
                Crear cuento nuevo por voz
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {INTERACTIVE_STORIES.map((st) => (
                <div
                  key={st.id}
                  className="bg-white border border-[#EAE2D0] rounded-3xl p-6 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-4xl">{st.coverEmoji}</span>
                      <span className="text-xs text-slate-500">
                        Recomendado {st.minAge}+ años · {st.pages.length} escenas
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 mb-1">{st.title}</h2>
                    <p className="text-sm text-slate-600">{st.subtitle}</p>
                  </div>

                  <button
                    onClick={() => {
                      playTapSound();
                      setActiveStoryId(st.id);
                      setView('play_story');
                    }}
                    className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm cursor-pointer"
                  >
                    Leer y jugar cuento
                  </button>
                </div>
              ))}

              {childCustomActivities.map((act) => (
                <div
                  key={act.id}
                  className="bg-[#FFFBEB] border border-amber-200 rounded-3xl p-6 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-4xl">{act.items[0]?.visualEmoji || '✨'}</span>
                      <span className="text-xs text-amber-800 font-medium">
                        Personalizado por voz · {act.items.length} escenas
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-slate-900 mb-1">{act.title}</h2>
                    <p className="text-sm text-slate-700">{act.summary}</p>
                  </div>

                  <button
                    onClick={() => {
                      playTapSound();
                      setActiveCustomId(act.id);
                      setView('play_custom');
                    }}
                    className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm cursor-pointer"
                  >
                    Abrir cuento personalizado
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : view === 'play_story' && activeChild && activeStoryId ? (
          <InteractiveStoryReader
            child={activeChild}
            story={INTERACTIVE_STORIES.find((s) => s.id === activeStoryId)}
            onComplete={handleCompleteActivity}
            onExit={() => setView('stories')}
          />
        ) : view === 'play_custom' && activeChild && activeCustomId ? (
          <InteractiveStoryReader
            child={activeChild}
            customActivity={customActivities.find((c) => c.id === activeCustomId)}
            onComplete={handleCompleteActivity}
            onExit={() => setView('stories')}
          />
        ) : view === 'universe' && activeChild ? (
          <UniverseScienceLab
            child={activeChild}
            onLaunchQuiz={() => {
              setActiveSubject('science_universe');
              setView('play_subject');
            }}
            onExit={() => setView('adventures')}
          />
        ) : view === 'avatar' && activeChild ? (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-white border border-[#EAE2D0] rounded-3xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-8">
              <div className="flex flex-col items-center">
                <AnimatedAvatar
                  avatarId={activeChild.avatarId}
                  color={activeChild.avatarColor}
                  mood="celebrating"
                  size="xl"
                  stickers={activeChild.unlockedStickers}
                />
                <div className="mt-3 text-lg font-bold text-slate-900">{activeChild.name}</div>
                <div className="text-xs text-slate-500 font-mono-num">{activeChild.stars} estrellas disponibles</div>
              </div>

              <div className="flex-1 space-y-5 w-full">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 mb-3">Elige tu compañero animado</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {AVATAR_OPTIONS.map((av) => (
                      <button
                        key={av.id}
                        onClick={() => {
                          playTapSound();
                          handleUpdateChildSettings(activeChild.id, {
                            avatarId: av.id,
                            avatarColor: av.defaultColor,
                          });
                        }}
                        className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-2 cursor-pointer transition-all ${
                          activeChild.avatarId === av.id
                            ? 'border-amber-500 bg-amber-50'
                            : 'border-[#EAE2D0] hover:border-amber-300'
                        }`}
                      >
                        <AnimatedAvatar avatarId={av.id} color={av.defaultColor} size="sm" />
                        <span className="text-xs font-semibold text-slate-800 text-center">{av.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-sm font-bold text-slate-900 mb-2">Color favorito</div>
                  <div className="flex flex-wrap gap-2.5">
                    {['#F97316', '#0EA5E9', '#10B981', '#EC4899', '#8B5CF6', '#F59E0B'].map((hex) => (
                      <button
                        key={hex}
                        onClick={() => {
                          playTapSound();
                          handleUpdateChildSettings(activeChild.id, { avatarColor: hex });
                        }}
                        aria-label={`Color ${hex}`}
                        className={`w-9 h-9 rounded-full cursor-pointer transition-transform ${
                          activeChild.avatarColor === hex ? 'ring-2 ring-offset-2 ring-slate-900 scale-110' : ''
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#EAE2D0] rounded-3xl p-6">
              <h3 className="text-xl font-bold text-slate-900 mb-1">Álbum de Insignias y Recompensas</h3>
              <p className="text-sm text-slate-600 mb-5">
                Completa misiones para ganar insignias gratis o canjea tus estrellas acumuladas.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {STICKER_CATALOG.map((st) => {
                  const owned = activeChild.unlockedStickers.includes(st.id);
                  const canBuy = activeChild.stars >= st.cost;
                  return (
                    <div
                      key={st.id}
                      className={`rounded-2xl border p-4 text-center flex flex-col justify-between gap-3 ${
                        owned ? 'bg-[#FFFBEB] border-amber-300' : 'bg-[#FFFDF7] border-[#EAE2D0]'
                      }`}
                    >
                      <div className={`text-4xl ${owned ? '' : 'opacity-40 grayscale'}`}>{st.emoji}</div>
                      <div>
                        <div className="font-bold text-sm text-slate-900">{st.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5 font-mono-num">
                          {owned ? 'Desbloqueada' : `${st.cost} estrellas`}
                        </div>
                      </div>
                      {!owned && (
                        <button
                          onClick={() => handleUnlockSticker(st.id, st.cost)}
                          disabled={!canBuy}
                          className="py-1.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:bg-slate-200 disabled:text-slate-500 text-white text-xs font-semibold cursor-pointer"
                        >
                          {canBuy ? 'Desbloquear' : 'Faltan estrellas'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : view === 'parent' ? (
          <ParentDashboard
            family={family}
            childrenList={childrenList}
            progressLogs={progressLogs}
            customActivities={customActivities}
            onUpdateFamilyPin={handleUpdateFamilyPin}
            onUpdateChildSettings={handleUpdateChildSettings}
            onCreateCustomActivity={handleCreateCustomActivity}
            onDeleteCustomActivity={handleDeleteCustomActivity}
            onPlayCustomActivity={(act) => {
              setActiveChildId(act.childId);
              setActiveCustomId(act.id);
              setView('play_custom');
            }}
            onExit={() => setView('adventures')}
          />
        ) : null}
      </main>

      <footer className="border-t border-[#EAE2D0] py-4 px-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <span>Mundo Curioso · Aprendizaje creativo para edades de 5 y 7 años</span>
          <div className="flex items-center gap-4">
            {!user ? (
              <button
                onClick={() => void handleGoogleSignIn()}
                className="font-semibold text-amber-700 hover:underline cursor-pointer"
              >
                Conectar cuenta Google para guardar en la nube
              </button>
            ) : (
              <button
                onClick={() => void handleSignOut()}
                className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Cerrar sesión ({user.email})
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MundoCuriosoApp />
    </ErrorBoundary>
  );
}
