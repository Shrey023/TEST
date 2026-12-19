import { useMemo } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import {
  getQuestionsForSet,
  getSectionDisplayName,
  QUESTION_SET_MAP,
  QUESTION_SETS,
  SECTIONS,
} from '../questions';
import {
  ActiveTestState,
  AttemptRecord,
  QuestionSetId,
  ThemeMode,
} from '../types';
import {
  formatCountdown,
  formatDurationCompact,
  formatShortDate,
  getReadinessBand,
} from '../utils';
import { ThemeToggle } from './ThemeToggle';
import { TrendChart } from './TrendChart';

type HomeViewProps = {
  theme: ThemeMode;
  onToggleTheme: () => void;
  questionSet: QuestionSetId;
  onSelectQuestionSet: (setId: QuestionSetId) => void;
  strictMode: boolean;
  onToggleStrictMode: (next: boolean) => void;
  practiceMode: boolean;
  onTogglePracticeMode: (next: boolean) => void;
  activeSession: ActiveTestState | null;
  history: AttemptRecord[];
  onStartNew: () => void;
  onResumeSession: () => void;
  onOpenAttempt: (attempt: AttemptRecord) => void;
};

export function HomeView({
  theme,
  onToggleTheme,
  questionSet,
  onSelectQuestionSet,
  strictMode,
  onToggleStrictMode,
  practiceMode,
  onTogglePracticeMode,
  activeSession,
  history,
  onStartNew,
  onResumeSession,
  onOpenAttempt,
}: HomeViewProps) {
  const activeSetMeta = QUESTION_SET_MAP[questionSet];
  const setDurationMinutes = Math.round(activeSetMeta.durationSeconds / 60);

  const sectionRows = useMemo(() => {
    const setQuestions = getQuestionsForSet(questionSet);
    return SECTIONS.map((sec) => {
      const qs = setQuestions.filter((q) => q.section === sec.id);
      return {
        ...sec,
        displayName: getSectionDisplayName(sec.id, questionSet),
        questionCount: qs.length,
        totalMarks: qs.reduce((sum, q) => sum + q.marks, 0),
      };
    });
  }, [questionSet]);

  const remainingResumeSeconds =
    activeSession && activeSession.endTimeMs !== null
      ? Math.max(0, Math.floor((activeSession.endTimeMs - Date.now()) / 1000))
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-200 dark:border-slate-800 bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
            SOC Mock Test Arena
          </span>

          <nav
            aria-label="Page sections"
            className="hidden sm:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <a
              href="#sections"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Sections
            </a>
            <a
              href="#rules"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Rules
            </a>
            <a
              href="#history"
              className="hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              History
            </a>
          </nav>

          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12">
        {/* Intro */}
        <section className="max-w-3xl space-y-4">
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
            style={{ textWrap: 'balance' }}
          >
            SOC Mock Test Arena
          </h1>
          <p className="text-base sm:text-[17px] leading-relaxed text-slate-600 dark:text-slate-300">
            A distraction-free {setDurationMinutes}-minute technical assessment simulator
            for a Security Operations Center (SOC) analyst campus placement. Everything
            runs locally in your browser with no account or backend required.
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600 dark:text-slate-400 font-mono tabular-nums pt-1">
            <span>{setDurationMinutes}:00 timed</span>
            <span aria-hidden="true">·</span>
            <span>{activeSetMeta.totalQuestions} questions</span>
            <span aria-hidden="true">·</span>
            <span>{activeSetMeta.totalMarks} total marks</span>
            <span aria-hidden="true">·</span>
            <span>6 sections</span>
          </div>
        </section>

        {/* Setup + Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-10">
            <section
              id="sections"
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Test sections
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                  Sections A to C are auto-marked. Sections D to F are self-marked beside
                  model answers or hints during review.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/60">
                      <th className="py-3 px-5">Section</th>
                      <th className="py-3 px-4 text-right whitespace-nowrap">Questions</th>
                      <th className="py-3 px-5 text-right whitespace-nowrap">Marks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
                    {sectionRows.map((sec) => (
                      <tr
                        key={sec.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3 px-5">
                          <div className="font-medium text-slate-900 dark:text-slate-100">
                            {sec.id}. {sec.displayName}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {sec.selfMarked ? 'Self-marked' : 'Auto-marked'}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                          {sec.questionCount}
                        </td>
                        <td className="py-3 px-5 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100 font-medium">
                          {sec.totalMarks}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-sm font-semibold">
                      <td className="py-3 px-5 text-slate-900 dark:text-slate-100">Total</td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {activeSetMeta.totalQuestions}
                      </td>
                      <td className="py-3 px-5 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {activeSetMeta.totalMarks}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>

            <section id="rules" className="space-y-3">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Rules and shortcuts
              </h2>
              <ul className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300 list-disc pl-5">
                <li>
                  The countdown ({setDurationMinutes}:00 for {activeSetMeta.shortLabel}) is
                  calculated from timestamps, so it stays accurate if your browser
                  throttles tabs and resumes where it left off after a page refresh.
                </li>
                <li>
                  The test submits automatically when the clock reaches{' '}
                  <span className="font-mono tabular-nums">00:00</span>. The timer turns
                  amber under 10 minutes and red under 5 minutes.
                </li>
                <li>
                  SQL and Python editors insert four spaces when you press Tab, disable
                  spellcheck, and show the current line count.
                </li>
                <li>
                  Behavioural prompts include a 60-second speak-out timer. Hints remain
                  hidden until the review screen.
                </li>
                <li>
                  Keyboard shortcuts when not typing in an answer box:{' '}
                  <kbd className="font-mono text-xs px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
                    A
                  </kbd>
                  –
                  <kbd className="font-mono text-xs px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
                    D
                  </kbd>{' '}
                  to choose an option,{' '}
                  <kbd className="font-mono text-xs px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
                    N
                  </kbd>{' '}
                  next,{' '}
                  <kbd className="font-mono text-xs px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
                    P
                  </kbd>{' '}
                  previous, and{' '}
                  <kbd className="font-mono text-xs px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
                    F
                  </kbd>{' '}
                  flag for review.
                </li>
              </ul>
            </section>
          </div>

          <aside className="lg:col-span-5 lg:sticky lg:top-24 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Session settings
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Choose your question set and how you want to run this attempt.
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Question set
              </div>
              <div
                className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80"
                role="radiogroup"
                aria-label="Select question set"
              >
                {QUESTION_SETS.map((set) => {
                  const selected = questionSet === set.id;
                  return (
                    <button
                      key={set.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => onSelectQuestionSet(set.id)}
                      className={`px-2 py-2 text-xs font-medium rounded-md transition-colors text-center whitespace-nowrap ${
                        selected
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {set.id === 'harder'
                        ? 'Harder'
                        : set.id === 'core'
                          ? 'Core'
                          : 'Combined'}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {activeSetMeta.description}{' '}
                <span className="font-mono tabular-nums">
                  ({activeSetMeta.totalQuestions} Qs · {activeSetMeta.totalMarks} marks ·{' '}
                  {setDurationMinutes}m)
                </span>
              </p>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-slate-200 dark:border-slate-800 pt-4">
              <div className="py-4 first:pt-0 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <label
                    htmlFor="strict-mode-toggle"
                    className="block text-sm font-semibold text-slate-900 dark:text-slate-100"
                  >
                    Strict mode
                  </label>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    Counts every time the window loses focus or the tab changes, shows a
                    warning each time, and blocks pasting into answer boxes.
                  </p>
                </div>
                <button
                  id="strict-mode-toggle"
                  type="button"
                  role="switch"
                  aria-checked={strictMode}
                  onClick={() => onToggleStrictMode(!strictMode)}
                  className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-150 ${
                    strictMode
                      ? 'bg-sky-700 dark:bg-sky-500'
                      : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-150 ${
                      strictMode ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="py-4 last:pb-0 flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <label
                    htmlFor="practice-mode-toggle"
                    className="block text-sm font-semibold text-slate-900 dark:text-slate-100"
                  >
                    Practice mode
                  </label>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    Turns off the timer and shows the explanation right after each
                    answer.
                  </p>
                </div>
                <button
                  id="practice-mode-toggle"
                  type="button"
                  role="switch"
                  aria-checked={practiceMode}
                  onClick={() => onTogglePracticeMode(!practiceMode)}
                  className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-150 ${
                    practiceMode
                      ? 'bg-sky-700 dark:bg-sky-500'
                      : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-150 ${
                      practiceMode ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {activeSession && (
              <div className="rounded-lg border border-sky-200 dark:border-sky-800/80 bg-sky-50/70 dark:bg-sky-950/30 p-4 space-y-3">
                <div className="text-sm text-slate-800 dark:text-slate-200">
                  <div className="font-semibold">Unfinished attempt saved</div>
                  <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 font-mono tabular-nums">
                    {QUESTION_SET_MAP[activeSession.questionSet].shortLabel}
                    {' · '}
                    {activeSession.practiceMode
                      ? 'Untimed'
                      : `${formatCountdown(remainingResumeSeconds ?? 0)} left`}
                    {' · '}
                    {Object.keys(activeSession.answers).length}/
                    {activeSession.questionOrder.length} answered
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onResumeSession}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg border border-sky-700 dark:border-sky-400 text-sky-800 dark:text-sky-200 hover:bg-sky-100/70 dark:hover:bg-sky-900/40 transition-colors"
                >
                  <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Resume attempt</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onStartNew}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 transition-colors min-h-[48px]"
            >
              <span>{activeSession ? 'Start new test' : 'Start test'}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>

            <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
              Readiness bands: 75%+ Ready · 55–74% Nearly there · Below 55% Needs focus
            </p>
          </aside>
        </div>

        {/* History */}
        <section id="history" className="space-y-6 pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                Attempt history
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                Stored locally in your browser so you can track progress across runs.
              </p>
            </div>
            {history.length > 0 && (
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {history.length} attempt{history.length === 1 ? '' : 's'}
              </span>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-6">
            <TrendChart attempts={history} />

            {history.length > 0 && (
              <div className="overflow-x-auto border-t border-slate-200 dark:border-slate-800 pt-4">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-600 dark:text-slate-400">
                      <th className="py-2.5 pr-4">#</th>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Mode</th>
                      <th className="py-2.5 px-3 text-right">Score</th>
                      <th className="py-2.5 px-3 text-right">Band</th>
                      <th className="py-2.5 px-3 text-right">Time</th>
                      <th className="py-2.5 pl-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {[...history].reverse().map((attempt, revIdx) => {
                      const attemptNumber = history.length - revIdx;
                      const pct =
                        attempt.maxScore > 0
                          ? (attempt.score / attempt.maxScore) * 100
                          : 0;
                      const band = getReadinessBand(pct);
                      return (
                        <tr
                          key={attempt.id}
                          className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="py-3 pr-4 font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {attemptNumber}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap text-slate-800 dark:text-slate-200">
                            {formatShortDate(attempt.date)}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap text-slate-600 dark:text-slate-400 text-xs">
                            {QUESTION_SET_MAP[attempt.questionSet ?? 'core'].shortLabel}
                            {' · '}
                            {attempt.practiceMode ? 'Practice' : 'Timed'}
                            {attempt.strictMode ? ' · Strict' : ''}
                            {attempt.isShuffled ? ' · Shuffled' : ''}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap font-medium text-slate-900 dark:text-slate-100">
                            {attempt.score}/{attempt.maxScore} ({Math.round(pct)}%)
                          </td>
                          <td
                            className={`py-3 px-3 text-right whitespace-nowrap text-xs font-medium ${
                              band === 'Ready'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : band === 'Nearly there'
                                  ? 'text-amber-700 dark:text-amber-400'
                                  : 'text-rose-700 dark:text-rose-400'
                            }`}
                          >
                            {band}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap text-slate-700 dark:text-slate-300">
                            {formatDurationCompact(attempt.timeTakenSeconds)}
                          </td>
                          <td className="py-3 pl-3 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => onOpenAttempt(attempt)}
                              className="text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap"
                            >
                              Review
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
