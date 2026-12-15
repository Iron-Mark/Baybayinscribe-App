"use client";
import React, { useEffect, useState, useRef } from "react";
import { Heart, Hourglass } from "lucide-react";
import { useQuizTakeContext } from "@/app/(screens)/quiz/take/[quiz_id]/QuizTakeContext";
import { startQuestionTimer } from "@/lib/quiz/question-timer";

interface QuizPlayerStatisticsProps {
  duration?: number;
  stopTimer?: boolean;
  onTimerEnd?: () => void;
}

const QuizPlayerStatistics = ({
  duration = 30,
  onTimerEnd = () => {},
  stopTimer = false,
}: QuizPlayerStatisticsProps) => {
  const quizTakeContext = useQuizTakeContext();
  const [initialHealth] = useState(quizTakeContext.health);
  const [timeRemaining, setTimeRemaining] = useState<number>(duration);
  const onTimerEndRef = useRef(onTimerEnd);
  const questionId = quizTakeContext.currentQuestion?.id;
  const outOfHealth = quizTakeContext.health === 0;

  useEffect(() => {
    onTimerEndRef.current = onTimerEnd;
  }, [onTimerEnd]);

  useEffect(() => {
    if (outOfHealth) {
      setTimeRemaining(0);
      return;
    }
    if (stopTimer || !questionId) return;
    return startQuestionTimer(duration, setTimeRemaining, () => onTimerEndRef.current());
  }, [questionId, duration, outOfHealth, stopTimer]);

  return (
    <>
      <div className="inline-flex w-full flex-wrap items-center justify-between gap-2 rounded-lg p-2 sm:p-4">
        <div className="flex flex-wrap items-center justify-start gap-2 sm:gap-4">
          {quizTakeContext.health != undefined ? (
            <span className="text-sm text-blue-200">
              {quizTakeContext.health} {quizTakeContext.health === 1 ? "life" : "lives"} left
            </span>
          ) : null}
          {quizTakeContext.health != undefined && initialHealth != undefined
            ? Array.from({ length: initialHealth }).map((value, index) =>
                quizTakeContext.health! > index ? (
                  <Heart
                    key={index}
                    className={`w-5 h-5 sm:w-6 sm:h-6 text-danger-400 ${
                      quizTakeContext.health == 1 ? "animate-heartbeat" : ""
                    } `}
                    fill="oklch(0.704 0.191 22.216)"
                  />
                ) : (
                  <Heart
                    key={index}
                    className="w-5 h-5 sm:w-6 sm:h-6 text-danger-400 animate-shake"
                  />
                )
              )
            : null}
        </div>
        <div className="flex items-center gap-4 rounded-md border border-blue-400 bg-blue-800 px-4 py-2">
          <div className="relative flex size-12 items-center justify-center rounded-full bg-blue-300 sm:size-14">
            <span className="text-xl font-medium text-blue-900 sm:text-2xl">
              {timeRemaining}
            </span>
          </div>
          <div className="flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 relative overflow-hidden">
            <Hourglass
              className={`w-8 h-8 sm:w-9 sm:h-9 ${
                timeRemaining <= 5
                  ? "text-danger-400 animate-heartbeat"
                  : "text-blue-200"
              }`}
            />
          </div>
        </div>
      </div>
    </>
  );
};

export default QuizPlayerStatistics;
