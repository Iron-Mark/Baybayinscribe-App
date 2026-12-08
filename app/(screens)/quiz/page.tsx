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
    return <div className="p-4 text-danger-600">Error loading quizzes.</div>;
  if (status == "Loading" || status == "Idle")
    return <div className="p-4 text-blue-300">Loading...</div>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="mb-4 text-2xl font-semibold text-blue-200">Available Quizzes</h1>
      <QuizList quizzes={quizzes!} />
    </div>
  );
}
