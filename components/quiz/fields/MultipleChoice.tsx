"use client";

import React, { useState } from "react";

interface MultipleChoiceItemProps {
  // Called when the item is clicked.
  onClick?: () => void;
  // Label to display in the item.
  label?: string;
  // Outcome status: 'default', 'correct', or 'wrong'
  result?: "default" | "correct" | "wrong";
  // Disable the button if true.
  disabled?: boolean;
  choiceLanguage?: string;
}

const MultipleChoiceItem = ({
  onClick,
  label = "Option",
  result = "default",
  disabled = false,
  choiceLanguage = "Tagalog",
}: MultipleChoiceItemProps) => {
  // Determine background class based on result
  const bgClass =
    result === "correct"
      ? "bg-success-600 text-success-50"
      : result === "wrong"
      ? "bg-danger-400 text-danger-50"
      : "bg-blue-300 text-blue-900 hover:bg-blue-200";
  return (
    <div
      onClick={disabled ? undefined : onClick}
      className={`z-10 flex min-h-11 items-center gap-2 ${bgClass} rounded-xl px-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:ring-offset-2 ${
        disabled ? "pointer-events-none" : ""
      }`}
      role="button"
    >
      <span className={`script text-center w-full ${choiceLanguage == "Baybayin" ? "font-baybayin" : ""}`}>{label}</span>
    </div>
  );
};

export type Option = {
  label: string;
  isCorrect: boolean;
};

interface MultipleChoiceProps {
  options?: Option[];
  choiceLanguage?: string;
  onAnswer?: (selected: Option, isCorrect: boolean) => void;
}

const MultipleChoice = ({ options = [], choiceLanguage = "Tagalog", onAnswer }: MultipleChoiceProps) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const handleChoice = (index: number) => {
    if (selectedIndex === null) {
      setSelectedIndex(index);
      const chosenOption = options[index];
      onAnswer?.(chosenOption, chosenOption.isCorrect);
    }
  };

  return (
    <div className="w-full p-2 sm:p-4 rounded-lg lg:grid md:grid lg:grid-cols-2 md:grid-cols-2 flex flex-col gap-4">
      {options ? (
        options.map((option, index) => {
          console.log(option);
          let result: "default" | "correct" | "wrong" = "default";
          if (selectedIndex !== null) {
            if (index === selectedIndex) {
              result = option.isCorrect ? "correct" : "wrong";
            } else if (option.isCorrect) {
              result = "correct";
            }
          }
          return (
            <MultipleChoiceItem
              key={index}
              
              onClick={() => handleChoice(index)}
              label={option.label}
              result={result}
              disabled={selectedIndex !== null}
              choiceLanguage={choiceLanguage}
            />
          );
        })
      ) : (
        <span>Weird. Something should be here!</span>
      )}
    </div>
  );
};

export default MultipleChoice;
