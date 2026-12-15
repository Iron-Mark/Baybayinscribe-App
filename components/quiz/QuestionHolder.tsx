import baybayifyWord from "@/lib/baybayify";
import { parseSentence } from "@/lib/parse_baybayin";
import React, { HTMLAttributes } from "react";

export type QuestionHolderProps = {
  questionHighlight?: QuestionTextHolder;
  questionText?: QuestionTextHolder;
} & HTMLAttributes<HTMLDivElement>;

export type QuestionTextHolder = {
  text?: string;
  mainQuestion: string;
  isBaybayin: boolean;
};

export const QuestionHolderComponent = (props: QuestionHolderProps) => {
  const highlight = props.questionHighlight;
  const question = highlight?.mainQuestion.includes("==")
    ? parseSentence(highlight.mainQuestion)
    : highlight?.mainQuestion;

  return (
    <div className="flex w-full justify-center px-4 pt-6">
      <div className="flex w-full max-w-xl flex-col items-center gap-4 border border-blue-400 bg-neutral-white px-6 py-8 text-center">
        {highlight?.text != undefined ? (
          <p className="font-['Baybayin_Simple_TAWBID'] text-5xl leading-none text-blue-200">
            {baybayifyWord(highlight.text.replaceAll("==", "").replaceAll(" ", "")).replaceAll("'", "")}
          </p>
        ) : null}
        <p
          className={`script text-xl font-medium text-blue-200 ${
            highlight?.isBaybayin ? "font-['Baybayin_Simple_TAWBID'] text-3xl" : ""
          }`}
        >
          {question}
        </p>
      </div>
    </div>
  );
};
