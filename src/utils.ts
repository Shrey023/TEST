import { QUESTION_MAP, QUESTIONS, SECTION_ORDER, SECTIONS } from './questions';
import {
  ActiveTestState,
  AnswerMap,
  AttemptRecord,
  OptionOrderMap,
  Question,
  ReadinessBand,
  SectionId,
  SectionScore,
  SelfMarkMap,
} from './types';

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildTestSession(
  strictMode: boolean,
  practiceMode: boolean,
  shuffle: boolean,
  durationSeconds: number
): ActiveTestState {
  const questionOrder: string[] = [];
  const optionOrders: OptionOrderMap = {};

  for (const sectionId of SECTION_ORDER) {
    const sectionQuestions = QUESTIONS.filter((q) => q.section === sectionId);
    const ordered = shuffle ? shuffleArray(sectionQuestions) : sectionQuestions;
    for (const q of ordered) {
      questionOrder.push(q.id);
      if (q.options && q.options.length > 0) {
        const indices = q.options.map((_, idx) => idx);
        optionOrders[q.id] = shuffle ? shuffleArray(indices) : indices;
      }
    }
  }

  const now = Date.now();
  return {
    attemptId: `attempt-${now}-${Math.random().toString(36).slice(2, 8)}`,
    startedAt: now,
    endTimeMs: practiceMode ? null : now + durationSeconds * 1000,
    strictMode,
    practiceMode,
    questionOrder,
    optionOrders,
    answers: {},
    flagged: [],
    revealedExplanations: [],
    currentIndex: 0,
    tabSwitchCount: 0,
    questionTimeMs: {},
    lastQuestionEnteredAt: now,
    isShuffled: shuffle,
  };
}

export function isQuestionAnswered(question: Question, answers: AnswerMap): boolean {
  const value = answers[question.id];
  if (question.type === 'mcq' || question.type === 'scenario') {
    return typeof value === 'number';
  }
  return typeof value === 'string' && value.trim().length > 0;
}

export function isSelfMarkedQuestion(question: Question): boolean {
  return (
    question.type === 'sql' ||
    question.type === 'python' ||
    question.type === 'behavioural'
  );
}

export function getEarnedMarks(
  question: Question,
  answers: AnswerMap,
  selfMarks: SelfMarkMap
): number {
  if (isSelfMarkedQuestion(question)) {
    const val = selfMarks[question.id];
    if (typeof val !== 'number') return 0;
    return Math.max(0, Math.min(question.marks, val));
  }
  const chosen = answers[question.id];
  if (typeof chosen === 'number' && chosen === question.answerIndex) {
    return question.marks;
  }
  return 0;
}

export function computeScores(
  answers: AnswerMap,
  selfMarks: SelfMarkMap
): {
  totalScore: number;
  maxScore: number;
  sectionScores: Record<SectionId, SectionScore>;
  autoScore: number;
  autoMax: number;
  selfScore: number;
  selfMax: number;
  selfMarkedCount: number;
  selfTotalCount: number;
} {
  const sectionScores = SECTION_ORDER.reduce(
    (acc, sec) => {
      acc[sec] = { earned: 0, max: 0 };
      return acc;
    },
    {} as Record<SectionId, SectionScore>
  );

  let totalScore = 0;
  let maxScore = 0;
  let autoScore = 0;
  let autoMax = 0;
  let selfScore = 0;
  let selfMax = 0;
  let selfMarkedCount = 0;
  let selfTotalCount = 0;

  for (const q of QUESTIONS) {
    const earned = getEarnedMarks(q, answers, selfMarks);
    sectionScores[q.section].earned += earned;
    sectionScores[q.section].max += q.marks;
    totalScore += earned;
    maxScore += q.marks;

    if (isSelfMarkedQuestion(q)) {
      selfTotalCount += 1;
      selfMax += q.marks;
      selfScore += earned;
      if (typeof selfMarks[q.id] === 'number') {
        selfMarkedCount += 1;
      }
    } else {
      autoMax += q.marks;
      autoScore += earned;
    }
  }

  return {
    totalScore,
    maxScore,
    sectionScores,
    autoScore,
    autoMax,
    selfScore,
    selfMax,
    selfMarkedCount,
    selfTotalCount,
  };
}

export function getReadinessBand(percentage: number): ReadinessBand {
  if (percentage >= 75) return 'Ready';
  if (percentage >= 55) return 'Nearly there';
  return 'Needs focus';
}

export type WeakTopic = {
  topic: string;
  sections: SectionId[];
  lost: number;
  max: number;
  suggestion: string;
};

const TOPIC_SUGGESTIONS: Record<string, string> = {
  SIEM: 'Review how SIEMs ingest, normalise, correlate logs, and retain historical telemetry.',
  'CIA triad': 'Revisit confidentiality, integrity, and availability with concrete SOC examples.',
  'IDS vs IPS': 'Compare passive alerting (IDS) with inline blocking (IPS) and placement in the network.',
  'Windows events': 'Memorise key Security IDs: 4624, 4625, 4672, 4688, 4720, and 1102.',
  'IOC vs TTP': 'Distinguish atomic indicators (IP, hash, domain) from attacker behaviours (MITRE ATT&CK).',
  Attacks: 'Brush up on phishing, SYN floods, and common initial access or DoS patterns.',
  'Alert quality': 'Contrast false positives, false negatives, true positives, and why missed attacks hurt most.',
  Authentication: 'Remember MFA requires two distinct factor categories (know, have, are).',
  Tools: 'Review core SOC tooling roles: SIEM, SOAR, EDR, IDS/IPS, VPN, and proxy.',
  Containment: 'Practise balancing fast network isolation with volatile evidence preservation.',
  Principles: 'Apply least privilege to account permissions and blast-radius reduction.',
  Ports: 'Revise default ports: 22 SSH, 25 SMTP, 53 DNS, 80 HTTP, 443 HTTPS.',
  DNS: 'Review name-to-IP resolution and how DNS telemetry helps spot suspicious domains.',
  OSI: 'Map switches (L2), routers (L3), TCP/UDP (L4), and HTTP (L7) cleanly.',
  TCP: 'Trace the SYN, SYN-ACK, ACK sequence and connection teardown.',
  Linux: 'Practise log triage commands: tail -f, grep, awk, sort, uniq, and less.',
  'Web security': 'Review parameterised queries and how separation of data and code prevents injection.',
  'Phishing response': 'Walk through header/SPF/DKIM checks, endpoint triage, isolation, and org-wide purge.',
  'Impossible travel': 'Verify success status, MFA, VPN/corporate egress, and post-login actions before closing.',
  'Brute force': 'Treat a successful 4624 after 4625 bursts as a probable compromise and contain first.',
  'Alert tuning': 'Verify expected sources, obtain approval, document whitelists, and preserve anomaly detection.',
  'GROUP BY': 'Practise filtering rows with WHERE before aggregating with COUNT and sorting with ORDER BY.',
  HAVING: 'Remember WHERE filters rows before grouping while HAVING filters groups after aggregation.',
  'DISTINCT, password spraying': 'Use COUNT(DISTINCT username) grouped by ip to detect spraying patterns.',
  'Log parsing, dictionary': 'Practise safe string splitting, missing-field guards, and dict.get() counting.',
  Stack: 'Trace LIFO push/pop matching for nested bracket sequences and empty-stack edge cases.',
  'Hash map': 'Practise O(n) single-pass lookups using a dictionary to store previously seen values.',
  'Strings, counting': 'Build frequency counts first, then iterate the original string to preserve order.',
  Introduction: 'Tighten a 60-second pitch covering education, one hands-on lab/project, and SOC fit.',
  Motivation: 'Connect Tetra Pak’s food and packaging production systems to supply-chain security.',
  Pressure: 'Structure your story with STAR: Situation, Task, Action, Result, plus what you learned.',
  Communication: 'Lead with plain-language impact, actions taken, and what is needed next—no jargon.',
};

export function getWeakTopics(
  answers: AnswerMap,
  selfMarks: SelfMarkMap
): WeakTopic[] {
  const byTopic = new Map<
    string,
    { sections: Set<SectionId>; lost: number; max: number }
  >();

  for (const q of QUESTIONS) {
    const earned = getEarnedMarks(q, answers, selfMarks);
    const lost = q.marks - earned;
    const entry = byTopic.get(q.topic) ?? {
      sections: new Set<SectionId>(),
      lost: 0,
      max: 0,
    };
    entry.sections.add(q.section);
    entry.lost += lost;
    entry.max += q.marks;
    byTopic.set(q.topic, entry);
  }

  const weak: WeakTopic[] = [];
  for (const [topic, info] of byTopic.entries()) {
    if (info.lost > 0) {
      weak.push({
        topic,
        sections: Array.from(info.sections),
        lost: info.lost,
        max: info.max,
        suggestion:
          TOPIC_SUGGESTIONS[topic] ??
          `Revise ${topic} and re-attempt related questions in the next run.`,
      });
    }
  }

  return weak.sort((a, b) => b.lost - a.lost || b.lost / b.max - a.lost / a.max);
}

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDurationCompact(totalSeconds: number): string {
  const safe = Math.max(0, Math.round(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs}s`;
  if (secs === 0) return `${mins}m`;
  return `${mins}m ${secs}s`;
}

export function formatShortDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function optionLetter(index: number): string {
  return String.fromCharCode(65 + index);
}

export function buildResultsSummaryText(attempt: AttemptRecord): string {
  const { totalScore, maxScore, sectionScores, selfMarkedCount, selfTotalCount } =
    computeScores(attempt.answers, attempt.selfMarks);
  const pct = maxScore > 0 ? Math.round((totalScore / maxScore) * 1000) / 10 : 0;
  const band = getReadinessBand((totalScore / maxScore) * 100);
  const weakTopics = getWeakTopics(attempt.answers, attempt.selfMarks);

  const lines: string[] = [
    'SOC Mock Test Arena — Results Summary',
    `Date: ${formatShortDate(attempt.date)}`,
    `Mode: ${attempt.practiceMode ? 'Practice (untimed)' : 'Timed (45m)'}${attempt.strictMode ? ' · Strict mode' : ''}${attempt.isShuffled ? ' · Shuffled' : ''}`,
    `Total Score: ${totalScore} / ${maxScore} (${pct.toFixed(1)}%) — ${band}`,
    `Time Taken: ${formatDurationCompact(attempt.timeTakenSeconds)}`,
    `Tab / Focus Switches: ${attempt.tabSwitchCount}`,
  ];

  if (selfMarkedCount < selfTotalCount) {
    lines.push(
      `Note: ${selfTotalCount - selfMarkedCount} of ${selfTotalCount} self-marked questions still unmarked (counted as 0).`
    );
  }

  lines.push('', 'Section Breakdown:');
  for (const sec of SECTIONS) {
    const sc = sectionScores[sec.id];
    const secPct = sc.max > 0 ? Math.round((sc.earned / sc.max) * 100) : 0;
    lines.push(`- Section ${sec.id} (${sec.shortName}): ${sc.earned}/${sc.max} (${secPct}%)`);
  }

  lines.push('', 'Weak Topics:');
  if (weakTopics.length === 0) {
    lines.push('- None (full marks achieved across all topics).');
  } else {
    for (const wt of weakTopics.slice(0, 8)) {
      lines.push(`- ${wt.topic}: lost ${wt.lost}/${wt.max} marks — ${wt.suggestion}`);
    }
  }

  return lines.join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function getDisplayOptionOrder(
  question: Question,
  optionOrders: OptionOrderMap
): number[] {
  const custom = optionOrders[question.id];
  if (custom && question.options && custom.length === question.options.length) {
    return custom;
  }
  return question.options ? question.options.map((_, i) => i) : [];
}

export function getOrderedQuestions(questionOrder: string[]): Question[] {
  const found = questionOrder
    .map((id) => QUESTION_MAP[id])
    .filter((q): q is Question => Boolean(q));
  return found.length === QUESTIONS.length ? found : QUESTIONS;
}
