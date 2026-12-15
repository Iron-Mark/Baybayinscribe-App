import { lessonForQuizItem } from "@/lib/recognition-reading";

export type QuizReviewQuestion = {
  id?: string | null;
  question?: string | null;
  description?: string | null;
  type?: string | null;
  options?: unknown;
  correct_answer?: string | null;
  character?: string | null;
};

export type QuizReviewAnswer = {
  quiz_question_id: string;
  is_correct: boolean;
  user_answer: string | null;
};

export type QuizReviewItem = {
  id: string;
  question: string;
  yourAnswer: string;
  correctAnswer: string;
  lessonId?: string;
  lessonName?: string;
};

export function readableQuestion(text: string): string {
  return text.replaceAll("==", "").trim();
}

export function correctAnswerText(question: QuizReviewQuestion): string {
  const type = question.type ?? "";
  const options = Array.isArray(question.options)
    ? question.options.filter((option): option is string => typeof option === "string")
    : [];
  if (type === "MCQ" || type === "multipleChoice") {
    const raw = question.correct_answer ?? "";
    const index = Number(raw);
    if (Number.isInteger(index) && String(index) === raw.trim() && options[index] != null) {
      return options[index];
    }
    if (options.includes(raw)) return raw;
  }
  if ((type === "SKT" || type === "sketch") && question.character) {
    return question.character;
  }
  return question.correct_answer ?? "";
}

export function quizResultLabel(correct: number, total: number): string {
  const safeCorrect = Number.isFinite(correct) ? Math.max(0, Math.floor(correct)) : 0;
  const safeTotal = Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0;
  return `${safeCorrect} / ${safeTotal}`;
}

export function quizIncorrectCount(correct: number, total: number, recordedIncorrect: number): number {
  if (!Number.isFinite(total) || total <= 0) {
    return Number.isFinite(recordedIncorrect) ? Math.max(0, recordedIncorrect) : 0;
  }
  const safeCorrect = Number.isFinite(correct) ? Math.max(0, correct) : 0;
  return Math.max(0, Math.floor(total) - Math.floor(safeCorrect));
}

export function quizResultPercent(correct: number, total: number): number {
  if (!Number.isFinite(correct) || !Number.isFinite(total) || total <= 0) return 0;
  return Math.max(0, Math.min(100, (correct / total) * 100));
}

export function reviewMissedQuestions(
  questions: QuizReviewQuestion[],
  answers: QuizReviewAnswer[],
): QuizReviewItem[] {
  const latest = new Map<string, QuizReviewAnswer>();
  for (const answer of answers) latest.set(answer.quiz_question_id, answer);

  const missed: QuizReviewItem[] = [];
  questions.forEach((question, index) => {
    const id = question.id ?? `question-${index}`;
    const answer = latest.get(id);
    if (answer?.is_correct) return;
    const prompt = readableQuestion(question.question || question.description || "Question");
    const correctAnswer = correctAnswerText(question);
    const lesson = lessonForQuizItem(prompt, correctAnswer);
    missed.push({
      id,
      question: prompt || "Question",
      yourAnswer: answer?.user_answer?.trim() ? answer.user_answer : "Not answered",
      correctAnswer,
      lessonId: lesson?.id,
      lessonName: lesson?.name,
    });
  });
  return missed;
}
