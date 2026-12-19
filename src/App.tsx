/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HomeView } from './components/HomeView';
import { ResultsView } from './components/ResultsView';
import { TestView } from './components/TestView';
import {
  clearActiveTest,
  loadActiveTest,
  loadHistory,
  loadTheme,
  saveActiveTest,
  saveTheme,
  upsertHistoryRecord,
} from './storage';
import {
  ActiveTestState,
  AppScreen,
  AttemptRecord,
  QuestionSetId,
  ThemeMode,
} from './types';
import { buildTestSession, computeScores, getOrderedQuestions } from './utils';

function accumulateQuestionTime(
  session: ActiveTestState,
  now: number
): ActiveTestState {
  const activeQuestionId = session.questionOrder[session.currentIndex];
  if (!activeQuestionId) return { ...session, lastQuestionEnteredAt: now };
  const elapsed = Math.max(0, Math.min(now - session.lastQuestionEnteredAt, 60 * 60 * 1000));
  return {
    ...session,
    questionTimeMs: {
      ...session.questionTimeMs,
      [activeQuestionId]: (session.questionTimeMs[activeQuestionId] ?? 0) + elapsed,
    },
    lastQuestionEnteredAt: now,
  };
}

function finalizeAttempt(session: ActiveTestState, now: number): AttemptRecord {
  const withTime = accumulateQuestionTime(session, now);
  const effectiveEnd =
    !withTime.practiceMode && withTime.endTimeMs !== null
      ? Math.min(now, withTime.endTimeMs)
      : now;
  const timeTakenSeconds = Math.max(
    0,
    Math.round((effectiveEnd - withTime.startedAt) / 1000)
  );
  const selfMarks = {};
  const orderedQuestions = getOrderedQuestions(withTime.questionOrder);
  const scores = computeScores(orderedQuestions, withTime.answers, selfMarks);

  return {
    id: withTime.attemptId,
    questionSet: withTime.questionSet,
    date: new Date(effectiveEnd).toISOString(),
    score: scores.totalScore,
    maxScore: scores.maxScore,
    sectionScores: scores.sectionScores,
    timeTakenSeconds,
    tabSwitchCount: withTime.tabSwitchCount,
    strictMode: withTime.strictMode,
    practiceMode: withTime.practiceMode,
    isShuffled: withTime.isShuffled,
    questionOrder: withTime.questionOrder,
    optionOrders: withTime.optionOrders,
    answers: withTime.answers,
    selfMarks,
    flagged: withTime.flagged,
    questionTimeMs: withTime.questionTimeMs,
  };
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [questionSet, setQuestionSet] = useState<QuestionSetId>('harder');
  const [strictMode, setStrictMode] = useState<boolean>(true);
  const [practiceMode, setPracticeMode] = useState<boolean>(false);

  const [history, setHistory] = useState<AttemptRecord[]>(() => loadHistory());
  const [activeSession, setActiveSession] = useState<ActiveTestState | null>(() => {
    const saved = loadActiveTest();
    return saved;
  });
  const [screen, setScreen] = useState<AppScreen>(() => {
    const saved = loadActiveTest();
    return saved ? 'test' : 'home';
  });
  const [currentAttempt, setCurrentAttempt] = useState<AttemptRecord | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(() => {
    const saved = loadActiveTest();
    if (!saved || saved.practiceMode || saved.endTimeMs === null) return null;
    return Math.max(0, Math.ceil((saved.endTimeMs - Date.now()) / 1000));
  });

  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [strictWarning, setStrictWarning] = useState<{
    count: number;
    reason: string;
  } | null>(null);

  const lastFocusLossAtRef = useRef<number>(0);
  const autoSubmittedRef = useRef<string | null>(null);
  const activeSessionRef = useRef<ActiveTestState | null>(activeSession);
  activeSessionRef.current = activeSession;

  // Apply theme class synchronously to avoid contrast flash
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const commitSession = useCallback((next: ActiveTestState) => {
    setActiveSession(next);
    saveActiveTest(next);
  }, []);

  const submitSession = useCallback(
    (sessionToSubmit: ActiveTestState) => {
      if (autoSubmittedRef.current === sessionToSubmit.attemptId) return;
      autoSubmittedRef.current = sessionToSubmit.attemptId;

      const record = finalizeAttempt(sessionToSubmit, Date.now());
      const updatedHistory = upsertHistoryRecord(record);
      clearActiveTest();

      setHistory(updatedHistory);
      setActiveSession(null);
      setCurrentAttempt(record);
      setSubmitModalOpen(false);
      setStrictWarning(null);
      setRemainingSeconds(null);
      setScreen('results');
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    []
  );

  // Timer driven strictly by timestamp delta
  useEffect(() => {
    if (screen !== 'test' || !activeSession) return;
    if (activeSession.practiceMode || activeSession.endTimeMs === null) {
      setRemainingSeconds(null);
      return;
    }

    const endMs = activeSession.endTimeMs;
    const tick = () => {
      const diffMs = endMs - Date.now();
      const secs = Math.max(0, Math.ceil(diffMs / 1000));
      setRemainingSeconds(secs);
      if (diffMs <= 0 && activeSessionRef.current) {
        submitSession(activeSessionRef.current);
      }
    };

    tick();
    const intervalId = window.setInterval(tick, 250);
    return () => window.clearInterval(intervalId);
  }, [screen, activeSession?.attemptId, activeSession?.practiceMode, activeSession?.endTimeMs, submitSession]);

  // Flush elapsed question time before page unload / refresh
  useEffect(() => {
    if (screen !== 'test') return;
    const handleFlush = () => {
      const current = activeSessionRef.current;
      if (!current) return;
      const updated = accumulateQuestionTime(current, Date.now());
      saveActiveTest(updated);
    };
    window.addEventListener('pagehide', handleFlush);
    window.addEventListener('beforeunload', handleFlush);
    return () => {
      window.removeEventListener('pagehide', handleFlush);
      window.removeEventListener('beforeunload', handleFlush);
    };
  }, [screen]);

  // Strict mode focus-loss and tab-switch tracking
  useEffect(() => {
    if (screen !== 'test' || !activeSession || !activeSession.strictMode) return;

    const recordSwitch = (reason: string) => {
      const now = Date.now();
      // Deduplicate rapid blur + visibilitychange firing together
      if (now - lastFocusLossAtRef.current < 350) return;
      lastFocusLossAtRef.current = now;

      const current = activeSessionRef.current;
      if (!current || !current.strictMode) return;
      if (autoSubmittedRef.current === current.attemptId) return;

      const nextCount = current.tabSwitchCount + 1;
      const updated: ActiveTestState = {
        ...current,
        tabSwitchCount: nextCount,
      };
      commitSession(updated);
      setStrictWarning({ count: nextCount, reason });
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        recordSwitch('you switched away from this tab');
      }
    };

    const handleBlur = () => {
      recordSwitch('the test window lost focus');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
    };
  }, [screen, activeSession?.attemptId, activeSession?.strictMode, commitSession]);

  const startFreshTest = useCallback(
    (shuffle: boolean, overrideSet?: QuestionSetId) => {
      const targetSet = overrideSet ?? questionSet;
      autoSubmittedRef.current = null;
      const next = buildTestSession(
        targetSet,
        strictMode,
        practiceMode,
        shuffle
      );
      setQuestionSet(targetSet);
      setSubmitModalOpen(false);
      setStrictWarning(null);
      setCurrentAttempt(null);
      setRemainingSeconds(
        next.practiceMode || next.endTimeMs === null
          ? null
          : Math.max(0, Math.ceil((next.endTimeMs - Date.now()) / 1000))
      );
      commitSession(next);
      setScreen('test');
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [questionSet, strictMode, practiceMode, commitSession]
  );

  const handleResumeSession = useCallback(() => {
    if (!activeSession) return;
    if (
      !activeSession.practiceMode &&
      activeSession.endTimeMs !== null &&
      activeSession.endTimeMs <= Date.now()
    ) {
      submitSession(activeSession);
      return;
    }
    const updated: ActiveTestState = {
      ...activeSession,
      lastQuestionEnteredAt: Date.now(),
    };
    commitSession(updated);
    setQuestionSet(updated.questionSet);
    setStrictMode(updated.strictMode);
    setPracticeMode(updated.practiceMode);
    setScreen('test');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeSession, commitSession, submitSession]);

  const handleSelectOption = useCallback(
    (questionId: string, originalOptionIndex: number) => {
      const current = activeSessionRef.current;
      if (!current) return;
      commitSession({
        ...current,
        answers: {
          ...current.answers,
          [questionId]: originalOptionIndex,
        },
      });
    },
    [commitSession]
  );

  const handleChangeText = useCallback(
    (questionId: string, value: string) => {
      const current = activeSessionRef.current;
      if (!current) return;
      commitSession({
        ...current,
        answers: {
          ...current.answers,
          [questionId]: value,
        },
      });
    },
    [commitSession]
  );

  const handleClearAnswer = useCallback(
    (questionId: string) => {
      const current = activeSessionRef.current;
      if (!current) return;
      const nextAnswers = { ...current.answers };
      delete nextAnswers[questionId];
      commitSession({
        ...current,
        answers: nextAnswers,
      });
    },
    [commitSession]
  );

  const handleToggleFlag = useCallback(
    (questionId: string) => {
      const current = activeSessionRef.current;
      if (!current) return;
      const exists = current.flagged.includes(questionId);
      const nextFlagged = exists
        ? current.flagged.filter((id) => id !== questionId)
        : [...current.flagged, questionId];
      commitSession({
        ...current,
        flagged: nextFlagged,
      });
    },
    [commitSession]
  );

  const handleRevealExplanation = useCallback(
    (questionId: string) => {
      const current = activeSessionRef.current;
      if (!current) return;
      if (current.revealedExplanations.includes(questionId)) return;
      commitSession({
        ...current,
        revealedExplanations: [...current.revealedExplanations, questionId],
      });
    },
    [commitSession]
  );

  const handleNavigate = useCallback(
    (nextIndex: number) => {
      const current = activeSessionRef.current;
      if (!current) return;
      const clamped = Math.max(0, Math.min(current.questionOrder.length - 1, nextIndex));
      if (clamped === current.currentIndex) return;
      const flushed = accumulateQuestionTime(current, Date.now());
      commitSession({
        ...flushed,
        currentIndex: clamped,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [commitSession]
  );

  const handleUpdateSelfMark = useCallback(
    (questionId: string, mark: number) => {
      setCurrentAttempt((prev) => {
        if (!prev) return prev;
        const nextSelfMarks = {
          ...prev.selfMarks,
          [questionId]: mark,
        };
        const orderedQuestions = getOrderedQuestions(prev.questionOrder);
        const scores = computeScores(orderedQuestions, prev.answers, nextSelfMarks);
        const updated: AttemptRecord = {
          ...prev,
          selfMarks: nextSelfMarks,
          score: scores.totalScore,
          maxScore: scores.maxScore,
          sectionScores: scores.sectionScores,
        };
        const updatedHistory = upsertHistoryRecord(updated);
        setHistory(updatedHistory);
        return updated;
      });
    },
    []
  );

  const handleOpenAttempt = useCallback((attempt: AttemptRecord) => {
    setCurrentAttempt(attempt);
    setScreen('results');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleBackHome = useCallback(() => {
    setScreen('home');
    setSubmitModalOpen(false);
    setStrictWarning(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  if (screen === 'test' && activeSession) {
    return (
      <TestView
        session={activeSession}
        remainingSeconds={remainingSeconds}
        theme={theme}
        onToggleTheme={toggleTheme}
        strictWarning={strictWarning}
        onDismissStrictWarning={() => setStrictWarning(null)}
        onSelectOption={handleSelectOption}
        onChangeText={handleChangeText}
        onClearAnswer={handleClearAnswer}
        onToggleFlag={handleToggleFlag}
        onRevealExplanation={handleRevealExplanation}
        onNavigate={handleNavigate}
        onRequestSubmit={() => setSubmitModalOpen(true)}
        onCancelSubmit={() => setSubmitModalOpen(false)}
        onConfirmSubmit={() => {
          if (activeSessionRef.current) {
            submitSession(activeSessionRef.current);
          }
        }}
        submitModalOpen={submitModalOpen}
      />
    );
  }

  if (screen === 'results' && currentAttempt) {
    return (
      <ResultsView
        attempt={currentAttempt}
        theme={theme}
        onToggleTheme={toggleTheme}
        onUpdateSelfMark={handleUpdateSelfMark}
        onRetake={() =>
          startFreshTest(true, currentAttempt.questionSet ?? questionSet)
        }
        onBackHome={handleBackHome}
      />
    );
  }

  return (
    <HomeView
      theme={theme}
      onToggleTheme={toggleTheme}
      questionSet={questionSet}
      onSelectQuestionSet={setQuestionSet}
      strictMode={strictMode}
      onToggleStrictMode={setStrictMode}
      practiceMode={practiceMode}
      onTogglePracticeMode={setPracticeMode}
      activeSession={activeSession}
      history={history}
      onStartNew={() => startFreshTest(false)}
      onResumeSession={handleResumeSession}
      onOpenAttempt={handleOpenAttempt}
    />
  );
}
