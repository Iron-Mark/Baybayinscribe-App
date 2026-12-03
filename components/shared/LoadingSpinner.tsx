import React, { HTMLAttributes } from "react";

export type LoadingSpinnerProps = {
  loadingText?: string;
} & HTMLAttributes<HTMLDivElement>;

const LoadingSpinner = (props: LoadingSpinnerProps) => {
  return (
    <div className="flex items-center justify-center w-full h-full">
      <div className="h-6 w-6 animate-spin rounded-full border-4 border-blue-800 border-t-blue-300"></div>
      {props.loadingText && (
        <p className="ml-4 text-base font-medium text-blue-200">{props.loadingText}</p>
      )}
    </div>
  );
};

export default LoadingSpinner;
