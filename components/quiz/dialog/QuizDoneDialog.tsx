import React from "react";
import { Button } from "../../ui/button";
import { Progress } from "../../ui/progress";
import { BarChart, CheckCircle, XCircle } from "lucide-react";
import Image from "next/image";

import ButtyPhone from "@/public/images/ButtyPhone.webp";

interface QuizDoneDialogProps {
  quizTitle: string;
  correctPercentage: number;
  authorName: string;
  scoreEarned: number;
  correctAnswers: number;
  incorrectAnswers: number;
  isOpen: boolean;
  onOpen?: () => void;
  onClose?: () => void;
}

const QuizDoneDialog: React.FC<QuizDoneDialogProps> = ({
  quizTitle,
  correctPercentage,
  authorName,
  scoreEarned,
  correctAnswers,
  incorrectAnswers,
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-black/40 p-4">
      <div className="flex w-full max-w-md flex-col gap-4">
        <div className="flex w-full flex-col gap-4 border border-blue-400 bg-neutral-white p-6 text-blue-200">
          <div className="flex flex-row gap-4  h-20">
            <Image
              src={ButtyPhone.src}
              className="aspect-square h-[100px]"
              alt=""
              width={100}
              height={100}
            />
            <div className="w-full flex flex-col justify-between">
              <span className="text-lg font-bold">{quizTitle}</span>
              <Progress value={correctPercentage} />
              <span className="text-sm">By: {authorName}</span>
            </div>
          </div>

          <div className="flex flex-row gap-2">
            <span>Date Taken: </span>
            <span>
              {new Date().toDateString()}{" "}
              {new Date().toTimeString().split(" ")[0]}
            </span>
          </div>

          <div className="flex h-16 flex-row items-center justify-start gap-4 border border-blue-400 px-4">
            <BarChart size={40} className="" />
            <div className="flex flex-col">
              <span className="text-sm">Score</span>
              <span className="text-2xl">{scoreEarned}</span>
            </div>
          </div>

          <div className="h-16 flex flex-row gap-4">
            <div className="flex flex-1 flex-row items-center justify-evenly gap-4 border border-success-600 bg-success-50 px-4 text-success-600">
              <CheckCircle size={40} />
              <div className="w-full flex flex-col">
                <span>Correct</span>
                <span>{correctAnswers}</span>
              </div>
            </div>
            <div className="flex flex-1 flex-row items-center justify-start gap-4 border border-danger-400 bg-danger-50 px-4 text-danger-400">
              <XCircle size={40} />
              <div className="w-full flex flex-col">
                <span>Incorrect</span>
                <span>{incorrectAnswers}</span>
              </div>
            </div>
          </div>
        </div>

        <Button
          onClick={onClose}
          className="w-full"
        >
          Continue
        </Button>
      </div>
    </div>
  );
};

export default QuizDoneDialog;
