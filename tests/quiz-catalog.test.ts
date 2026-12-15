import assert from "node:assert/strict";
import test from "node:test";
import { quizDifficultyOptions, quizEmptyMessage } from "../lib/quiz/catalog-filter";

test("the public quiz list only offers difficulties that are in the course", () => {
  assert.deepEqual(
    quizDifficultyOptions(["Easy", "Easy", "Easy"]).map((option) => option.value),
    ["all", "Easy"],
  );
  assert.deepEqual(
    quizDifficultyOptions(["Hard", "Easy", "Moderate"]).map((option) => option.label),
    ["All quizzes", "Easy", "Moderate", "Hard"],
  );
  assert.equal(quizEmptyMessage("", "all", 0), "No quizzes are in the course.");
  assert.equal(quizEmptyMessage("flower", "all", 3), "No quizzes match this search.");
  assert.equal(quizEmptyMessage("", "Moderate", 3), "No quizzes match this filter.");
});
