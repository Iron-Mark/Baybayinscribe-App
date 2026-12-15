import assert from "node:assert/strict";
import test from "node:test";
import baybayifyWord, {
  baybayinToLatin,
  baybayinUnicodeToEncoded,
  latinToBaybayinUnicode,
} from "../lib/baybayify";

test("custom Baybayin encoding displays as Unicode", () => {
  assert.equal(baybayifyWord("bata"), "bt");
  assert.equal(latinToBaybayinUnicode("bt"), "ᜊᜆ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("be")), "ᜊᜒ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("bi")), "ᜊᜒ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("bo")), "ᜊᜓ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("bu")), "ᜊᜓ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("b")), "ᜊ᜔");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("ako")), "ᜀᜃᜓ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("ba ta")), "ᜊ ᜆ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("nga")), "ᜅ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("bunga")), "ᜊᜓᜅ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("sanga")), "ᜐᜅ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("ama")), "ᜀᜋ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("ina")), "ᜁᜈ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("wika")), "ᜏᜒᜃ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("puso")), "ᜉᜓᜐᜓ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("daga")), "ᜇᜄ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("sira")), "ᜐᜒᜍ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("mata")), "ᜋᜆ");
  assert.equal(baybayifyWord("ang"), "ang+");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("ang")), "ᜀᜅ᜔");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("anga")), "ᜀᜅ");
  assert.equal(baybayinToLatin(baybayifyWord("ang")), "ang");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("gabi")), "ᜄᜊᜒ");
  assert.equal(baybayinToLatin(baybayifyWord("bunga")), "bunga");
  assert.equal(latinToBaybayinUnicode("nga"), "ᜅ");
  assert.equal(latinToBaybayinUnicode("ngi"), "ᜅᜒ");
  assert.equal(latinToBaybayinUnicode("ng+"), "ᜅ᜔");
  assert.equal(latinToBaybayinUnicode("ra"), "ᜍ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("cafe")), "");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("fa")), "");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("fi")), "");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("f")), "");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("family")), "ᜋᜒᜎ᜔ᜌ᜔");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("box")), "ᜊᜓ");
  assert.doesNotMatch(latinToBaybayinUnicode(baybayifyWord("java")), /undefined/);
  assert.doesNotMatch(latinToBaybayinUnicode(baybayifyWord("quiz")), /undefined/);
  assert.doesNotMatch(latinToBaybayinUnicode(baybayifyWord("van")), /undefined/);
  assert.doesNotMatch(latinToBaybayinUnicode(baybayifyWord("zoo")), /undefined/);
  assert.equal(latinToBaybayinUnicode(baybayifyWord("bata")), "ᜊᜆ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("babae")), "ᜊᜊᜁ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("babe")), "ᜊᜊᜒ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("tao")), "ᜆᜂ");
  assert.equal(latinToBaybayinUnicode(baybayifyWord("buo")), "ᜊᜓᜂ");
  assert.equal(baybayinToLatin(baybayifyWord("babae")), "babae");
});

test("Baybayin field edits convert Unicode back to the custom encoding", () => {
  assert.equal(baybayinUnicodeToEncoded("ᜊᜆ"), "bt");
  assert.equal(baybayinUnicodeToEncoded("ᜊᜒ"), "bi");
  assert.equal(baybayinUnicodeToEncoded("ᜊᜓ"), "bo");
  assert.equal(baybayinUnicodeToEncoded("ᜊ᜔"), "b+");
  assert.equal(baybayinUnicodeToEncoded("ᜀᜃᜓ"), "ako");
  assert.equal(baybayinUnicodeToEncoded("ᜊᜊᜁ"), "bb'i");
  assert.equal(latinToBaybayinUnicode(baybayinUnicodeToEncoded("ᜊᜊᜁ")), "ᜊᜊᜁ");
  assert.equal(baybayinUnicodeToEncoded("bt"), "bt");
  assert.equal(baybayinUnicodeToEncoded(""), "");
});
