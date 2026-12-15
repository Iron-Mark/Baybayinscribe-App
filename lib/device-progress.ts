const STORAGE_KEY = 'baybayinscribe.device-progress';

export type SavedQuizMiss = {
  id?: string;
  question: string;
  yourAnswer: string;
  correctAnswer: string;
  lessonId?: string;
  lessonName?: string;
};

type QuizAttemptRecord = {
  attempt: number;
  score: number;
  total: number;
  missed?: SavedQuizMiss[];
};

export type SavedQuizAttempt = {
  attempt: number;
  score: number;
  total: number;
  missed?: SavedQuizMiss[];
};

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
        quizzes[quizId] = rows.flatMap((row) => {
          if (!row || typeof row.attempt !== 'number' || typeof row.score !== 'number' || typeof row.total !== 'number') {
            return [];
          }
          const missed = Array.isArray(row.missed)
            ? row.missed.flatMap((item) => {
                if (
                  !item ||
                  typeof item.question !== 'string' ||
                  typeof item.yourAnswer !== 'string' ||
                  typeof item.correctAnswer !== 'string'
                ) {
                  return [];
                }
                return [{
                  id: typeof item.id === 'string' ? item.id : undefined,
                  question: item.question,
                  yourAnswer: item.yourAnswer,
                  correctAnswer: item.correctAnswer,
                  lessonId: typeof item.lessonId === 'string' ? item.lessonId : undefined,
                  lessonName: typeof item.lessonName === 'string' ? item.lessonName : undefined,
                }];
              })
            : undefined;
          return [{ attempt: row.attempt, score: row.score, total: row.total, missed }];
        });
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

export function readQuizAttempts(quizId: string): SavedQuizAttempt[] {
  return (read().quizzes[quizId] ?? []).map((row) => ({
    attempt: row.attempt,
    score: row.score,
    total: row.total,
    missed: row.missed,
  }));
}

export function rememberQuizAttempt(
  quizId: string,
  score: number,
  total: number,
  missed?: SavedQuizMiss[],
): SavedQuizAttempt[] {
  const progress = read();
  const rows = progress.quizzes[quizId] ?? [];
  rows.push({
    attempt: rows.length + 1,
    score,
    total,
    missed: missed?.map((item) => ({
      id: item.id,
      question: item.question,
      yourAnswer: item.yourAnswer,
      correctAnswer: item.correctAnswer,
      lessonId: item.lessonId,
      lessonName: item.lessonName,
    })),
  });
  progress.quizzes[quizId] = rows;
  write(progress);
  return readQuizAttempts(quizId);
}
