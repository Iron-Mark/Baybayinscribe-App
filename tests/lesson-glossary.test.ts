import assert from "node:assert/strict";
import test from "node:test";
import { localTranslation } from "../lib/ai/lesson-glossary";
import baybayifyWord, { latinToBaybayinUnicode } from "../lib/baybayify";
import {
  resetTranslatePhraseState,
  translatePhrase,
} from "../lib/ai/translate-phrase";

test("lesson English words become Tagalog without a model", () => {
  assert.equal(localTranslation("child", "en-tl"), "bata");
  assert.equal(localTranslation("the child", "en-tl"), "bata");
  assert.equal(localTranslation("heart", "en-tl"), "puso");
  assert.equal(localTranslation("night", "en-tl"), "gabi");
  assert.equal(localTranslation("to buy", "en-tl"), "bili");
  assert.equal(localTranslation("bata", "en-tl"), "bata");
  assert.equal(localTranslation("five", "en-tl"), "lima");
  assert.equal(localTranslation("branch", "en-tl"), "sanga");
  assert.equal(localTranslation("tongue", "en-tl"), "dila");
  assert.equal(localTranslation("foam", "en-tl"), "bula");
  assert.equal(localTranslation("house", "en-tl"), "bahay");
  assert.equal(localTranslation("window", "en-tl"), null);
  assert.equal(localTranslation("bata", "tl-en"), "child");
  assert.equal(localTranslation("puso", "tl-en"), "heart");
  assert.equal(localTranslation("bahay", "tl-en"), "house");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("bata")), "ᜊᜆ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("puso")), "ᜉᜓᜐᜓ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("gabi")), "ᜄᜊᜒ");
});

test("a lesson word translates with no key and does not call the model", async () => {
  resetTranslatePhraseState();
  let calls = 0;
  const fetchImpl: typeof fetch = async () => {
    calls += 1;
    return new Response("{}", { status: 500 });
  };
  const child = await translatePhrase("child", "en-tl", {
    apiKey: "",
    fetchImpl,
    actorKey: "guest:glossary-child",
  });
  const heart = await translatePhrase("heart", "tl-en", {
    apiKey: "",
    fetchImpl,
    actorKey: "guest:glossary-heart",
  });
  const reverse = await translatePhrase("puso", "tl-en", {
    apiKey: "",
    fetchImpl,
    actorKey: "guest:glossary-puso",
  });
  assert.equal(child.ok && child.text, "bata");
  assert.equal(heart.ok, false);
  assert.equal(reverse.ok && reverse.text, "heart");
  assert.equal(calls, 0);
});
