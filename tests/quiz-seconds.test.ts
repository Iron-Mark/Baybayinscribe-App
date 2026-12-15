import assert from "node:assert/strict";
import test from "node:test";
import { displayedQuestionSeconds } from "../lib/quiz/question-timer";

test("quiz overview shows the question timer, including the 60 second public quizzes", () => {
  assert.equal(displayedQuestionSeconds(60), 60);
  assert.equal(displayedQuestionSeconds(120), 120);
  assert.equal(displayedQuestionSeconds(0), 30);
  assert.equal(displayedQuestionSeconds(undefined), 30);
});
