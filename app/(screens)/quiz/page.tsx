"use client";

import React, { useEffect } from "react";
import QuizList from "@/components/QuizList";
import useQuizStore from "@/app/store/store.quiz";

export default function QuizScreen() {
  const { loadAllQuiz, error, status, quizzes } = useQuizStore();

  useEffect(() => {
    loadAllQuiz();
  }, [loadAllQuiz]);

  if (error)
    return <div className="p-4 text-danger-600">The quiz list could not be loaded. Refresh the page and try again.</div>;
  if (status == "Loading" || status == "Idle")
    return <div className="p-4 text-blue-300">Loading the quizzes.</div>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="mb-4 text-2xl font-semibold text-blue-200">Baybayin quizzes</h1>
      <QuizList quizzes={quizzes!} />
    </div>
  );
}
