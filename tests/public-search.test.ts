import assert from "node:assert/strict";
import test from "node:test";
import { matchesSearch, withLessonGlosses } from "../lib/public-search";

test("public search matches a title, a description, or a Baybayin spelling", () => {
  assert.equal(matchesSearch("", "Introduction to Baybayin"), true);
  assert.equal(matchesSearch("bata", "Introduction to Baybayin", "bata is written ᜊᜆ"), true);
  assert.equal(matchesSearch("ᜊᜆ", "Bata, the word for child, is ᜊᜆ."), true);
  assert.equal(matchesSearch("kudlit", "Kudlit vowel marks"), true);
  assert.equal(matchesSearch("window", "Introduction to Baybayin", "bata is written ᜊᜆ"), false);
  assert.equal(
    matchesSearch("flower", ...withLessonGlosses(["Read bunga with nga as one character"])),
    true
  );
  assert.equal(
    matchesSearch("night", ...withLessonGlosses(["Gabi keeps the mark above on bi"])),
    true
  );
  assert.equal(
    matchesSearch("flower", ...withLessonGlosses(["Bata, the word for child, is written ᜊᜆ."])),
    false
  );
});
