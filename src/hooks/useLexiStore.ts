import { useCallback, useEffect, useMemo, useState } from 'react';
import { LEVELS, UNITS, WORDS } from '../data/curriculum';
import { LexiStoreState, TestResultRecord, UserProfile } from '../types/lexi';
import { getLast7Days, getTodayKey, updateSpacedRepetition } from '../utils/spacedRepetition';

const STORAGE_KEY = 'isn_lexi_state_v1';

const DEFAULT_STATE: LexiStoreState = {
  profile: {
    name: 'Katılımcı',
    email: 'ogrenci@isnbildungsakademie.de',
    institution: 'ISN Bildungsakademie',
    dailyGoal: 20,
    unlockAllLevels: false,
  },
  wordProgress: {},
  unitProgress: {},
  passedLevels: [],
  testResults: [],
  dailyLogs: {},
};

function loadInitialState(): LexiStoreState {
  if (typeof window === 'undefined') return DEFAULT_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<LexiStoreState>;
    return {
      profile: { ...DEFAULT_STATE.profile, ...(parsed.profile ?? {}) },
      wordProgress: parsed.wordProgress ?? {},
      unitProgress: parsed.unitProgress ?? {},
      passedLevels: Array.isArray(parsed.passedLevels) ? parsed.passedLevels : [],
      testResults: Array.isArray(parsed.testResults) ? parsed.testResults : [],
      dailyLogs: parsed.dailyLogs ?? {},
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useLexiStore() {
  const [state, setState] = useState<LexiStoreState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota issues
    }
  }, [state]);

  const recordWordReview = useCallback((wordId: string, correct: boolean) => {
    const now = Date.now();
    const today = getTodayKey(new Date(now));
    setState((prev) => {
      const updated = updateSpacedRepetition(prev.wordProgress[wordId], wordId, correct, now);
      return {
        ...prev,
        wordProgress: {
          ...prev.wordProgress,
          [wordId]: updated,
        },
        dailyLogs: {
          ...prev.dailyLogs,
          [today]: (prev.dailyLogs[today] ?? 0) + 1,
        },
      };
    });
  }, []);

  const markUnitPracticed = useCallback((unitId: string) => {
    setState((prev) => {
      const existing = prev.unitProgress[unitId];
      return {
        ...prev,
        unitProgress: {
          ...prev.unitProgress,
          [unitId]: {
            unitId,
            bestScore: existing?.bestScore ?? 0,
            practiceDone: true,
            completedAt: existing?.completedAt ?? null,
          },
        },
      };
    });
  }, []);

  const recordTestResult = useCallback(
    (payload: {
      type: 'unit' | 'level';
      targetId: string;
      targetTitle: string;
      score: number;
      total: number;
      percent: number;
      passed: boolean;
    }) => {
      const now = Date.now();
      const today = getTodayKey(new Date(now));
      const record: TestResultRecord = {
        id: `tr-${now}`,
        ...payload,
        createdAt: now,
      };

      setState((prev) => {
        const nextUnitProgress = { ...prev.unitProgress };
        let nextPassedLevels = prev.passedLevels;

        if (payload.type === 'unit') {
          const existing = nextUnitProgress[payload.targetId];
          nextUnitProgress[payload.targetId] = {
            unitId: payload.targetId,
            bestScore: Math.max(existing?.bestScore ?? 0, payload.percent),
            practiceDone: existing?.practiceDone ?? true,
            completedAt: existing?.completedAt ?? (payload.passed ? now : null),
          };
        } else if (payload.type === 'level' && payload.passed) {
          if (!nextPassedLevels.includes(payload.targetId)) {
            nextPassedLevels = [...nextPassedLevels, payload.targetId];
          }
        }

        return {
          ...prev,
          unitProgress: nextUnitProgress,
          passedLevels: nextPassedLevels,
          testResults: [record, ...prev.testResults].slice(0, 30),
          dailyLogs: {
            ...prev.dailyLogs,
            [today]: (prev.dailyLogs[today] ?? 0) + payload.total,
          },
        };
      });
    },
    []
  );

  const updateProfile = useCallback((patch: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...patch,
      },
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setState((prev) => ({
      ...DEFAULT_STATE,
      profile: prev.profile,
    }));
  }, []);

  const stats = useMemo(() => {
    const now = Date.now();
    const values = Object.values(state.wordProgress);
    const learned = values.filter((w) => w.status === 'learned').length;
    const learning = values.filter((w) => w.status === 'learning').length;
    const review = values.filter((w) => w.status === 'review').length;
    const dueWords = WORDS.filter((word) => {
      const wp = state.wordProgress[word.id];
      return wp && wp.status !== 'learned' && wp.dueAt <= now;
    });

    const todayKey = getTodayKey();
    const todayWords = state.dailyLogs[todayKey] ?? 0;

    const week = getLast7Days().map((d) => ({
      ...d,
      words: state.dailyLogs[d.key] ?? 0,
    }));

    return {
      learned,
      learning,
      review,
      dueWords,
      dueCount: dueWords.length,
      todayWords,
      testsCompleted: state.testResults.length,
      week,
    };
  }, [state.dailyLogs, state.testResults.length, state.wordProgress]);

  const isLevelUnlocked = useCallback(
    (levelId: string): boolean => {
      if (state.profile.unlockAllLevels) return true;
      const idx = LEVELS.findIndex((l) => l.id === levelId);
      if (idx <= 0) return true;
      const prevLevel = LEVELS[idx - 1];
      return state.passedLevels.includes(prevLevel.id);
    },
    [state.passedLevels, state.profile.unlockAllLevels]
  );

  const isLevelReadyForExam = useCallback(
    (levelId: string): boolean => {
      const levelUnits = UNITS.filter((u) => u.levelId === levelId);
      if (levelUnits.length === 0) return false;
      return levelUnits.every((u) => Boolean(state.unitProgress[u.id]?.completedAt));
    },
    [state.unitProgress]
  );

  return {
    state,
    stats,
    isLevelUnlocked,
    isLevelReadyForExam,
    recordWordReview,
    markUnitPracticed,
    recordTestResult,
    updateProfile,
    resetProgress,
  };
}
