import assert from "node:assert/strict";
import test from "node:test";
import { describeReading, lessonForChat, lessonForQuizItem, lessonForReading, lessonForScript, lessonsForReadings, practiceCharacters, readingLessons } from "../lib/recognition-reading";
import { SAMPLE_LESSON_CONSONANTS_ID, SAMPLE_LESSON_ID, SAMPLE_LESSON_KUDLIT_ID, sampleLesson, sampleLessonConsonants, sampleLessonKudlit, sampleQuiz, sampleQuizKudlit, sampleQuizSyllables } from "../lib/showcase-content";
import { correctAnswerText } from "../lib/quiz/review";
import { baybayinAnswers } from "../lib/baybayin-answers";

test("scanner labels use the lesson characters, including shared kudlit readings", () => {
  assert.deepEqual(describeReading("ba"), { glyphs: "ᜊ", spoken: "ba" });
  assert.deepEqual(describeReading("be_bi"), { glyphs: "ᜊᜒ", spoken: "be or bi" });
  assert.deepEqual(describeReading("bo_bu"), { glyphs: "ᜊᜓ", spoken: "bo or bu" });
  assert.deepEqual(describeReading("nga"), { glyphs: "ᜅ", spoken: "nga" });
  assert.deepEqual(describeReading("nge_ngi"), { glyphs: "ᜅᜒ", spoken: "nge or ngi" });
  assert.deepEqual(describeReading("e_i"), { glyphs: "ᜁ", spoken: "e or i" });
  assert.deepEqual(describeReading("o_u"), { glyphs: "ᜂ", spoken: "o or u" });
  assert.deepEqual(describeReading("da_ra"), { glyphs: "ᜇ ᜍ", spoken: "da or ra" });
  assert.deepEqual(describeReading("de_di_re_ri"), {
    glyphs: "ᜇᜒ ᜍᜒ",
    spoken: "de, di, re, or ri",
  });
  assert.equal(describeReading("b+").glyphs.includes("᜔"), false);
  assert.equal(describeReading("b").glyphs, "ᜊ");
});

test("the sketch guide offers lesson syllables and not a cancelled vowel", () => {
  const flat = practiceCharacters.flatMap((item) => (Array.isArray(item) ? item : [item]));
  assert.equal(flat.some((item) => item.includes("+")), false);
  assert.equal(flat.includes("ba"), true);
  assert.equal(flat.includes("nga"), true);
  assert.equal(flat.includes("na"), true);
  assert.equal(flat.includes("da"), true);
  assert.equal(flat.includes("ra"), true);
  assert.equal(describeReading(["be", "bi"]).glyphs, "ᜊᜒ");
});

test("a reading opens the lesson that teaches that character", () => {
  assert.equal(readingLessons.introduction.id, SAMPLE_LESSON_ID);
  assert.equal(readingLessons.introduction.name, sampleLesson.title);
  assert.equal(readingLessons.kudlit.id, SAMPLE_LESSON_KUDLIT_ID);
  assert.equal(readingLessons.kudlit.name, sampleLessonKudlit.title);
  assert.equal(readingLessons.consonants.id, SAMPLE_LESSON_CONSONANTS_ID);
  assert.equal(readingLessons.consonants.name, sampleLessonConsonants.title);
  assert.equal(lessonForReading("ba")?.name, "Introduction to Baybayin");
  assert.equal(lessonForReading("a")?.name, "Introduction to Baybayin");
  assert.equal(lessonForReading("e_i")?.name, "Introduction to Baybayin");
  assert.equal(lessonForReading("be_bi")?.name, "Kudlit vowel marks");
  assert.equal(lessonForReading("bo_bu")?.name, "Kudlit vowel marks");
  assert.equal(lessonForReading("nga")?.name, "Consonant characters");
  assert.equal(lessonForReading("da_ra")?.name, "Consonant characters");
  assert.equal(lessonForReading("de_di_re_ri")?.name, "Consonant characters");
  assert.equal(lessonForReading("b+")?.name, "Introduction to Baybayin");
  assert.equal(lessonForReading(""), null);
  assert.deepEqual(
    lessonsForReadings(["ba", "ka", "be_bi"]).map((lesson) => lesson.name),
    ["Introduction to Baybayin", "Kudlit vowel marks"],
  );
  assert.equal(lessonForScript("ᜊᜆ")?.name, "Introduction to Baybayin");
  assert.equal(lessonForScript("ᜊᜊᜁ")?.name, "Kudlit vowel marks");
  assert.equal(lessonForScript("ᜁᜈ")?.name, "Introduction to Baybayin");
  assert.equal(lessonForScript("ᜄᜊᜒ")?.name, "Kudlit vowel marks");
  assert.equal(lessonForScript("ᜊᜓᜅ")?.name, "Consonant characters");
  assert.equal(lessonForScript("ᜐᜒᜍ")?.name, "Consonant characters");
  assert.equal(lessonForScript("ᜊᜑᜌ᜔"), null);
  assert.equal(lessonForScript(""), null);
  assert.equal(lessonForChat("How do you write bata?", "Bata, the word for child, is ᜊᜆ.")?.name, "Introduction to Baybayin");
  assert.equal(lessonForChat("What is a kudlit?", "A kudlit is a mark that changes the vowel.")?.name, "Kudlit vowel marks");
  assert.equal(lessonForChat("How do you write flower?", "Bunga, the word for flower, is ᜊᜓᜅ.")?.name, "Consonant characters");
  assert.equal(lessonForChat("Are da and ra the same character?", "No. ᜇ is da and ᜍ is the later ra.")?.name, "Consonant characters");
  assert.equal(lessonForChat("What does the weather mean?", "That word is not in these lessons."), null);
  assert.equal(lessonForChat("what is the weather in manila", "Ask a Baybayin question. This chat only answers about the script."), null);
});

test("an FAQ answer opens the lesson that teaches it", () => {
  const lessonName = (question: string) => {
    const item = baybayinAnswers.find((entry) => entry.question === question);
    assert.ok(item, question);
    return lessonForChat(item.question, item.answer)?.name ?? null;
  };
  assert.equal(lessonName("How do you write bata in Baybayin?"), "Introduction to Baybayin");
  assert.equal(lessonName("What is a kudlit?"), "Kudlit vowel marks");
  assert.equal(lessonName("How do you write gabi in Baybayin?"), "Kudlit vowel marks");
  assert.equal(lessonName("How do you write bunga in Baybayin?"), "Consonant characters");
  assert.equal(lessonName("Are da and ra the same character?"), "Consonant characters");
  assert.equal(lessonName("How do you write dila in Baybayin?"), "Consonant characters");
  assert.equal(lessonName("How do you write babae in Baybayin?"), "Kudlit vowel marks");
  for (const item of baybayinAnswers) {
    assert.ok(lessonForChat(item.question, item.answer), item.question);
  }
});

test("a missed quiz question opens the lesson that teaches that answer", () => {
  const lessonName = (quiz: { questions: Array<{ question: string; type: string; options: string[]; correct_answer: string }> }, index: number) => {
    const question = quiz.questions[index];
    return lessonForQuizItem(question.question, correctAnswerText(question))?.name ?? null;
  };
  assert.equal(lessonName(sampleQuiz, 0), "Introduction to Baybayin");
  assert.equal(lessonName(sampleQuiz, 1), "Introduction to Baybayin");
  assert.equal(lessonName(sampleQuizKudlit, 1), "Kudlit vowel marks");
  assert.equal(lessonName(sampleQuizKudlit, 4), "Kudlit vowel marks");
  assert.equal(lessonName(sampleQuizKudlit, 6), "Kudlit vowel marks");
  assert.equal(lessonName(sampleQuizSyllables, 0), "Introduction to Baybayin");
  assert.equal(lessonName(sampleQuizSyllables, 1), "Kudlit vowel marks");
  assert.equal(lessonName(sampleQuizSyllables, 2), "Consonant characters");
  assert.equal(lessonName(sampleQuizSyllables, 5), "Consonant characters");
  assert.equal(lessonName(sampleQuizSyllables, 6), "Consonant characters");
});
