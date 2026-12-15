import assert from "node:assert/strict";
import test from "node:test";
import { scanSamples } from "../lib/scan-samples";

test("public scanner samples are the characters the recognizer reads", () => {
  assert.deepEqual(
    scanSamples.map((sample) => sample.label),
    ["ba", "bi"],
  );
  assert.equal(scanSamples[0]?.glyph, "ᜊ");
  assert.equal(scanSamples[1]?.glyph, "ᜊᜒ");
  const offered = scanSamples.map((sample) => sample.src).join(" ");
  assert.equal(offered.includes("bu.png"), false);
  assert.equal(offered.includes("nga.png"), false);
});
