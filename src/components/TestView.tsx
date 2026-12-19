import {
  KeyboardEvent,
  ClipboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Flag,
  Pause,
  Play,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { getSectionDisplayName, SECTION_MAP, SECTIONS, SQL_TABLES_NOTE } from '../questions';
import { ActiveTestState, Question, SectionId, ThemeMode } from '../types';
import {
  formatCountdown,
  getDisplayOptionOrder,
  getDisplayQuestionId,
  getOrderedQuestions,
  isQuestionAnswered,
  optionLetter,
} from '../utils';
import { ThemeToggle } from './ThemeToggle';

type TestViewProps = {
  session: ActiveTestState;
  remainingSeconds: number | null;
  theme: ThemeMode;
  onToggleTheme: () => void;
  strictWarning: { count: number; reason: string } | null;
  onDismissStrictWarning: () => void;
  onSelectOption: (questionId: string, originalOptionIndex: number) => void;
  onChangeText: (questionId: string, value: string) => void;
  onClearAnswer: (questionId: string) => void;
  onToggleFlag: (questionId: string) => void;
  onRevealExplanation: (questionId: string) => void;
  onNavigate: (nextIndex: number) => void;
  onRequestSubmit: () => void;
  onConfirmSubmit: () => void;
  onCancelSubmit: () => void;
  submitModalOpen: boolean;
};

export function TestView({
  session,
  remainingSeconds,
  theme,
  onToggleTheme,
  strictWarning,
  onDismissStrictWarning,
  onSelectOption,
  onChangeText,
  onClearAnswer,
  onToggleFlag,
  onRevealExplanation,
  onNavigate,
  onRequestSubmit,
  onConfirmSubmit,
  onCancelSubmit,
  submitModalOpen,
}: TestViewProps) {
  const orderedQuestions = useMemo(
    () => getOrderedQuestions(session.questionOrder),
    [session.questionOrder]
  );

  const currentQuestion: Question =
    orderedQuestions[session.currentIndex] ?? orderedQuestions[0];
  const currentSection = SECTION_MAP[currentQuestion.section];
  const isFlagged = session.flagged.includes(currentQuestion.id);
  const currentAnswer = session.answers[currentQuestion.id];
  const isAnswered = isQuestionAnswered(currentQuestion, session.answers);

  const [pasteNotice, setPasteNotice] = useState<string | null>(null);
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);

  // 60-second speak-out timer for behavioural questions
  const [speakSecondsLeft, setSpeakSecondsLeft] = useState(60);
  const [speakRunning, setSpeakRunning] = useState(false);
  const speakEndRef = useRef<number | null>(null);

  useEffect(() => {
    setPasteNotice(null);
    setSpeakRunning(false);
    speakEndRef.current = null;
    setSpeakSecondsLeft(60);
  }, [currentQuestion.id]);

  useEffect(() => {
    if (!speakRunning) return;
    const tick = () => {
      if (speakEndRef.current === null) return;
      const left = Math.max(0, Math.ceil((speakEndRef.current - Date.now()) / 1000));
      setSpeakSecondsLeft(left);
      if (left <= 0) {
        setSpeakRunning(false);
        speakEndRef.current = null;
      }
    };
    tick();
    const id = window.setInterval(tick, 200);
    return () => window.clearInterval(id);
  }, [speakRunning]);

  const toggleSpeakTimer = () => {
    if (speakRunning) {
      if (speakEndRef.current !== null) {
        const left = Math.max(0, Math.ceil((speakEndRef.current - Date.now()) / 1000));
        setSpeakSecondsLeft(left);
      }
      speakEndRef.current = null;
      setSpeakRunning(false);
    } else {
      const startFrom = speakSecondsLeft <= 0 ? 60 : speakSecondsLeft;
      setSpeakSecondsLeft(startFrom);
      speakEndRef.current = Date.now() + startFrom * 1000;
      setSpeakRunning(true);
    }
  };

  const resetSpeakTimer = () => {
    setSpeakRunning(false);
    speakEndRef.current = null;
    setSpeakSecondsLeft(60);
  };

  // Keyboard shortcuts: A-D choose option, N next, P previous, F flag
  useEffect(() => {
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (submitModalOpen || strictWarning) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'TEXTAREA' ||
          target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === 'n') {
        if (session.currentIndex < orderedQuestions.length - 1) {
          e.preventDefault();
          onNavigate(session.currentIndex + 1);
        }
      } else if (key === 'p') {
        if (session.currentIndex > 0) {
          e.preventDefault();
          onNavigate(session.currentIndex - 1);
        }
      } else if (key === 'f') {
        e.preventDefault();
        onToggleFlag(currentQuestion.id);
      } else if (
        (key === 'a' || key === 'b' || key === 'c' || key === 'd') &&
        (currentQuestion.type === 'mcq' || currentQuestion.type === 'scenario') &&
        currentQuestion.options
      ) {
        const displayPos = key.charCodeAt(0) - 97;
        const order = getDisplayOptionOrder(currentQuestion, session.optionOrders);
        const origIdx = order[displayPos];
        if (typeof origIdx === 'number') {
          e.preventDefault();
          onSelectOption(currentQuestion.id, origIdx);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    submitModalOpen,
    strictWarning,
    session.currentIndex,
    session.optionOrders,
    orderedQuestions.length,
    currentQuestion,
    onNavigate,
    onToggleFlag,
    onSelectOption,
  ]);

  // Tab inserts 4 spaces inside code textareas
  const handleCodeKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const currentVal = el.value;
      const spaces = '    ';
      const nextVal = currentVal.slice(0, start) + spaces + currentVal.slice(end);
      onChangeText(currentQuestion.id, nextVal);
      window.requestAnimationFrame(() => {
        el.selectionStart = start + spaces.length;
        el.selectionEnd = start + spaces.length;
      });
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    if (session.strictMode) {
      e.preventDefault();
      setPasteNotice('Pasting is disabled in Strict mode.');
    }
  };

  const answeredCount = useMemo(
    () =>
      orderedQuestions.reduce(
        (count, q) => count + (isQuestionAnswered(q, session.answers) ? 1 : 0),
        0
      ),
    [orderedQuestions, session.answers]
  );

  const unansweredCount = orderedQuestions.length - answeredCount;
  const flaggedCount = session.flagged.length;

  const groupedPalette = useMemo(() => {
    const groups: { sectionId: SectionId; items: { q: Question; index: number }[] }[] = [];
    for (const sec of SECTIONS) {
      const items: { q: Question; index: number }[] = [];
      orderedQuestions.forEach((q, idx) => {
        if (q.section === sec.id) {
          items.push({ q, index: idx });
        }
      });
      groups.push({ sectionId: sec.id, items });
    }
    return groups;
  }, [orderedQuestions]);

  // Timer color state (amber < 10 min = 600s, red < 5 min = 300s)
  const isUnder5 =
    !session.practiceMode && remainingSeconds !== null && remainingSeconds < 300;
  const isUnder10 =
    !session.practiceMode &&
    remainingSeconds !== null &&
    remainingSeconds >= 300 &&
    remainingSeconds < 600;

  const textValue = typeof currentAnswer === 'string' ? currentAnswer : '';
  const lineCount = textValue === '' ? 1 : textValue.split('\n').length;

  const optionOrder = getDisplayOptionOrder(currentQuestion, session.optionOrders);
  const showPracticeExplanation =
    session.practiceMode &&
    (((currentQuestion.type === 'mcq' || currentQuestion.type === 'scenario') &&
      typeof currentAnswer === 'number') ||
      ((currentQuestion.type === 'sql' ||
        currentQuestion.type === 'python' ||
        currentQuestion.type === 'behavioural') &&
        session.revealedExplanations.includes(currentQuestion.id)));

  const renderPaletteContent = () => (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-slate-600 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-sky-700 dark:bg-sky-400 inline-block" aria-hidden="true" />
          Current
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-emerald-100 dark:bg-emerald-900/60 border border-emerald-500/70 inline-block" aria-hidden="true" />
          Answered
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-amber-100 dark:bg-amber-900/50 border border-amber-500 inline-block" aria-hidden="true" />
          Flagged
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 inline-block" aria-hidden="true" />
          Unanswered
        </span>
      </div>

      <div className="space-y-4">
        {groupedPalette.map(({ sectionId, items }) => {
          return (
            <div key={sectionId} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                <span className="font-medium truncate">
                  {sectionId}. {getSectionDisplayName(sectionId, session.questionSet)}
                </span>
                <span className="font-mono tabular-nums shrink-0 ml-2">
                  {items.filter((i) => isQuestionAnswered(i.q, session.answers)).length}/
                  {items.length}
                </span>
              </div>
              <div className="grid grid-cols-6 gap-1.5">
                {items.map(({ q, index }) => {
                  const isCurrent = index === session.currentIndex;
                  const answered = isQuestionAnswered(q, session.answers);
                  const flagged = session.flagged.includes(q.id);

                  let cls =
                    'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500';
                  if (flagged) {
                    cls =
                      'bg-amber-100 dark:bg-amber-950/70 border-amber-500 dark:border-amber-400 text-amber-950 dark:text-amber-200';
                  } else if (answered) {
                    cls =
                      'bg-emerald-100 dark:bg-emerald-950/60 border-emerald-500/70 dark:border-emerald-500/70 text-emerald-950 dark:text-emerald-200';
                  }
                  if (isCurrent) {
                    cls =
                      'bg-sky-700 dark:bg-sky-400 border-sky-800 dark:border-sky-300 text-white dark:text-slate-950 ring-2 ring-sky-400/50 dark:ring-sky-300/60';
                  }

                  const statusLabel = [
                    isCurrent ? 'current' : '',
                    answered ? 'answered' : 'unanswered',
                    flagged ? 'flagged' : '',
                  ]
                    .filter(Boolean)
                    .join(', ');

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        onNavigate(index);
                        setMobilePaletteOpen(false);
                      }}
                      aria-label={`Question ${index + 1} (${getDisplayQuestionId(q, session.questionSet)}), ${statusLabel}`}
                      aria-current={isCurrent ? 'step' : undefined}
                      className={`relative h-9 rounded-md border text-xs font-mono tabular-nums font-medium transition-colors flex items-center justify-center ${cls}`}
                    >
                      <span>{index + 1}</span>
                      {flagged && !isCurrent && (
                        <span
                          className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-amber-600 dark:bg-amber-300"
                          aria-hidden="true"
                        />
                      )}
                      {flagged && isCurrent && (
                        <span
                          className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-amber-300 dark:bg-amber-800"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Compact Sticky Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-6">
          {/* Timer */}
          <div className="flex items-center gap-2.5 min-w-0">
            {session.practiceMode ? (
              <div className="font-mono text-base sm:text-lg font-semibold text-slate-800 dark:text-slate-100 whitespace-nowrap shrink-0">
                Untimed
              </div>
            ) : (
              <div
                className={`flex items-baseline gap-2 whitespace-nowrap shrink-0 ${
                  isUnder5
                    ? 'text-red-700 dark:text-red-400'
                    : isUnder10
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-slate-900 dark:text-slate-50'
                }`}
                aria-live={isUnder5 ? 'assertive' : 'off'}
              >
                <span className="font-mono tabular-nums text-xl sm:text-2xl font-bold tracking-tight">
                  {formatCountdown(remainingSeconds ?? 0)}
                </span>
                {isUnder5 && (
                  <span className="hidden sm:inline text-xs font-semibold">
                    Under 5 min
                  </span>
                )}
                {isUnder10 && (
                  <span className="hidden sm:inline text-xs font-semibold">
                    Under 10 min
                  </span>
                )}
              </div>
            )}

            <span
              className="hidden md:inline text-slate-300 dark:text-slate-700"
              aria-hidden="true"
            >
              |
            </span>
            <span className="hidden md:inline text-sm font-medium text-slate-700 dark:text-slate-300 truncate">
              Section {currentSection.id}:{' '}
              {getSectionDisplayName(currentSection.id, session.questionSet)}
            </span>
          </div>

          {/* Right cluster: Answered count + theme + submit */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="text-xs sm:text-sm font-mono tabular-nums text-slate-600 dark:text-slate-300 whitespace-nowrap">
              {answeredCount}/{orderedQuestions.length}{' '}
              <span className="hidden sm:inline">answered</span>
            </span>
            <div className="hidden sm:block">
              <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            </div>
            <button
              type="button"
              onClick={onRequestSubmit}
              className="px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
            >
              Submit
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 sm:py-8">
        {/* Mobile Section + Collapsible Palette Bar */}
        <div className="lg:hidden mb-4 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span className="font-medium truncate">
              Section {currentSection.id}:{' '}
              {getSectionDisplayName(currentSection.id, session.questionSet)}
            </span>
            {session.strictMode && (
              <span className="font-mono tabular-nums shrink-0">
                Switches: {session.tabSwitchCount}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobilePaletteOpen((v) => !v)}
              aria-expanded={mobilePaletteOpen}
              className="flex-1 flex items-center justify-between px-3.5 py-2.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
            >
              <span className="font-mono tabular-nums">
                Question {session.currentIndex + 1} of {orderedQuestions.length}
                {flaggedCount > 0 ? ` · ${flaggedCount} flagged` : ''}
              </span>
              {mobilePaletteOpen ? (
                <ChevronUp className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
            </button>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
          </div>
          {mobilePaletteOpen && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              {renderPaletteContent()}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Question Palette */}
          <aside
            aria-label="Question palette"
            className="hidden lg:block lg:col-span-4 xl:col-span-3 lg:sticky lg:top-24 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4"
          >
            <div className="flex items-baseline justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Questions
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {flaggedCount} flagged
              </span>
            </div>

            {renderPaletteContent()}

            {session.strictMode && (
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                <span>Strict mode active</span>
                <span className="font-mono tabular-nums font-medium">
                  {session.tabSwitchCount} switch{session.tabSwitchCount === 1 ? '' : 'es'}
                </span>
              </div>
            )}
          </aside>

          {/* Main Question Card */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-4">
            <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-8 space-y-6">
              {/* Quiet metadata line */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                    Q{session.currentIndex + 1} ·{' '}
                    {getDisplayQuestionId(currentQuestion, session.questionSet)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{currentQuestion.topic}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {currentQuestion.marks} mark{currentQuestion.marks === 1 ? '' : 's'}
                  </span>
                  {currentSection.selfMarked && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Self-marked</span>
                    </>
                  )}
                </div>

                {isFlagged && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 dark:text-amber-400">
                    <Flag className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    Flagged for review
                  </span>
                )}
              </div>

              {/* Scenario box (no thick left accent border) */}
              {currentQuestion.type === 'scenario' && currentQuestion.scenario && (
                <div className="rounded-lg border border-sky-200 dark:border-sky-800/80 bg-sky-50/75 dark:bg-sky-950/30 p-4 sm:p-5 space-y-1.5">
                  <div className="text-xs font-semibold text-sky-900 dark:text-sky-300">
                    Scenario
                  </div>
                  <p className="text-sm sm:text-[15px] leading-relaxed text-slate-800 dark:text-slate-200">
                    {currentQuestion.scenario}
                  </p>
                </div>
              )}

              {/* SQL table schema helper */}
              {currentQuestion.type === 'sql' && (
                <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 px-4 py-3 text-xs sm:text-sm font-mono text-slate-700 dark:text-slate-300 leading-relaxed">
                  {SQL_TABLES_NOTE}
                </div>
              )}

              {/* Question Prompt */}
              <h1 className="text-lg sm:text-xl font-semibold leading-snug text-slate-900 dark:text-slate-50 max-w-[72ch]">
                {currentQuestion.prompt}
              </h1>

              {/* MCQ / Scenario radio options */}
              {(currentQuestion.type === 'mcq' || currentQuestion.type === 'scenario') &&
                currentQuestion.options && (
                  <fieldset className="space-y-2.5">
                    <legend className="sr-only">Choose one option</legend>
                    {optionOrder.map((origIdx, displayIdx) => {
                      const optionText = currentQuestion.options![origIdx];
                      const selected = currentAnswer === origIdx;
                      const letter = optionLetter(displayIdx);
                      const isCorrectOption = origIdx === currentQuestion.answerIndex;
                      const revealResult =
                        session.practiceMode && typeof currentAnswer === 'number';

                      let borderClass =
                        'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60';
                      if (revealResult && isCorrectOption) {
                        borderClass =
                          'border-emerald-500 dark:border-emerald-400 bg-emerald-50/70 dark:bg-emerald-950/35';
                      } else if (revealResult && selected && !isCorrectOption) {
                        borderClass =
                          'border-rose-500 dark:border-rose-400 bg-rose-50/70 dark:bg-rose-950/35';
                      } else if (selected) {
                        borderClass =
                          'border-sky-600 dark:border-sky-400 bg-sky-50/70 dark:bg-sky-950/35';
                      }

                      return (
                        <label
                          key={origIdx}
                          className={`flex items-start gap-3.5 rounded-lg border p-3.5 sm:p-4 transition-colors cursor-pointer ${borderClass}`}
                        >
                          <input
                            type="radio"
                            name={`q-${currentQuestion.id}`}
                            value={origIdx}
                            checked={selected}
                            onChange={() => onSelectOption(currentQuestion.id, origIdx)}
                            className="sr-only"
                          />
                          <span
                            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-mono font-semibold ${
                              revealResult && isCorrectOption
                                ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-400 dark:bg-emerald-400 dark:text-slate-950'
                                : revealResult && selected && !isCorrectOption
                                  ? 'border-rose-600 bg-rose-600 text-white dark:border-rose-400 dark:bg-rose-400 dark:text-slate-950'
                                  : selected
                                    ? 'border-sky-700 bg-sky-700 text-white dark:border-sky-400 dark:bg-sky-400 dark:text-slate-950'
                                    : 'border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300'
                            }`}
                            aria-hidden="true"
                          >
                            {letter}
                          </span>
                          <span className="flex-1 text-sm sm:text-[15px] leading-relaxed text-slate-800 dark:text-slate-200">
                            {optionText}
                          </span>
                          {revealResult && isCorrectOption && (
                            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0 self-center">
                              Correct
                            </span>
                          )}
                          {revealResult && selected && !isCorrectOption && (
                            <span className="text-xs font-semibold text-rose-700 dark:text-rose-400 shrink-0 self-center">
                              Your choice
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </fieldset>
                )}

              {/* SQL / Python monospace code editor */}
              {(currentQuestion.type === 'sql' || currentQuestion.type === 'python') && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
                    <label htmlFor={`editor-${currentQuestion.id}`} className="font-medium">
                      {currentQuestion.type === 'sql' ? 'SQL query editor' : 'Python code editor'}
                      {' · '}Tab inserts 4 spaces
                    </label>
                    <span className="font-mono tabular-nums">
                      {lineCount} line{lineCount === 1 ? '' : 's'}
                    </span>
                  </div>
                  <textarea
                    id={`editor-${currentQuestion.id}`}
                    value={textValue}
                    onChange={(e) => {
                      setPasteNotice(null);
                      onChangeText(currentQuestion.id, e.target.value);
                    }}
                    onKeyDown={handleCodeKeyDown}
                    onPaste={handlePaste}
                    spellCheck={false}
                    autoCapitalize="off"
                    autoCorrect="off"
                    rows={currentQuestion.type === 'sql' ? 8 : 11}
                    placeholder={
                      currentQuestion.type === 'sql'
                        ? 'SELECT ...\nFROM logins\nWHERE ...'
                        : 'def solution(...):\n    ...'
                    }
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 font-mono text-sm leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 resize-y"
                  />
                  {pasteNotice && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-amber-700 dark:text-amber-400"
                    >
                      {pasteNotice}
                    </p>
                  )}
                </div>
              )}

              {/* Behavioural textarea + 60s speak-out timer */}
              {currentQuestion.type === 'behavioural' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4">
                    <div className="space-y-0.5">
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        60-second speak-out timer
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        Practise delivering your answer aloud in one minute.
                      </p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`font-mono tabular-nums text-xl font-bold min-w-[3.5rem] text-right ${
                          speakSecondsLeft === 0
                            ? 'text-red-700 dark:text-red-400'
                            : speakSecondsLeft <= 15
                              ? 'text-amber-700 dark:text-amber-400'
                              : 'text-slate-900 dark:text-slate-100'
                        }`}
                        aria-live="polite"
                      >
                        {formatCountdown(speakSecondsLeft)}
                      </span>
                      <button
                        type="button"
                        onClick={toggleSpeakTimer}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 transition-colors min-h-[36px]"
                      >
                        {speakRunning ? (
                          <>
                            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Stop</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{speakSecondsLeft === 0 ? 'Restart' : 'Start'}</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={resetSpeakTimer}
                        aria-label="Reset 60-second timer"
                        className="inline-flex items-center justify-center p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors min-h-[36px] min-w-[36px]"
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor={`behavioural-${currentQuestion.id}`}
                      className="block text-xs font-medium text-slate-600 dark:text-slate-400"
                    >
                      Draft your talking points or full answer (hints stay hidden until review)
                    </label>
                    <textarea
                      id={`behavioural-${currentQuestion.id}`}
                      value={textValue}
                      onChange={(e) => {
                        setPasteNotice(null);
                        onChangeText(currentQuestion.id, e.target.value);
                      }}
                      onPaste={handlePaste}
                      rows={6}
                      placeholder="Outline Situation, Action, and Result..."
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 text-sm sm:text-[15px] leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 resize-y"
                    />
                    {pasteNotice && (
                      <p
                        role="alert"
                        className="text-xs font-medium text-amber-700 dark:text-amber-400"
                      >
                        {pasteNotice}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Practice mode explanation trigger for open-ended questions */}
              {session.practiceMode &&
                (currentQuestion.type === 'sql' ||
                  currentQuestion.type === 'python' ||
                  currentQuestion.type === 'behavioural') &&
                !showPracticeExplanation && (
                  <div>
                    <button
                      type="button"
                      onClick={() => onRevealExplanation(currentQuestion.id)}
                      className="px-3.5 py-2 text-xs font-semibold rounded-lg border border-sky-300 dark:border-sky-700 text-sky-800 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/40 transition-colors"
                    >
                      Show explanation
                    </button>
                  </div>
                )}

              {/* Practice mode immediate explanation */}
              {showPracticeExplanation && (
                <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span>Explanation</span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                    {currentQuestion.explanation}
                  </p>
                  {currentQuestion.modelAnswer && (
                    <pre className="mt-2 overflow-x-auto rounded-md border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200">
                      {currentQuestion.modelAnswer}
                    </pre>
                  )}
                </div>
              )}

              {/* Action Footer */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleFlag(currentQuestion.id)}
                    aria-pressed={isFlagged}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors min-h-[40px] ${
                      isFlagged
                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                        : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Flag
                      className={`w-4 h-4 shrink-0 ${isFlagged ? 'fill-current' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{isFlagged ? 'Flagged' : 'Flag for review'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onClearAnswer(currentQuestion.id)}
                    disabled={!isAnswered}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors min-h-[40px]"
                  >
                    <Trash2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Clear answer</span>
                  </button>
                </div>

                <div className="flex items-center gap-2 ml-auto">
                  <button
                    type="button"
                    onClick={() => onNavigate(session.currentIndex - 1)}
                    disabled={session.currentIndex === 0}
                    className="inline-flex items-center gap-1 px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors min-h-[40px]"
                  >
                    <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Previous</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate(session.currentIndex + 1)}
                    disabled={session.currentIndex === orderedQuestions.length - 1}
                    className="inline-flex items-center gap-1 px-4 py-2 text-sm font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 disabled:opacity-45 disabled:cursor-not-allowed transition-colors min-h-[40px]"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>

            {/* Quiet keyboard shortcut line */}
            <p className="text-xs text-slate-500 dark:text-slate-400 px-1">
              Shortcuts: A–D choose option · N next · P previous · F flag for review
            </p>
          </div>
        </div>
      </main>

      {/* Strict Mode Focus Warning Modal */}
      {strictWarning && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="strict-warning-title"
          aria-describedby="strict-warning-desc"
        >
          <div className="w-full max-w-md rounded-xl border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 p-6 space-y-4 shadow-xl">
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <h2
                  id="strict-warning-title"
                  className="text-base font-semibold text-slate-900 dark:text-slate-100"
                >
                  Focus loss recorded
                </h2>
                <p
                  id="strict-warning-desc"
                  className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed"
                >
                  Strict mode detected that {strictWarning.reason}. This has been recorded
                  on your attempt summary.
                </p>
              </div>
            </div>
            <div className="rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-4 py-2.5 text-sm font-mono tabular-nums text-amber-900 dark:text-amber-200">
              Total tab / focus switches: {strictWarning.count}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onDismissStrictWarning}
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 transition-colors"
              >
                Return to test
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submit Confirmation Modal */}
      {submitModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-modal-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 space-y-5 shadow-xl">
            <div className="space-y-1.5">
              <h2
                id="submit-modal-title"
                className="text-lg font-semibold text-slate-900 dark:text-slate-100"
              >
                Submit test?
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Once submitted, your answers are locked and you will move to results and
                self-marking.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-3">
                <div className="font-mono tabular-nums text-xl font-bold text-slate-900 dark:text-slate-100">
                  {answeredCount}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Answered
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-3">
                <div
                  className={`font-mono tabular-nums text-xl font-bold ${
                    unansweredCount > 0
                      ? 'text-rose-700 dark:text-rose-400'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {unansweredCount}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Unanswered
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 p-3">
                <div
                  className={`font-mono tabular-nums text-xl font-bold ${
                    flaggedCount > 0
                      ? 'text-amber-700 dark:text-amber-400'
                      : 'text-slate-900 dark:text-slate-100'
                  }`}
                >
                  {flaggedCount}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Flagged
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onCancelSubmit}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Continue test
              </button>
              <button
                type="button"
                onClick={onConfirmSubmit}
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-500 dark:hover:bg-sky-400 text-white dark:text-slate-950 transition-colors"
              >
                Submit now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
