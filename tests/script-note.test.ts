import assert from "node:assert/strict";
import test from "node:test";
import baybayifyWord, { latinToBaybayinUnicode } from "../lib/baybayify";
import { lessonVowelNote, unsupportedBaybayinLetters, unsupportedLetterNote } from "../lib/script-note";

test("the transliterator notes a cancelled vowel and leaves open syllables alone", () => {
  const bata = latinToBaybayinUnicode(baybayifyWord("bata"));
  const anga = latinToBaybayinUnicode(baybayifyWord("anga"));
  const ang = latinToBaybayinUnicode(baybayifyWord("ang"));
  assert.equal(lessonVowelNote(bata), "");
  assert.equal(lessonVowelNote(anga), "");
  assert.match(lessonVowelNote(ang), /these lessons do not use it/);
  assert.equal(lessonVowelNote(ang).includes("᜔"), false);
  assert.doesNotMatch(lessonVowelNote(ang), /krus-kudlit is the only/);
});

test("letters Baybayin does not write are named and left out", () => {
  assert.deepEqual(unsupportedBaybayinLetters("cafe"), ["c", "f"]);
  assert.deepEqual(unsupportedBaybayinLetters("bata"), []);
  assert.deepEqual(unsupportedBaybayinLetters("niño"), ["ñ"]);
  assert.match(unsupportedLetterNote(["c", "f"]), /no character for c or f/);
  assert.match(unsupportedLetterNote(["f"]), /That letter is left out/);
  assert.equal(unsupportedLetterNote([]), "");
});
