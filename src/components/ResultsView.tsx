import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCopy,
  Check,
  Flag,
  Home,
  RotateCcw,
} from 'lucide-react';
import {
  getSectionDisplayName,
  QUESTION_SET_MAP,
  SECTION_MAP,
  SECTIONS,
  SQL_TABLES_NOTE,
} from '../questions';
import { AttemptRecord, QuestionSetId, ThemeMode } from '../types';
import {
  buildResultsSummaryText,
  computeScores,
  copyTextToClipboard,
  formatDurationCompact,
  formatShortDate,
  getDisplayQuestionId,
  getEarnedMarks,
  getOrderedQuestions,
  getReadinessBand,
  getWeakTopics,
  isSelfMarkedQuestion,
} from '../utils';
import { ThemeToggle } from './ThemeToggle';

type ResultsViewProps = {
  attempt: AttemptRecord;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onUpdateSelfMark: (questionId: string, mark: number) => void;
  onRetake: () => void;
  onBackHome: () => void;
};

type ReviewFilter = 'all' | 'lost' | 'self' | 'flagged';

export function ResultsView({
  attempt,
  theme,
  onToggleTheme,
  onUpdateSelfMark,
  onRetake,
  onBackHome,
}: ResultsViewProps) {
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  const setId: QuestionSetId = attempt.questionSet ?? 'core';
  const setMeta = QUESTION_SET_MAP[setId];

  const orderedQuestions = useMemo(
    () => getOrderedQuestions(attempt.questionOrder),
    [attempt.questionOrder]
  );

  const scores = useMemo(
    () => computeScores(orderedQuestions, attempt.answers, attempt.selfMarks),
    [orderedQuestions, attempt.answers, attempt.selfMarks]
  );

  const percentage =
    scores.maxScore > 0 ? (scores.totalScore / scores.maxScore) * 100 : 0;
  const band = getReadinessBand(percentage);

  const weakTopics = useMemo(
    () => getWeakTopics(orderedQuestions, attempt.answers, attempt.selfMarks),
    [orderedQuestions, attempt.answers, attempt.selfMarks]
  );

  const filteredQuestions = useMemo(() => {
    return orderedQuestions.filter((q) => {
      if (filter === 'lost') {
        return getEarnedMarks(q, attempt.answers, attempt.selfMarks) < q.marks;
      }
      if (filter === 'self') {
        return isSelfMarkedQuestion(q);
      }
      if (filter === 'flagged') {
        return attempt.flagged.includes(q.id);
      }
      return true;
    });
  }, [orderedQuestions, filter, attempt.answers, attempt.selfMarks, attempt.flagged]);

  const handleCopy = async () => {
    const text = buildResultsSummaryText(attempt);
    const ok = await copyTextToClipboard(text);
    setCopyStatus(ok ? 'copied' : 'failed');
    window.setTimeout(() => setCopyStatus('idle'), 2500);
  };

  const pendingSelfCount = scores.selfTotalCount - scores.selfMarkedCount;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-200 dark:border-slate-800 bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity"
          >
            SOC Mock Test Arena
          </button>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <button
              type="button"
              onClick={onRetake}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Retake (shuffled)</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
        {/* Heading + Primary actions */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Results and review
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {formatShortDate(attempt.date)} · {setMeta.shortLabel} ·{' '}
              {attempt.practiceMode
                ? 'Practice (untimed)'
                : `Timed (${Math.round(setMeta.durationSeconds / 60)}m)`}
              {attempt.strictMode ? ' · Strict mode' : ''}
              {attempt.isShuffled ? ' · Shuffled' : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap min-h-[40px]"
            >
              {copyStatus === 'copied' ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>Copied results</span>
                </>
              ) : (
                <>
                  <ClipboardCopy className="w-4 h-4" aria-hidden="true" />
                  <span>{copyStatus === 'failed' ? 'Copy failed' : 'Copy results'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onRetake}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 transition-colors whitespace-nowrap min-h-[40px]"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Retake</span>
            </button>

            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap min-h-[40px]"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Home</span>
            </button>
          </div>
        </div>

        {/* Score Card */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between gap-6">
            <div className="space-y-2">
              <div className="text-sm font-medium text-slate-600 dark:text-slate-400">
                Total score
              </div>
              <div className="flex items-baseline gap-3">
                <span className="font-mono tabular-nums text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
                  {scores.totalScore}
                  <span className="text-2xl text-slate-400 dark:text-slate-500 font-medium">
                    /{scores.maxScore}
                  </span>
                </span>
                <span className="font-mono tabular-nums text-xl font-semibold text-slate-700 dark:text-slate-300">
                  {percentage.toFixed(1)}%
                </span>
              </div>

              <div
                className={`inline-flex items-center gap-1.5 pt-1 text-sm font-semibold ${
                  band === 'Ready'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : band === 'Nearly there'
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {band === 'Ready' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>Readiness band: {band}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200 dark:border-slate-800 text-sm">
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Auto-marked (A–C)
                </div>
                <div className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {scores.autoScore}/{scores.autoMax}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Self-marked (D–F)
                </div>
                <div className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {scores.selfScore}/{scores.selfMax}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Time taken
                </div>
                <div className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                  {formatDurationCompact(attempt.timeTakenSeconds)}
                </div>
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Tab / focus switches
                </div>
                <div
                  className={`font-mono tabular-nums font-semibold mt-0.5 ${
                    attempt.tabSwitchCount > 0
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {attempt.tabSwitchCount}
                </div>
              </div>
            </div>

            {pendingSelfCount > 0 && (
              <p className="text-xs leading-relaxed text-amber-800 dark:text-amber-300 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/30 px-3.5 py-2.5">
                {pendingSelfCount} of {scores.selfTotalCount} self-marked questions are
                not graded yet and currently count as 0. Score Sections D–F below to
                update your totals live.
              </p>
            )}
          </div>

          {/* Per-section percentage bars */}
          <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Section breakdown
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Updates live as you self-mark
              </span>
            </div>

            <div className="space-y-4">
              {SECTIONS.map((sec) => {
                const sc = scores.sectionScores[sec.id];
                const secPct = sc.max > 0 ? Math.round((sc.earned / sc.max) * 100) : 0;
                const barColor =
                  secPct >= 75
                    ? 'bg-emerald-600 dark:bg-emerald-400'
                    : secPct >= 55
                      ? 'bg-amber-500 dark:bg-amber-400'
                      : 'bg-sky-700 dark:bg-sky-400';

                return (
                  <div key={sec.id} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                      <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                        {sec.id}. {getSectionDisplayName(sec.id, setId)}
                      </span>
                      <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300 shrink-0">
                        {sc.earned}/{sc.max} ({secPct}%)
                      </span>
                    </div>
                    <div
                      className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
                      role="progressbar"
                      aria-valuenow={secPct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`Section ${sec.id} ${sec.name} score`}
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${barColor}`}
                        style={{ width: `${secPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Weak Topics */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Weak topics to revise
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {weakTopics.length} topic{weakTopics.length === 1 ? '' : 's'} with lost marks
            </span>
          </div>

          {weakTopics.length === 0 ? (
            <p className="text-sm text-emerald-700 dark:text-emerald-400 font-medium">
              No weak topics — full marks across every question.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 pt-1">
              {weakTopics.map((wt) => (
                <div
                  key={wt.topic}
                  className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-1"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {wt.topic}
                    </span>
                    <span className="text-xs font-mono tabular-nums text-rose-700 dark:text-rose-400 shrink-0">
                      Lost {wt.lost}/{wt.max} mark{wt.max === 1 ? '' : 's'}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    Revise: {wt.suggestion}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Full Question-by-Question Review & Self-Marking */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
              Question review
            </h2>

            <div
              className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80"
              role="tablist"
              aria-label="Filter review questions"
            >
              {(
                [
                  { id: 'all', label: `All (${orderedQuestions.length})` },
                  {
                    id: 'lost',
                    label: `Lost marks (${orderedQuestions.filter((q) => getEarnedMarks(q, attempt.answers, attempt.selfMarks) < q.marks).length})`,
                  },
                  {
                    id: 'self',
                    label: `Self-marked (${scores.selfTotalCount})`,
                  },
                  {
                    id: 'flagged',
                    label: `Flagged (${attempt.flagged.length})`,
                  },
                ] as { id: ReviewFilter; label: string }[]
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredQuestions.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-600 dark:text-slate-400">
              No questions match this filter.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredQuestions.map((q) => {
                const sec = SECTION_MAP[q.section];
                const rawAnswer = attempt.answers[q.id];
                const earned = getEarnedMarks(q, attempt.answers, attempt.selfMarks);
                const selfMarked = isSelfMarkedQuestion(q);
                const hasSelfScore = typeof attempt.selfMarks[q.id] === 'number';
                const flagged = attempt.flagged.includes(q.id);
                const timeSec = Math.round((attempt.questionTimeMs[q.id] ?? 0) / 1000);
                const globalIndex = orderedQuestions.findIndex((item) => item.id === q.id);

                const isCorrectAuto =
                  !selfMarked &&
                  typeof rawAnswer === 'number' &&
                  rawAnswer === q.answerIndex;

                return (
                  <article
                    key={q.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
                        <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                          Q{globalIndex + 1} · {getDisplayQuestionId(q, setId)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Section {sec.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>{q.topic}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          Time: {formatDurationCompact(timeSec)}
                        </span>
                        {flagged && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-medium">
                              <Flag className="w-3 h-3 fill-current" aria-hidden="true" />
                              Flagged
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-xs font-semibold font-mono tabular-nums">
                        {selfMarked ? (
                          <span
                            className={
                              !hasSelfScore
                                ? 'text-amber-700 dark:text-amber-400'
                                : earned === q.marks
                                  ? 'text-emerald-700 dark:text-emerald-400'
                                  : earned > 0
                                    ? 'text-sky-700 dark:text-sky-400'
                                    : 'text-rose-700 dark:text-rose-400'
                            }
                          >
                            {hasSelfScore ? `Self-marked · ${earned}/${q.marks}` : `Unmarked · ${earned}/${q.marks}`}
                          </span>
                        ) : (
                          <span
                            className={
                              isCorrectAuto
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-rose-700 dark:text-rose-400'
                            }
                          >
                            {isCorrectAuto
                              ? `Correct · ${earned}/${q.marks}`
                              : typeof rawAnswer === 'number'
                                ? `Incorrect · 0/${q.marks}`
                                : `Unanswered · 0/${q.marks}`}
                          </span>
                        )}
                      </div>
                    </div>

                    {q.type === 'scenario' && q.scenario && (
                      <div className="rounded-lg border border-sky-200 dark:border-sky-800/70 bg-sky-50/60 dark:bg-sky-950/25 p-3.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                        <span className="font-semibold text-sky-900 dark:text-sky-300">
                          Scenario:{' '}
                        </span>
                        {q.scenario}
                      </div>
                    )}

                    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                      {q.prompt}
                    </h3>

                    {/* Auto-marked MCQ / Scenario */}
                    {(q.type === 'mcq' || q.type === 'scenario') && q.options && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5 space-y-1">
                          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                            Your answer
                          </div>
                          <div
                            className={
                              typeof rawAnswer !== 'number'
                                ? 'text-slate-500 dark:text-slate-400 italic'
                                : isCorrectAuto
                                  ? 'text-emerald-800 dark:text-emerald-300 font-medium'
                                  : 'text-rose-800 dark:text-rose-300 font-medium'
                            }
                          >
                            {typeof rawAnswer === 'number'
                              ? q.options[rawAnswer]
                              : 'Not answered'}
                          </div>
                        </div>

                        <div className="rounded-lg border border-emerald-200 dark:border-emerald-900/70 bg-emerald-50/60 dark:bg-emerald-950/25 p-3.5 space-y-1">
                          <div className="text-xs font-medium text-emerald-800 dark:text-emerald-400">
                            Correct answer
                          </div>
                          <div className="text-slate-900 dark:text-slate-100 font-medium">
                            {typeof q.answerIndex === 'number'
                              ? q.options[q.answerIndex]
                              : '—'}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Self-marked SQL / Python / Behavioural */}
                    {selfMarked && (
                      <div className="space-y-4">
                        {q.type === 'sql' && (
                          <div className="text-xs font-mono text-slate-600 dark:text-slate-400">
                            {SQL_TABLES_NOTE}
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-4 space-y-2">
                            <div className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                              Your answer
                            </div>
                            {typeof rawAnswer === 'string' && rawAnswer.trim() ? (
                              q.type === 'behavioural' ? (
                                <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                                  {rawAnswer}
                                </p>
                              ) : (
                                <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                                  {rawAnswer}
                                </pre>
                              )
                            ) : (
                              <p className="text-sm italic text-slate-500 dark:text-slate-400">
                                No written answer recorded.
                              </p>
                            )}
                          </div>

                          <div className="rounded-lg border border-sky-200 dark:border-sky-800/70 bg-sky-50/50 dark:bg-sky-950/25 p-4 space-y-2">
                            <div className="text-xs font-semibold text-sky-900 dark:text-sky-300">
                              {q.type === 'behavioural'
                                ? 'Hints for review'
                                : 'Model answer'}
                            </div>
                            {q.modelAnswer ? (
                              <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100">
                                {q.modelAnswer}
                              </pre>
                            ) : q.hints && q.hints.length > 0 ? (
                              <ul className="space-y-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                                {q.hints.map((hint, idx) => (
                                  <li key={idx}>{hint}</li>
                                ))}
                              </ul>
                            ) : null}
                          </div>
                        </div>

                        {/* Self-marking controls */}
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 px-4 py-3">
                          <span className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300">
                            Set your mark (0 to {q.marks}):
                          </span>
                          <div
                            className="flex items-center gap-1.5"
                            role="group"
                            aria-label={`Self-mark for ${q.id}`}
                          >
                            {Array.from({ length: q.marks + 1 }, (_, markVal) => {
                              const selected = attempt.selfMarks[q.id] === markVal;
                              return (
                                <button
                                  key={markVal}
                                  type="button"
                                  aria-pressed={selected}
                                  onClick={() => onUpdateSelfMark(q.id, markVal)}
                                  className={`min-w-[40px] h-9 px-3 rounded-md border font-mono text-sm font-semibold tabular-nums transition-colors ${
                                    selected
                                      ? 'border-sky-700 bg-sky-700 text-white dark:border-sky-400 dark:bg-sky-400 dark:text-slate-950'
                                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                                  }`}
                                >
                                  {markVal}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Explanation */}
                    <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300 pt-1">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        Explanation:{' '}
                      </span>
                      {q.explanation}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
