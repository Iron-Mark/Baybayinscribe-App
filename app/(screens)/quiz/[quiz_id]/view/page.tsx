"use client";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import useQuizStore from "@/app/store/store.quiz";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Clock, Heart, ListChecks } from "lucide-react";
import { authClient } from "@/app/lib/auth-client";
import { isSampleContent } from '@/lib/showcase-content';
import { readQuizAttempts } from '@/lib/device-progress';

export default function QuizPage() {
  const [mounted, setMounted] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const params = useParams();
  const router = useRouter();
  const quizId = params.quiz_id as string;

  const quizStore = useQuizStore();
  const loadQuizDetails = useQuizStore((state) => state.loadQuizDetails);
  const loadQuizAnswerHistory = useQuizStore((state) => state.loadQuizAnswerHistory);

  useEffect(() => {
    (async () => {
      try {
        const session = await authClient.getSession();
        if (session.data) setUserId(session.data.user.id);
      } catch {
        setUserId(null);
      } finally {
        setSessionLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (sessionLoading) return;
    setMounted(true);
    loadQuizDetails(quizId);
    if (isSampleContent(quizId) || !userId) {
      useQuizStore.setState({ answerHistory: readQuizAttempts(quizId) });
    } else loadQuizAnswerHistory(quizId, userId);
  }, [quizId, userId, sessionLoading, loadQuizDetails, loadQuizAnswerHistory]);

  if (sessionLoading || !mounted) return null;

  if (quizStore.status !== "Loading" && !quizStore.quiz_details) {
    return (
      <div className="mx-auto mt-6 max-w-lg rounded-md border border-blue-400 bg-neutral-white p-6 text-center">
        <p className="text-xl font-semibold text-blue-200">This quiz is not in the course</p>
        <p className="mt-2 text-sm leading-6 text-blue-300">Open the quiz list and choose a published quiz.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-6 sm:px-6">
      {quizStore.status === "Loading" || quizStore.status === "Idle" ? (
        <div className="flex justify-center items-center min-h-[300px]">
          <LoadingSpinner />
        </div>
      ) : (
        <>
          {/* Header Section */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => router.back()}
                aria-label="Go back"
                className="shrink-0"
              >
                <ChevronLeft />
              </Button>
              <h1 className="min-w-0 text-2xl font-semibold text-blue-200 sm:text-3xl">
                {quizStore.quiz_details?.metadata?.quiz_name ?? "Quiz"}
              </h1>
            </div>
            <span
              className={`inline-flex h-8 w-fit items-center rounded-md border px-3 text-sm font-medium ${
                quizStore.quiz_details?.metadata?.difficulty === "Easy"
                  ? "border-success-600 bg-success-100 text-success-600"
                  : quizStore.quiz_details?.metadata?.difficulty === "Moderate"
                  ? "border-warning-600 bg-warning-100 text-warning-600"
                  : quizStore.quiz_details?.metadata?.difficulty === "Hard"
                  ? "border-danger-600 bg-danger-100 text-danger-600"
                  : "border-blue-400 bg-blue-800 text-blue-200"
              }`}
            >
              {quizStore.quiz_details?.metadata?.difficulty ?? "Unknown"}
            </span>
          </div>

          <div className="flex flex-col gap-2 text-sm text-blue-300 sm:flex-row sm:justify-between">
            <div>
              <span className="font-medium text-blue-200">By:</span> {isSampleContent(quizId) ? 'BaybayInscribe' : 'From the course'}
            </div>
            <div>
              <span className="font-medium text-blue-200">Created:</span>{" "}
              {quizStore.quiz_details?.metadata?.created_at
                ? new Date(
                    quizStore.quiz_details.metadata.created_at
                  ).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })
                : "Date unavailable"}
            </div>
          </div>

          {/* Quiz Info Section */}
          <div className="flex w-full flex-col gap-4 rounded-md border border-blue-400 bg-neutral-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Heart className="size-6 text-blue-300" aria-hidden="true" />
              <div className="text-base font-semibold text-blue-200">
                {quizStore.quiz_details?.metadata?.difficulty === "Easy"
                  ? "3"
                  : quizStore.quiz_details?.metadata?.difficulty === "Moderate"
                  ? "2"
                  : quizStore.quiz_details?.metadata?.difficulty === "Hard"
                  ? "1"
                  : "0"}{" "}
                Lives
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="size-6 text-blue-300" aria-hidden="true" />
              <div className="text-base font-semibold text-blue-200">
                {quizStore.quiz_details?.metadata?.difficulty === "Easy"
                  ? "30"
                  : quizStore.quiz_details?.metadata?.difficulty === "Moderate"
                  ? "15"
                  : quizStore.quiz_details?.metadata?.difficulty === "Hard"
                  ? "7"
                  : "0"}{" "}
                Seconds
              </div>
            </div>
            <div className="flex items-center gap-3">
              <ListChecks className="size-6 text-blue-300" aria-hidden="true" />
              <div className="text-base font-semibold text-blue-200">
                {quizStore.quiz_details?.questions?.length ?? 0} Items
              </div>
            </div>
          </div>

          {/* Description Section */}
          <div className="w-full flex flex-col gap-2 py-4">
            <div className="text-xl font-semibold text-blue-200 mb-1">
              Description
            </div>
            <p className="text-base leading-relaxed text-blue-300">
              {quizStore.quiz_details?.metadata?.description ??
                "There is no description available."}
            </p>
          </div>

          {/* Previous Takes Section */}
          <div className="text-xl font-semibold text-blue-200">
            Previous attempts
          </div>
          {quizStore.answerHistory && quizStore.answerHistory.length > 0 ? (
          <div className="overflow-x-auto rounded-md border border-blue-400 bg-neutral-white">
            <table className="w-full min-w-[20rem]">
              <thead className="bg-blue-800">
                <tr>
                  <th className="px-4 py-3 text-left text-blue-200 text-base font-semibold">
                    Attempt
                  </th>
                  <th className="px-4 py-3 text-left text-blue-200 text-base font-semibold">
                    Score
                  </th>
                  {/* <th className="px-4 py-3 text-left text-gray-700 text-base font-semibold">
                    Time Took
                  </th> */}
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-800 text-blue-200">
                {quizStore.answerHistory.map((answer, idx) => (
                  <tr key={idx} className="hover:bg-blue-800">
                    <td className="px-4 py-3">Attempt {answer.attempt}</td>
                    <td className="px-4 py-3">
                      {answer.score} / {quizStore.quiz_details?.questions.length}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          ) : (
            <p className="text-sm text-blue-300">
              Finished attempts are listed here with the score for each one.
            </p>
          )}
          <div className="w-full flex flex-col items-center justify-center gap-2 py-4">
            <Button
              className="w-full"
              size="lg"
              onClick={() => router.push(`/quiz/take/${quizId}`)}
            >
              Start Quiz
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
