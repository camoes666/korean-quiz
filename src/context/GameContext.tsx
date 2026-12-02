'use client';

import React, {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
} from 'react';

export interface LevelInfo {
  level: number;
  title: string;
  titleKo: string;
  titleEs: string;
  titlePt?: string;
  minXP: number;
  nextXP: number;
  badgeEmoji: string;
}

export const LEVELS: LevelInfo[] = [
  { level: 1, title: 'Trainee', titleKo: '루키 연습생', titleEs: 'Aprendiz (Trainee)', titlePt: 'Trainee', minXP: 0, nextXP: 100, badgeEmoji: '🌱' },
  { level: 2, title: 'Debut Stage', titleKo: '데뷔 무대', titleEs: 'Escenario Debut', titlePt: 'Palco de Debut', minXP: 100, nextXP: 250, badgeEmoji: '🎤' },
  { level: 3, title: 'Rising Star', titleKo: '라이징 스타', titleEs: 'Estrella en Ascenso', titlePt: 'Estrela em Ascensão', minXP: 250, nextXP: 500, badgeEmoji: '⭐' },
  { level: 4, title: 'Hallyu Icon', titleKo: '한류 아이콘', titleEs: 'Icono Hallyu', titlePt: 'Ícone Hallyu', minXP: 500, nextXP: 1000, badgeEmoji: '🔥' },
  { level: 5, title: 'Global Legend', titleKo: '월드 레전드', titleEs: 'Leyenda Global', titlePt: 'Lenda Global', minXP: 1000, nextXP: 2000, badgeEmoji: '👑' },
];

const DEFAULT_XP = 60;
const DEFAULT_STREAK = 1;
const SERVER_SNAPSHOT = `${DEFAULT_XP}|${DEFAULT_STREAK}|0`;

const listeners = new Set<() => void>();
const memoryState = {
  xp: DEFAULT_XP,
  streak: DEFAULT_STREAK,
  questDate: '',
};

function emitGameStorageChange(): void {
  listeners.forEach((listener) => listener());
}

function readFiniteStoredNumber(key: string, fallback: number): number {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null || raw.trim() === '') return fallback;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function readGameSnapshot(): string {
  if (typeof window === 'undefined') return SERVER_SNAPSHOT;
  try {
    const xp = readFiniteStoredNumber('kpulse_xp', memoryState.xp);
    const streak = readFiniteStoredNumber('kpulse_streak', memoryState.streak);
    const questDate =
      window.localStorage.getItem('kpulse_quest_date') ?? memoryState.questDate;
    const completed = questDate === new Date().toDateString();
    return `${xp}|${streak}|${completed ? '1' : '0'}`;
  } catch {
    const completed = memoryState.questDate === new Date().toDateString();
    return `${memoryState.xp}|${memoryState.streak}|${completed ? '1' : '0'}`;
  }
}

function subscribeGameStorage(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', listener);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', listener);
    }
  };
}

function getServerGameSnapshot(): string {
  return SERVER_SNAPSHOT;
}

interface GameContextType {
  xp: number;
  streak: number;
  currentLevel: LevelInfo;
  progressPercent: number;
  xpToNextLevel: number;
  dailyQuestCompleted: boolean;
  addXP: (amount: number) => void;
  completeDailyQuest: () => void;
  floatingXP: number | null;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribeGameStorage,
    readGameSnapshot,
    getServerGameSnapshot
  );
  const [xpStr, streakStr, questFlag] = snapshot.split('|');
  const parsedXp = Number(xpStr);
  const parsedStreak = Number(streakStr);
  const xp = Number.isFinite(parsedXp) ? parsedXp : DEFAULT_XP;
  const streak = Number.isFinite(parsedStreak) ? parsedStreak : DEFAULT_STREAK;
  const dailyQuestCompleted = questFlag === '1';

  const [floatingXP, setFloatingXP] = useState<number | null>(null);

  // Determine level
  const currentLevel =
    [...LEVELS].reverse().find((lvl) => xp >= lvl.minXP) || LEVELS[0];

  const nextLevel = LEVELS.find((lvl) => lvl.level === currentLevel.level + 1);
  const xpNeededInCurrentTier = nextLevel ? nextLevel.minXP - currentLevel.minXP : 500;
  const xpEarnedInCurrentTier = xp - currentLevel.minXP;
  const progressPercent = nextLevel
    ? Math.min(100, Math.round((xpEarnedInCurrentTier / xpNeededInCurrentTier) * 100))
    : 100;
  const xpToNextLevel = nextLevel ? Math.max(0, nextLevel.minXP - xp) : 0;

  const addXP = (amount: number) => {
    const currentXp =
      typeof window !== 'undefined'
        ? readFiniteStoredNumber('kpulse_xp', memoryState.xp)
        : memoryState.xp;
    const newXP = currentXp + amount;
    memoryState.xp = newXP;
    try {
      window.localStorage.setItem('kpulse_xp', String(newXP));
    } catch {
      // Fallback to memoryState when storage is unavailable
    }
    emitGameStorageChange();

    setFloatingXP(amount);
    setTimeout(() => setFloatingXP(null), 2000);
  };

  const completeDailyQuest = () => {
    if (dailyQuestCompleted) return;
    const today = new Date().toDateString();
    memoryState.questDate = today;
    const currentStreak =
      typeof window !== 'undefined'
        ? readFiniteStoredNumber('kpulse_streak', memoryState.streak)
        : memoryState.streak;
    const nextStreak = currentStreak + 1;
    memoryState.streak = nextStreak;
    try {
      window.localStorage.setItem('kpulse_quest_date', today);
      window.localStorage.setItem('kpulse_streak', String(nextStreak));
    } catch {
      // Fallback to memoryState when storage is unavailable
    }
    addXP(100);
  };

  return (
    <GameContext.Provider
      value={{
        xp,
        streak,
        currentLevel,
        progressPercent,
        xpToNextLevel,
        dailyQuestCompleted,
        addXP,
        completeDailyQuest,
        floatingXP,
      }}
    >
      {children}
      {/* Floating XP Animation Popup */}
      {floatingXP && (
        <div className="fixed bottom-10 right-6 z-50 flex items-center gap-2 rounded-2xl bg-amber-400 text-amber-950 font-black px-4 py-2.5 shadow-2xl border-2 border-amber-300 animate-bounce">
          <span className="text-lg">⚡</span>
          <span>+{floatingXP} XP!</span>
        </div>
      )}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
