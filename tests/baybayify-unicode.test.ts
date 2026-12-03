import assert from "node:assert/strict";
import test from "node:test";
import baybayifyWord, {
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
  assert.equal(latinToBaybayinUnicode("nga"), "ᜅ");
  assert.equal(latinToBaybayinUnicode("ngi"), "ᜅᜒ");
  assert.equal(latinToBaybayinUnicode("ng+"), "ᜅ᜔");
  assert.equal(latinToBaybayinUnicode("ra"), "ᜍ");
});

test("Baybayin field edits convert Unicode back to the custom encoding", () => {
  assert.equal(baybayinUnicodeToEncoded("ᜊᜆ"), "bt");
  assert.equal(baybayinUnicodeToEncoded("ᜊᜒ"), "bi");
  assert.equal(baybayinUnicodeToEncoded("ᜊᜓ"), "bo");
  assert.equal(baybayinUnicodeToEncoded("ᜊ᜔"), "b+");
  assert.equal(baybayinUnicodeToEncoded("ᜀᜃᜓ"), "ako");
  assert.equal(baybayinUnicodeToEncoded("bt"), "bt");
  assert.equal(baybayinUnicodeToEncoded(""), "");
});
