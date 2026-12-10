const INK_CHANNEL = 245;
const THIN_STROKE = 5;
const SAMPLE_LIMIT = 4000;
const RUN_LIMIT = 40;

function isInk(pixels: Uint8ClampedArray, width: number, x: number, y: number) {
  return pixels[(y * width + x) * 4] === 0;
}

function runLength(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  x: number,
  y: number,
  stepX: number,
  stepY: number
) {
  let count = 1;
  for (let step = 1; step < RUN_LIMIT && count < RUN_LIMIT; step++) {
    const nextX = x + stepX * step;
    const nextY = y + stepY * step;
    if (nextX < 0 || nextY < 0 || nextX >= width || nextY >= height) break;
    if (!isInk(pixels, width, nextX, nextY)) break;
    count++;
  }
  for (let step = 1; step < RUN_LIMIT && count < RUN_LIMIT; step++) {
    const nextX = x - stepX * step;
    const nextY = y - stepY * step;
    if (nextX < 0 || nextY < 0 || nextX >= width || nextY >= height) break;
    if (!isInk(pixels, width, nextX, nextY)) break;
    count++;
  }
  return count;
}

function medianStrokeWidth(pixels: Uint8ClampedArray, width: number, height: number) {
  const samples: number[] = [];
  for (let y = 0; y < height && samples.length < SAMPLE_LIMIT; y++) {
    for (let x = 0; x < width && samples.length < SAMPLE_LIMIT; x++) {
      if (!isInk(pixels, width, x, y)) continue;
      const across = runLength(pixels, width, height, x, y, 1, 0);
      const down = runLength(pixels, width, height, x, y, 0, 1);
      samples.push(Math.min(across, down));
    }
  }
  if (samples.length === 0) return 0;
  samples.sort((a, b) => a - b);
  return samples[Math.floor((samples.length - 1) / 2)];
}

function dilateInk(pixels: Uint8ClampedArray, width: number, height: number) {
  const next = new Uint8ClampedArray(pixels.length);
  next.fill(255);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let hit = false;
      for (let offsetY = -1; offsetY <= 1 && !hit; offsetY++) {
        for (let offsetX = -1; offsetX <= 1; offsetX++) {
          const nextX = x + offsetX;
          const nextY = y + offsetY;
          if (nextX < 0 || nextY < 0 || nextX >= width || nextY >= height) continue;
          if (isInk(pixels, width, nextX, nextY)) {
            hit = true;
            break;
          }
        }
      }
      if (!hit) continue;
      const index = (y * width + x) * 4;
      next[index] = 0;
      next[index + 1] = 0;
      next[index + 2] = 0;
      next[index + 3] = 255;
    }
  }
  return next;
}

export function prepareSketchPixels(pixels: Uint8ClampedArray, width: number, height: number) {
  if (width < 1 || height < 1 || pixels.length !== width * height * 4) return pixels.slice();
  const binary = new Uint8ClampedArray(pixels.length);
  for (let index = 0; index < pixels.length; index += 4) {
    const ink = pixels[index] < INK_CHANNEL || pixels[index + 1] < INK_CHANNEL || pixels[index + 2] < INK_CHANNEL;
    const value = ink ? 0 : 255;
    binary[index] = value;
    binary[index + 1] = value;
    binary[index + 2] = value;
    binary[index + 3] = 255;
  }
  const stroke = medianStrokeWidth(binary, width, height);
  if (stroke === 0 || stroke >= THIN_STROKE) return binary;
  let current = binary;
  const passes = stroke < 3 ? 2 : 1;
  for (let pass = 0; pass < passes; pass++) current = dilateInk(current, width, height);
  return current;
}
