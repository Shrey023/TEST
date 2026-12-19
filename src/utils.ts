import {
  getQuestionsForSet,
  getSectionDisplayName,
  QUESTION_MAP,
  QUESTION_SET_MAP,
  SECTION_ORDER,
  SECTIONS,
} from './questions';
import {
  ActiveTestState,
  AnswerMap,
  AttemptRecord,
  OptionOrderMap,
  Question,
  QuestionSetId,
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
  questionSet: QuestionSetId,
  strictMode: boolean,
  practiceMode: boolean,
  shuffle: boolean
): ActiveTestState {
  const setQuestions = getQuestionsForSet(questionSet);
  const setMeta = QUESTION_SET_MAP[questionSet];
  const questionOrder: string[] = [];
  const optionOrders: OptionOrderMap = {};

  for (const sectionId of SECTION_ORDER) {
    const sectionQuestions = setQuestions.filter((q) => q.section === sectionId);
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
    questionSet,
    startedAt: now,
    endTimeMs: practiceMode ? null : now + setMeta.durationSeconds * 1000,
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
  questions: Question[],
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

  for (const q of questions) {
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
  // Core Part 2 topics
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
  Ports: 'Revise default ports: 22 SSH, 25 SMTP, 53 DNS, 80 HTTP, 389 LDAP, 443 HTTPS, 445 SMB, 502 Modbus, 3389 RDP.',
  DNS: 'Review name-to-IP resolution and how DNS telemetry helps spot suspicious domains.',
  OSI: 'Map switches (L2), routers (L3), TCP/UDP (L4), and HTTP (L7) cleanly.',
  TCP: 'Trace the SYN, SYN-ACK, ACK sequence and connection teardown.',
  Linux: 'Practise log triage commands: tail -f, grep, awk, sort, uniq, and less.',
  'Web security': 'Review parameterised queries and how separation of data and code prevents injection.',
  'Phishing response': 'Walk through header/SPF/DKIM checks, endpoint triage, isolation, and org-wide purge.',
  'Impossible travel': 'Verify success status, MFA, VPN/corporate egress, and post-login actions before closing.',
  'Brute force': 'Treat a successful 4624 after 4625 bursts as a probable compromise and contain first.',
  'Alert tuning': 'Verify expected sources, obtain approval, document whitelists, and preserve anomaly detection.',
  // Harder Part 3 topics
  'Windows logon types': 'Memorise Logon Types: 2 interactive, 3 network, 5 service, and 10 RemoteInteractive (RDP).',
  'Persistence events': 'Contrast 7045 (new service), 4698 (scheduled task), 4720 (new user), and 4648 (explicit creds).',
  'MITRE ATT&CK': 'Review tactics order: Initial Access, Persistence, Lateral Movement, and Exfiltration.',
  'Email authentication': 'Differentiate SPF (sender IP), DKIM (signature), and DMARC (From alignment + policy).',
  'Alert analysis': 'Watch for suspicious parent-child chains like Office spawning PowerShell with encoded commands.',
  'Credential attacks': 'Understand how Kerberoasting requests SPN service tickets for offline password cracking.',
  'Password storage': 'Review per-password unique salts and why they defeat rainbow tables and duplicate detection.',
  'Pass-the-hash': 'Note how captured NTLM hashes allow authentication directly without cracking the plaintext.',
  'Incident response': 'Memorise NIST phases: Preparation, Detection & Analysis, Containment/Eradication/Recovery, Post-Incident.',
  'Web attacks': 'Distinguish stored XSS, reflected XSS, CSRF, SQLi, and path traversal.',
  Detection: 'Look for periodic callback intervals and consistent payload sizes when hunting C2 beacons.',
  'Pyramid of Pain': 'Remember TTPs sit at the top—hardest and costliest for attackers to change.',
  Subnetting: 'Calculate usable hosts as 2^(host bits) − 2 (network and broadcast addresses).',
  'DNS abuse': 'Spot DNS tunnelling via unusually high query volume and long random-looking subdomains.',
  'LAN attacks': 'Trace how spoofed ARP replies poison caches to enable LAN man-in-the-middle interception.',
  'OT security': 'Use passive monitoring or gentle agreed scans around fragile PLCs so production never stops.',
  Segmentation: 'Separate IT and OT with firewalls/DMZs following the Purdue model to contain outbreaks.',
  'Industrial protocols': 'Know Modbus TCP defaults to port 502 and lacks built-in authentication.',
  'Linux pipelines': 'Remember uniq -c only counts adjacent duplicates, so sort comes first.',
  'Malware triage': 'Isolate in EDR, preserve memory/evidence, and escalate before rebooting or closing.',
  Ransomware: 'Isolate immediately without wiping or rebooting, preserve evidence, and trigger IR before restoring.',
  'Intrusion sequence': 'Connect RDP (Type 10) + new service (7045) + cleared log (1102) and rely on forwarded SIEM logs.',
  Prioritisation: 'Triage by active impact and urgency: live encryption before unclicked phishing.',
  // Shared D, E, F topics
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
  questions: Question[],
  answers: AnswerMap,
  selfMarks: SelfMarkMap
): WeakTopic[] {
  const byTopic = new Map<
    string,
    { sections: Set<SectionId>; lost: number; max: number }
  >();

  for (const q of questions) {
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

export function getDisplayQuestionId(
  question: Question,
  questionSet: QuestionSetId
): string {
  if (questionSet === 'combined' && question.difficulty) {
    return `${question.displayId ?? question.id} (${question.difficulty === 'harder' ? 'Harder' : 'Core'})`;
  }
  return question.displayId ?? question.id;
}

export function buildResultsSummaryText(attempt: AttemptRecord): string {
  const setId: QuestionSetId = attempt.questionSet ?? 'core';
  const setMeta = QUESTION_SET_MAP[setId];
  const questions = getOrderedQuestions(attempt.questionOrder);
  const { totalScore, maxScore, sectionScores, selfMarkedCount, selfTotalCount } =
    computeScores(questions, attempt.answers, attempt.selfMarks);
  const pct = maxScore > 0 ? Math.round((totalScore / maxScore) * 1000) / 10 : 0;
  const band = getReadinessBand(maxScore > 0 ? (totalScore / maxScore) * 100 : 0);
  const weakTopics = getWeakTopics(questions, attempt.answers, attempt.selfMarks);

  const lines: string[] = [
    'SOC Mock Test Arena — Results Summary',
    `Date: ${formatShortDate(attempt.date)}`,
    `Set: ${setMeta.label}`,
    `Mode: ${attempt.practiceMode ? 'Practice (untimed)' : `Timed (${Math.round(setMeta.durationSeconds / 60)}m)`}${attempt.strictMode ? ' · Strict mode' : ''}${attempt.isShuffled ? ' · Shuffled' : ''}`,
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
    lines.push(
      `- Section ${sec.id} (${getSectionDisplayName(sec.id, setId)}): ${sc.earned}/${sc.max} (${secPct}%)`
    );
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
  return questionOrder
    .map((id) => QUESTION_MAP[id])
    .filter((q): q is Question => Boolean(q));
}
