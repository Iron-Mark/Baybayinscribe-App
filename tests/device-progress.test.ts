import assert from "node:assert/strict";
import test from "node:test";
import { rememberQuizAttempt, readQuizAttempts } from "../lib/device-progress";

const memory = new Map<string, string>();

test("a finished quiz keeps the missed questions with the score", () => {
  memory.clear();
  const windowStub = {
    localStorage: {
      getItem: (key: string) => memory.get(key) ?? null,
      setItem: (key: string, value: string) => {
        memory.set(key, value);
      },
      removeItem: (key: string) => {
        memory.delete(key);
      },
    },
  };
  Object.assign(globalThis, { window: windowStub });

  const saved = rememberQuizAttempt("sample-quiz-syllables", 0, 7, [
    {
      id: "q1",
      question: "ᜊ alone is read",
      yourAnswer: "b",
      correctAnswer: "ba",
      lessonId: "sample-baybayin-introduction",
      lessonName: "Introduction to Baybayin",
    },
  ]);
  assert.equal(saved[0]?.score, 0);
  assert.equal(saved[0]?.total, 7);
  assert.equal(saved[0]?.missed?.[0]?.lessonName, "Introduction to Baybayin");

  const again = rememberQuizAttempt("sample-quiz-syllables", 7, 7, []);
  assert.equal(again.length, 2);
  assert.deepEqual(again[1]?.missed, []);

  const read = readQuizAttempts("sample-quiz-syllables");
  assert.equal(read[0]?.missed?.[0]?.correctAnswer, "ba");
  assert.deepEqual(read[1]?.missed, []);

  memory.set(
    "baybayinscribe.device-progress",
    JSON.stringify({
      modules: [],
      quizzes: {
        "sample-baybayin-basics": [
          { attempt: 1, score: 5, total: 6 },
          { attempt: "bad", score: 1, total: 6 },
          { attempt: 2, score: 4, total: 6, missed: [{ question: "x" }, { question: "Which character is the vowel a?", yourAnswer: "ᜁ", correctAnswer: "ᜀ" }] },
        ],
      },
    }),
  );
  const older = readQuizAttempts("sample-baybayin-basics");
  assert.equal(older.length, 2);
  assert.equal(older[0]?.missed, undefined);
  assert.equal(older[1]?.missed?.length, 1);
  assert.equal(older[1]?.missed?.[0]?.correctAnswer, "ᜀ");
});
