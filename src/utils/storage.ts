import { DoctorProgress, PersistedState } from '../types';

const STORAGE_KEY = 'is_exam_command_center_v1';

export function createInitialDoctorProgress(): DoctorProgress {
  return {
    definitions: {},
    mcq: {},
    completions: {},
    trueFalse: {},
    applied: {
      part1Input: '',
      part1Correct: false,
      part2Input: '',
      part2Correct: false,
      part3Input: '',
      part3Correct: false,
      part3Revealed: false,
    },
  };
}

export function createDefaultState(): PersistedState {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return {
    version: 1,
    doctor: createInitialDoctorProgress(),
    bank: {
      masteredIds: [],
      weakIds: [],
      bookmarkedIds: [],
      mcqAnswers: {},
      tfAnswers: {},
      revealedIds: [],
    },
    settings: {
      lang: 'BOTH',
      quality: prefersReduced ? 'off' : 'ultra',
      theme: 'dark',
      sound: true,
    },
  };
}

export function loadState(): PersistedState {
  const fallback = createDefaultState();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      version: 1,
      doctor: {
        ...fallback.doctor,
        ...(parsed.doctor || {}),
        applied: {
          ...fallback.doctor.applied,
          ...(parsed.doctor?.applied || {}),
        },
      },
      bank: {
        ...fallback.bank,
        ...(parsed.bank || {}),
      },
      settings: {
        ...fallback.settings,
        ...(parsed.settings || {}),
      },
    };
  } catch {
    return fallback;
  }
}

export function saveState(state: PersistedState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

export function exportProgressJson(state: PersistedState): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    app: 'Information Systems Exam Command Center',
    ...state,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `is-exam-progress-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
