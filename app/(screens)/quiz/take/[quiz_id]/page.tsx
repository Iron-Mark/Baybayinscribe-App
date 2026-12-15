"use client";
import React from "react";
import { QuizTakeProvider } from "./QuizTakeContext";
import { QuizTakeContent } from "./QuizTakeContent";
import { useParams } from "next/navigation";

export default function QuizTakePage() {
  const params = useParams();
  const [attempt, setAttempt] = React.useState(0);
  return (
    <QuizTakeProvider key={attempt} params={{ quiz_id: (params.quiz_id as string)! }}>
      <QuizTakeContent onRetry={() => setAttempt((value) => value + 1)} />
    </QuizTakeProvider>
  );
}
