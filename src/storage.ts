import { ActiveTestState, AttemptRecord, ThemeMode } from './types';

const KEYS = {
  HISTORY: 'soc_mock_arena_history_v1',
  ACTIVE_TEST: 'soc_mock_arena_active_test_v1',
  THEME: 'soc_mock_arena_theme_v1',
};

const memoryStore: Record<string, string> = {};

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStore[key] ?? null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    memoryStore[key] = value;
  }
}

function safeRemove(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    delete memoryStore[key];
  }
}

export function loadHistory(): AttemptRecord[] {
  const raw = safeGet(KEYS.HISTORY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveHistory(records: AttemptRecord[]): void {
  try {
    safeSet(KEYS.HISTORY, JSON.stringify(records));
  } catch {
    // ignore serialization error
  }
}

export function upsertHistoryRecord(record: AttemptRecord): AttemptRecord[] {
  const current = loadHistory();
  const idx = current.findIndex((item) => item.id === record.id);
  const next =
    idx >= 0
      ? current.map((item, i) => (i === idx ? record : item))
      : [...current, record];
  saveHistory(next);
  return next;
}

export function loadActiveTest(): ActiveTestState | null {
  const raw = safeGet(KEYS.ACTIVE_TEST);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as ActiveTestState;
    if (
      !parsed ||
      typeof parsed.attemptId !== 'string' ||
      !Array.isArray(parsed.questionOrder) ||
      parsed.questionOrder.length === 0
    ) {
      return null;
    }
    return {
      ...parsed,
      questionSet:
        parsed.questionSet === 'harder' ||
        parsed.questionSet === 'core' ||
        parsed.questionSet === 'combined'
          ? parsed.questionSet
          : 'core',
    };
  } catch {
    return null;
  }
}

export function saveActiveTest(state: ActiveTestState): void {
  try {
    safeSet(KEYS.ACTIVE_TEST, JSON.stringify(state));
  } catch {
    // ignore
  }
}

export function clearActiveTest(): void {
  safeRemove(KEYS.ACTIVE_TEST);
}

export function loadTheme(): ThemeMode {
  const saved = safeGet(KEYS.THEME);
  if (saved === 'light' || saved === 'dark') return saved;
  try {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  safeSet(KEYS.THEME, theme);
}
