const STORAGE_KEY = 'baybayinscribe.device-progress';

type QuizAttemptRecord = { attempt: number; score: number; total: number };

type DeviceProgress = {
  modules: string[];
  quizzes: Record<string, QuizAttemptRecord[]>;
};

const empty = (): DeviceProgress => ({ modules: [], quizzes: {} });

function read(): DeviceProgress {
  if (typeof window === 'undefined') return empty();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return empty();
    const parsed = JSON.parse(raw) as Partial<DeviceProgress>;
    const modules = Array.isArray(parsed.modules)
      ? parsed.modules.filter((id): id is string => typeof id === 'string')
      : [];
    const quizzes: Record<string, QuizAttemptRecord[]> = {};
    if (parsed.quizzes && typeof parsed.quizzes === 'object') {
      for (const [quizId, rows] of Object.entries(parsed.quizzes)) {
        if (!Array.isArray(rows)) continue;
        quizzes[quizId] = rows.filter((row): row is QuizAttemptRecord =>
          !!row && typeof row.attempt === 'number' && typeof row.score === 'number' && typeof row.total === 'number'
        );
      }
    }
    return { modules, quizzes };
  } catch {
    return empty();
  }
}

function write(progress: DeviceProgress) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function readFinishedModules(): string[] {
  return read().modules;
}

export function rememberFinishedModule(moduleId: string): string[] {
  const progress = read();
  if (!progress.modules.includes(moduleId)) progress.modules.push(moduleId);
  write(progress);
  return progress.modules;
}

export function readQuizAttempts(quizId: string): { attempt: number; score: number }[] {
  return (read().quizzes[quizId] ?? []).map(({ attempt, score }) => ({ attempt, score }));
}

export function rememberQuizAttempt(quizId: string, score: number, total: number): { attempt: number; score: number }[] {
  const progress = read();
  const rows = progress.quizzes[quizId] ?? [];
  rows.push({ attempt: rows.length + 1, score, total });
  progress.quizzes[quizId] = rows;
  write(progress);
  return rows.map(({ attempt, score: savedScore }) => ({ attempt, score: savedScore }));
}
