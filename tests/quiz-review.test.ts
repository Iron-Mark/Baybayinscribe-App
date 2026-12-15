import assert from "node:assert/strict";
import test from "node:test";
import { correctAnswerText, quizIncorrectCount, quizResultLabel, quizResultPercent, reviewMissedQuestions } from "../lib/quiz/review";
import { sampleQuiz } from "../lib/showcase-content";

test("a missed multiple-choice question names the correct option", () => {
  const question = sampleQuiz.questions[0];
  assert.equal(correctAnswerText(question), "ᜀ");
  const missed = reviewMissedQuestions(sampleQuiz.questions, [
    {
      quiz_question_id: question.id!,
      is_correct: false,
      user_answer: "ᜁ",
    },
    {
      quiz_question_id: sampleQuiz.questions[1].id!,
      is_correct: true,
      user_answer: "ba",
    },
  ]);
  assert.equal(missed[0]?.question, "Which character is the vowel a?");
  assert.equal(missed[0]?.yourAnswer, "ᜁ");
  assert.equal(missed[0]?.correctAnswer, "ᜀ");
  assert.equal(missed.some((item) => item.question === "ᜊ with no kudlit is read as"), false);
  const unanswered = missed.find((item) => item.question === "bata (child) is written");
  assert.equal(unanswered?.yourAnswer, "Not answered");
  assert.equal(unanswered?.correctAnswer, "ᜊᜆ");
  assert.equal(missed[0]?.lessonName, "Introduction to Baybayin");
  assert.equal(unanswered?.lessonName, "Introduction to Baybayin");
});

test("a finished quiz score counts correct answers against the question total", () => {
  assert.equal(quizResultLabel(6, 6), "6 / 6");
  assert.equal(quizResultLabel(4, 6), "4 / 6");
  assert.equal(quizResultPercent(6, 6), 100);
  assert.equal(quizResultPercent(3, 6), 50);
  assert.equal(quizResultPercent(2, 0), 0);
  assert.equal(quizIncorrectCount(0, 6, 3), 6);
  assert.equal(quizIncorrectCount(5, 6, 1), 1);
  assert.equal(quizIncorrectCount(6, 6, 0), 0);
});

test("a finished quiz with every answer correct has nothing to review", () => {
  const missed = reviewMissedQuestions(
    sampleQuiz.questions,
    sampleQuiz.questions.map((question) => ({
      quiz_question_id: question.id!,
      is_correct: true,
      user_answer: correctAnswerText(question),
    })),
  );
  assert.deepEqual(missed, []);
});
