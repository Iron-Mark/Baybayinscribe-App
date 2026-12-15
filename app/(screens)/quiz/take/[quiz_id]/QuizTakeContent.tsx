import React, { useEffect, useRef } from "react";
import { toast } from "sonner";
import { Progress } from "../../../../../components/ui/progress";
import QuizPlayerStatistics from "../../../../../components/quiz/QuizPlayerStatistics";
import SketchpadComponent from "../../../../../components/quiz/Sketchpad";
import { Button } from "../../../../../components/ui/button";
import { QuestionType } from "../../../../../types/type.quiz";
import { QuestionHolderComponent } from "../../../../../components/quiz/QuestionHolder";
import Identification from "../../../../../components/quiz/fields/Identification";
import MultipleChoice from "../../../../../components/quiz/fields/MultipleChoice";
import baybayifyWord from "../../../../../lib/baybayify";
import QuizDoneDialog from "../../../../../components/quiz/dialog/QuizDoneDialog";
import { useQuizTakeContext } from "./QuizTakeContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import useQuizStore from "@/app/store/store.quiz";
import { authClient } from "@/app/lib/auth-client";
import { isSampleContent, relatedSampleLesson } from '@/lib/showcase-content';
import { rememberQuizAttempt } from '@/lib/device-progress';
import { reviewMissedQuestions } from '@/lib/quiz/review';

export const SubmitButton = () => {
  const { onSubmit } = useQuizTakeContext();
  return (
    <Button className="z-10 w-1/2" onClick={onSubmit}>
      Submit
    </Button>
  );
};

export const QuizTakeContent = ({ onRetry }: { onRetry?: () => void }) => {
  const quizContext = useQuizTakeContext();
  const router = useRouter();
  const submitQuizAnswers = useQuizStore((state) => state.submitQuizAnswers);
  const quizStatus = useQuizStore((state) => state.status);
  const { quiz, health, progress, answerHistory, recordAnswer } = quizContext;
  const [userId, setUserId] = React.useState<string | null>(null);

  const dumpedRef = useRef(false);

  useEffect(() => {
    dumpedRef.current = false;
  }, [quiz]);

  useEffect(() => {
    (async () => {
      const session = await authClient.getSession();
      if (session.data) {
        setUserId(session.data.user.id);
      }
    })();
  }, []);

  useEffect(() => {
    if (!quiz || !userId || isSampleContent(quiz.metadata.quiz_id) || dumpedRef.current) return;

    const isOutOfHealth = health === 0;
    const isQuizCompleted =
      progress >= quiz.questions.length;

    if ((isOutOfHealth || isQuizCompleted) && !dumpedRef.current) {
      // Fill unanswered questions if any
      const unanswered = quiz.questions.filter(
        (q) =>
          !answerHistory.some((a) => a.quiz_question_id === q.id)
      );
      const unansweredRecords = unanswered.map((q) => ({
          quiz_question_id: q.id,
          is_correct: false,
          user_answer: "Unanswered",
          attempt: 0,
          answered_at: new Date().toISOString(),
          quiz_id: quiz.metadata.quiz_id,
          user_id: userId,
      }));

      dumpedRef.current = true;
      unansweredRecords.forEach(recordAnswer);
      // Submit the complete snapshot directly; queued React updates are not needed.
      submitQuizAnswers(quiz.metadata.quiz_id, [
          ...answerHistory.map((a) => ({
            ...a,
            user_id: userId,
          })),
          ...unansweredRecords,
        ]);
    }
  }, [
    health,
    progress,
    quiz,
    answerHistory,
    recordAnswer,
    submitQuizAnswers,
    userId,
  ]);

  // Helper to determine if quiz is done
  const isQuizDone =
    quizContext.quiz &&
    (quizContext.progress >= quizContext.quiz.questions.length ||
      quizContext.health === 0);
  const savedDeviceAttempt = useRef(false);

  useEffect(() => {
    const quiz = quizContext.quiz;
    if (!quiz || !isQuizDone || savedDeviceAttempt.current) return;
    if (!isSampleContent(quiz.metadata.quiz_id)) return;
    const finishedByProgress = quizContext.progress >= quiz.questions.length;
    if (finishedByProgress && quizContext.answerHistory.length < quiz.questions.length) return;
    savedDeviceAttempt.current = true;
    const correct = quizContext.answerHistory.filter((answer) => answer.is_correct).length;
    rememberQuizAttempt(
      quiz.metadata.quiz_id,
      correct,
      quiz.questions.length,
      reviewMissedQuestions(quiz.questions, quizContext.answerHistory),
    );
  }, [isQuizDone, quizContext.quiz, quizContext.answerHistory, quizContext.progress]);

  // Check if current question is a sketch question
  const isSketchQuestion =
    quizContext.currentQuestion &&
    (quizContext.currentQuestion.type === QuestionType.SKT ||
      quizContext.currentQuestion.type === "sketch");

  // Show loading if quiz or model is not ready for sketch questions
  const shouldShowLoading =
    !quizContext.quiz || (isSketchQuestion && !quizContext.isModelReady);

  if (!quiz && quizStatus === "Error") {
    return (
      <div className="mx-auto mt-6 max-w-lg rounded-md border border-blue-400 bg-neutral-white p-6 text-center">
        <p className="text-xl font-semibold text-blue-200">This quiz is not in the course</p>
        <p className="mt-2 text-sm leading-6 text-blue-300">Open the quiz list and choose a published quiz.</p>
        <Button asChild className="mt-4">
          <Link href="/quiz/all">Open the quiz list</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center w-full h-full">
      <div className="flex h-full min-h-0 w-full flex-col px-4 sm:px-8 lg:px-16">
        {/* Show loading state */}
        {shouldShowLoading && !isQuizDone && (
          <div className="flex flex-col items-center justify-center h-full">
            <div className="text-center">
              <p className="mb-4 text-xl font-semibold text-blue-200">
                {!quizContext.quiz ? "Loading the quiz." : "Preparing character recognition for this question."}
              </p>
              <div className="mx-auto size-11 animate-spin rounded-full border-4 border-blue-800 border-t-blue-300 motion-reduce:animate-none"></div>
              {isSketchQuestion && (
                <p className="mt-2 text-sm text-blue-300">
                  A sketch question uses character recognition. The first load can take a moment.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Only show quiz content if ready and not done */}
        {!isQuizDone && !shouldShowLoading && (
          <>
            {quizContext.quiz ? (
              <Link
                href={`/quiz/${quizContext.quiz.metadata.quiz_id}/view`}
                className="mt-3 inline-flex min-h-11 w-fit items-center text-sm text-blue-200 underline"
              >
                Back to the quiz
              </Link>
            ) : null}
            <div className="flex flex-col">
              {quizContext.quiz && quizContext.currentQuestion ? (
                <QuizPlayerStatistics
                  duration={quizContext.getTimePerQuestion()}
                  onTimerEnd={() => {
                    quizContext.setHealth((h) => h - 1);
                    quizContext.recordAnswer({
                      quiz_question_id: quizContext.currentQuestion
                        ? quizContext.currentQuestion.id
                        : "",
                      is_correct: false,
                      user_answer: "Unanswered",
                      attempt: 0,
                      answered_at: new Date().toISOString(),
                      quiz_id: quizContext.quiz!.metadata.quiz_id,
                      user_id: userId || "",
                    });
                    if (quizContext.health === 0) return;
                    setTimeout(
                      () => quizContext.setProgress((val) => val + 1),
                      1000
                    );
                  }}
                />
              ) : null}
              {quizContext.currentQuestion &&
              (quizContext.currentQuestion.type === QuestionType.IDT ||
                quizContext.currentQuestion.type === "quiz" ||
                quizContext.currentQuestion.type === QuestionType.MCQ ||
                quizContext.currentQuestion.type === "multipleChoice") ? (
                <QuestionHolderComponent
                  questionHighlight={{
                    mainQuestion: quizContext.currentQuestion.question!,
                    isBaybayin:
                      quizContext.currentQuestion.language === "Baybayin",
                    text: quizContext.currentQuestion.display_text
                      ? baybayifyWord(quizContext.currentQuestion.display_text)
                      : undefined,
                  }}
                />
              ) : null}
            </div>

            {/* Sketch questions - only show when model is ready */}
            {quizContext.currentQuestion &&
            quizContext.currentQuestion.description &&
            isSketchQuestion &&
            quizContext.isModelReady ? (
              <SketchpadComponent
                key={quizContext.currentQuestion.question_number}
                characters={(quizContext.currentQuestion.character as string)!}
                question={quizContext.currentQuestion.description}
                inference={quizContext.inference}
                onDrawingSubmit={(result, isCorrect) => {
                  quizContext.recordAnswer({
                    quiz_question_id: quizContext.currentQuestion
                      ? quizContext.currentQuestion.id
                      : "",
                    is_correct: isCorrect,
                    user_answer: result,
                    attempt: 0,
                    answered_at: new Date().toISOString(),
                    quiz_id: quizContext.quiz!.metadata.quiz_id,
                    user_id: userId || "",
                  });
                  
                  if (isCorrect) {
                    toast.success("That answer is correct.");
                  } else {
                    // Automatically fail and reduce health for wrong sketches
                    quizContext.setHealth((health) => health - 1);
                    if (result === "No detection") {
                      toast.error("No character was read. Draw it larger and try again.");
                    } else {
                      toast.error(`That is not the character in the question. The reading was ${result}.`);
                    }
                  }
                  
                  // Auto-advance to next question after a delay
                  setTimeout(
                    () => quizContext.setProgress((val) => val + 1),
                    1500
                  );
                }}
              />
            ) : null}
            {quizContext.currentQuestion && quizContext.quiz ? (
              <div className="w-full flex items-center justify-center py-10">
                <Progress
                  className="h-2 w-full bg-blue-800 md:w-3/4 lg:w-1/2"
                  value={
                    (quizContext.progress / quizContext.quiz.questions.length) *
                    100
                  } // converted to percentage
                  max={100} // progress is now out of 100
                />
              </div>
            ) : null}
            {quizContext.currentQuestion &&
            (quizContext.currentQuestion.type === QuestionType.MCQ ||
              quizContext.currentQuestion.type === "multipleChoice") ? (
              <MultipleChoice
                key={quizContext.currentQuestion.question_number}
                choiceLanguage={quizContext.currentQuestion.language ?? "Tagalog"}
                options={[
                  ...(quizContext.currentQuestion.options as string[])!.map(
                    (option, index) => ({
                      label: option,
                      isCorrect:
                        parseInt(
                          quizContext.currentQuestion!.correct_answer ?? "0"
                        ) === index,
                    })
                  ),
                ]}
                onAnswer={(selected, isCorrect) => {
                  quizContext.recordAnswer({
                    quiz_question_id: quizContext.currentQuestion
                      ? quizContext.currentQuestion.id
                      : "",
                    is_correct: isCorrect,
                    user_answer: selected.label,
                    attempt: 0,
                    answered_at: new Date().toISOString(),
                    quiz_id: quizContext.quiz!.metadata.quiz_id,
                    user_id: userId || "", // Ensure user_id is set
                  });
                  if (!isCorrect) quizContext.setHealth((h) => h - 1);
                  setTimeout(
                    () => quizContext.setProgress((val) => val + 1),
                    1000
                  );
                }}
              />
            ) : null}
            {quizContext.currentQuestion &&
            (quizContext.currentQuestion.type === QuestionType.SKT ||
              quizContext.currentQuestion.type === "sketch") ? (
              <div className="flex flex-col items-center justify-center w-full gap-4">
                <SubmitButton />
              </div>
            ) : null}
            {quizContext.currentQuestion &&
            (quizContext.currentQuestion.type === QuestionType.IDT ||
              quizContext.currentQuestion.type === "quiz") ? (
              <Identification
                correctAnswer={quizContext.currentQuestion.correct_answer!}
                onAnswer={(userAnswer, isCorrect) => {
                  quizContext.recordAnswer({
                    quiz_question_id: quizContext.currentQuestion
                      ? quizContext.currentQuestion.id
                      : "",
                    is_correct: isCorrect,
                    user_answer: userAnswer,
                    attempt: 0,
                    answered_at: new Date().toISOString(),
                    quiz_id: quizContext.quiz!.metadata.quiz_id,
                    user_id: userId || "", // Ensure user_id is set
                  });
                  if (isCorrect) toast.success("That answer is correct.");
                  else {
                    quizContext.setHealth((h) => h - 1);
                    toast.error("That answer is not the one in the question.");
                  }
                  setTimeout(
                    () => quizContext.setProgress((val) => val + 1),
                    1000
                  );
                }}
              />
            ) : null}
          </>
        )}
      </div>

      {/* Show QuizDoneDialog only when quiz is done */}
      {isQuizDone && (
        <QuizDoneDialog
          isOpen={true}
          scoreEarned={
            quizContext.answerHistory.filter((answer) => answer.is_correct).length
          }
          totalQuestions={quizContext.quiz?.questions.length ?? 0}
          correctAnswers={
            quizContext.answerHistory.filter((a) => a.is_correct).length
          }
          authorName={isSampleContent(quiz?.metadata.quiz_id) ? 'BaybayInscribe' : 'From the course'}
          correctPercentage={
            quizContext.answerHistory.length === 0
              ? 0
              : (quizContext.answerHistory.filter((a) => a.is_correct).length /
                  quizContext.answerHistory.length) *
                100
          }
          review={
            quizContext.quiz
              ? reviewMissedQuestions(quizContext.quiz.questions, quizContext.answerHistory)
              : []
          }
          onRetry={onRetry}
          lessonHref={(() => {
            const related = relatedSampleLesson(quiz?.metadata.quiz_id ?? "");
            return related ? `/lesson/${related.id}` : undefined;
          })()}
          lessonName={relatedSampleLesson(quiz?.metadata.quiz_id ?? "")?.name}
          incorrectAnswers={
            quizContext.answerHistory.filter((a) => !a.is_correct).length
          }
          quizTitle={
            quizContext.quiz
              ? quizContext.quiz.metadata.quiz_name!
              : "Quiz"
          }
          onClose={() => {
            const quizId = quizContext.quiz?.metadata.quiz_id;
            if (quizId) router.push(`/quiz/${quizId}/view`);
            else router.back();
          }}
        />
      )}
    </div>
  );
};
