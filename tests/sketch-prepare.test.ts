import assert from "node:assert/strict";
import test from "node:test";
import { selectReadings } from "../lib/sketch-readings";
import { prepareSketchPixels } from "../lib/sketch-ink";
import type { InferenceResult } from "../types/type.inference";

function box(
  className: string,
  confidence: number,
  x: number,
  y = 10,
  width = 80,
  height = 80
): InferenceResult {
  return { className, confidence, x, y, width, height };
}

function blank(width: number, height: number) {
  const pixels = new Uint8ClampedArray(width * height * 4);
  pixels.fill(255);
  return pixels;
}

function inkCount(pixels: Uint8ClampedArray) {
  let count = 0;
  for (let index = 0; index < pixels.length; index += 4) {
    if (pixels[index] === 0) count++;
  }
  return count;
}

test("overlapping sketch guesses keep one box and prefer the syllable", () => {
  const readings = selectReadings(
    [box("b", 0.55, 20), box("ba", 0.5, 24), box("ka", 0.9, 300)],
    { sketch: true }
  );
  assert.deepEqual(readings.map((item) => item.className), ["ba", "ka"]);
});

test("a much stronger bare consonant stays when the syllable is weak", () => {
  const readings = selectReadings([box("b", 0.8, 20), box("ba", 0.4, 22)], { sketch: true });
  assert.deepEqual(readings.map((item) => item.className), ["b"]);
});

test("separate characters both survive and stay left to right", () => {
  const readings = selectReadings(
    [box("ta", 0.7, 220), box("ba", 0.9, 20)],
    { sketch: true }
  );
  assert.deepEqual(readings.map((item) => item.className), ["ba", "ta"]);
});

test("a photo keeps the stronger class without swapping in a syllable", () => {
  const readings = selectReadings([box("b", 0.8, 20), box("ba", 0.75, 22)], { sketch: false });
  assert.deepEqual(readings.map((item) => item.className), ["b"]);
});

test("vowel classes are not rewritten into a consonant syllable", () => {
  const readings = selectReadings([box("a", 0.6, 20), box("e_i", 0.55, 22)], { sketch: true });
  assert.deepEqual(readings.map((item) => item.className), ["a"]);
});

test("a thin gray stroke becomes solid ink and stays inside the canvas", () => {
  const width = 16;
  const height = 16;
  const pixels = blank(width, height);
  for (let x = 6; x <= 10; x++) {
    const index = (8 * width + x) * 4;
    pixels[index] = 180;
    pixels[index + 1] = 180;
    pixels[index + 2] = 180;
    pixels[index + 3] = 255;
  }
  const prepared = prepareSketchPixels(pixels, width, height);
  assert.equal(prepared[(8 * width + 8) * 4], 0);
  assert.equal(prepared[(6 * width + 8) * 4], 0);
  assert.equal(prepared[0], 255);
  assert.ok(inkCount(prepared) < width * height);
  assert.equal(prepared.length, pixels.length);
});

test("a stroke that is already thick is not grown", () => {
  const width = 20;
  const height = 20;
  const pixels = blank(width, height);
  for (let y = 6; y < 14; y++) {
    for (let x = 6; x < 14; x++) {
      const index = (y * width + x) * 4;
      pixels[index] = 0;
      pixels[index + 1] = 0;
      pixels[index + 2] = 0;
    }
  }
  const prepared = prepareSketchPixels(pixels, width, height);
  assert.equal(inkCount(prepared), 64);
});

test("a filled canvas stays filled without walking off the image", () => {
  const pixels = blank(32, 32);
  for (let index = 0; index < pixels.length; index += 4) {
    pixels[index] = 0;
    pixels[index + 1] = 0;
    pixels[index + 2] = 0;
  }
  const prepared = prepareSketchPixels(pixels, 32, 32);
  assert.equal(inkCount(prepared), 32 * 32);
});
