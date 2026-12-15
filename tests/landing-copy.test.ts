import assert from "node:assert/strict";
import test from "node:test";
import { landingCopy } from "../components/landing/copy";

test("the demonstration describes the three screens it actually shows", () => {
  for (const copy of Object.values(landingCopy)) {
    assert.doesNotMatch(copy.demoBody, /scan/i);
    assert.match(copy.demoBody, /bata/i);
  }
});

test("the feature row links lessons, the transliterator, and the scanner", () => {
  for (const copy of Object.values(landingCopy)) {
    assert.deepEqual(
      copy.featuresList.map((feature) => feature.href),
      ["/learn", "/transliterator", "/ai/vision"],
    );
    const titles = new Set(copy.featuresList.map((feature) => feature.title));
    assert.equal(titles.size, 3);
    for (const feature of copy.featuresList) {
      assert.equal(feature.points.length, 2);
      assert.doesNotMatch(feature.caption, /7/);
    }
  }
});
