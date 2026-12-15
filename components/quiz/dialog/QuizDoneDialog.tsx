import React from "react";
import Link from "next/link";
import { Button } from "../../ui/button";
import { Progress } from "../../ui/progress";
import { BarChart, CheckCircle, XCircle } from "lucide-react";
import Image from "next/image";

import ButtyPhone from "@/public/images/ButtyPhone.webp";
import { quizIncorrectCount, quizResultLabel, quizResultPercent, type QuizReviewItem } from "@/lib/quiz/review";
import { QuizReviewList } from "@/components/quiz/QuizReviewList";

interface QuizDoneDialogProps {
  quizTitle: string;
  correctPercentage: number;
  authorName: string;
  scoreEarned: number;
  correctAnswers: number;
  incorrectAnswers: number;
  totalQuestions?: number;
  isOpen: boolean;
  review?: QuizReviewItem[];
  onOpen?: () => void;
  onClose?: () => void;
  onRetry?: () => void;
  lessonHref?: string;
  lessonName?: string;
}

const QuizDoneDialog: React.FC<QuizDoneDialogProps> = ({
  quizTitle,
  authorName,
  correctAnswers,
  incorrectAnswers,
  totalQuestions,
  isOpen,
  review = [],
  onClose,
  onRetry,
  lessonHref,
  lessonName,
}) => {
  if (!isOpen) return null;

  const questionCount =
    typeof totalQuestions === "number" && Number.isFinite(totalQuestions)
      ? totalQuestions
      : correctAnswers + incorrectAnswers;
  const progressValue = quizResultPercent(correctAnswers, questionCount);
  const scoreLabel = quizResultLabel(correctAnswers, questionCount);
  const incorrectCount = quizIncorrectCount(correctAnswers, questionCount, incorrectAnswers);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quiz-done-title"
        className="flex max-h-[min(92vh,46rem)] w-full max-w-lg flex-col gap-3"
      >
        <div className="flex min-h-0 flex-col gap-4 overflow-y-auto border border-blue-400 bg-neutral-white p-4 text-blue-200 sm:p-6">
          <div className="flex flex-row items-center gap-3 sm:gap-4">
            <Image
              src={ButtyPhone.src}
              className="size-16 shrink-0 sm:size-20"
              alt=""
              width={80}
              height={80}
            />
            <div className="flex min-w-0 w-full flex-col justify-between gap-2">
              <span id="quiz-done-title" className="text-lg font-bold break-words">{quizTitle}</span>
              <Progress value={progressValue} />
              <span className="text-sm">By: {authorName}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-x-2 gap-y-1 text-sm">
            <span>Date taken:</span>
            <span>
              {new Date().toLocaleDateString(undefined, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>

          <div className="flex min-h-16 flex-row items-center justify-start gap-4 border border-blue-400 px-4 py-3">
            <BarChart size={32} className="shrink-0" aria-hidden="true" />
            <div className="flex flex-col">
              <span className="text-sm">Score</span>
              <span className="text-2xl">{scoreLabel}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex min-h-16 flex-row items-center gap-3 border border-success-600 bg-success-50 px-3 py-3 text-success-600">
              <CheckCircle size={28} className="shrink-0" aria-hidden="true" />
              <div className="flex min-w-0 flex-col">
                <span>Correct</span>
                <span>{correctAnswers}</span>
              </div>
            </div>
            <div className="flex min-h-16 flex-row items-center gap-3 border border-danger-400 bg-danger-50 px-3 py-3 text-danger-400">
              <XCircle size={28} className="shrink-0" aria-hidden="true" />
              <div className="flex min-w-0 flex-col">
                <span>Incorrect</span>
                <span>{incorrectCount}</span>
              </div>
            </div>
          </div>

          {review.length > 0 ? (
            <div className="flex flex-col gap-3">
              <h2 className="text-base font-semibold">Questions to review</h2>
              <QuizReviewList items={review} />
            </div>
          ) : (
            <p className="text-sm">Every question was answered correctly.</p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          {onRetry ? (
            <Button onClick={onRetry} className="w-full">
              Try again
            </Button>
          ) : null}
          {lessonHref ? (
            <Button asChild variant="outline" className="w-full">
              <Link href={lessonHref}>
                Open the lesson
                {lessonName ? <span className="font-normal">{lessonName}</span> : null}
              </Link>
            </Button>
          ) : null}
          <Button
            onClick={onClose}
            variant={onRetry || lessonHref ? "outline" : "default"}
            className="w-full"
          >
            Back to the quiz
          </Button>
        </div>
      </div>
    </div>
  );
};

export default QuizDoneDialog;
