export function baybayifySymbol(input: string): string {
  return input.replace(/(\w{2})_(\w{2})/g, "$1"); // Always pick xx from xx_yy
}

export function baybayifyWordToArray(input: string): string[] {
  return input
    .replace(/(\w{2})_(\w{2})/g, "$1") // Always pick xx from xx_yy
    .replace(/([bcdfghjklmnpqrstvwxyz])a([aeiou])/gi, "$1_$2")
    .replace(/([bcdfghjklmnpqrstvwxyz])a(?![aeiou])/gi, "$1_")
    .replace(/([bcdfghjklmnpqrstvwxyz])([eiou])/gi, "$1$2_")
    .replace(/([bcdfghjklmnpqrstvwxyz])([bcdfghjklmnpqrstvwxyz])/gi, "$1 _$2")
    .replace(/([bcdfghjklmnpqrstvwxyz])_([bcdfghjklmnpqrstvwxyz])/g, "$1$2") // Merge consonants
    .replace(/(\w*[bcdfghjklmnpqrstvwxyz])\b/gi, "$1+")
    .trim()
    .split(/_|\s/);
}

export default function baybayifyWord(input: string): string {
  const output: string[] = [];

  const normalize = (text: string) =>
    text
      .normalize("NFC")
      .toLowerCase()
      .replace(/[^a-z\s]/g, "");

  const normalized = normalize(input);
  const chars = normalized.split("");

  let i = 0;
  while (i < chars.length) {
    const c = chars[i];
    const next = chars[i + 1];

    if (c === " ") {
      output.push(" ");
      i++;
      continue;
    }

    if (c === "n" && next === "g") {
      const after = chars[i + 2];
      if (after === "a") {
        output.push("ng");
        i += 3;
        continue;
      }
      if (isVowel(after)) {
        output.push("ng" + after);
        i += 3;
        continue;
      }
      output.push("ng+");
      i += 2;
      continue;
    }

    if (isConsonant(c) && next === "a") {
      output.push(c);
      i += 2;
      continue;
    }

    if (isConsonant(c) && isVowel(next)) {
      output.push(c + next);
      i += 2;
      continue;
    }

    if (isConsonant(c)) {
      output.push(c + "+");
      i++;
      continue;
    }

    // vowel alone → keep. A quote keeps it from joining the consonant before it.
    if (isVowel(c)) {
      const previous = output[output.length - 1] ?? "";
      const afterConsonant = /[bcdfghjklmnpqrstvwxyz]$/.test(previous);
      output.push(afterConsonant ? `'${c}` : c);
      i++;
      continue;
    }

    i++;
  }

  return output.join("");
}

export function baybayinToLatin(input: string): string {
  const output: string[] = [];

  const normalize = (text: string) =>
    text
      .normalize("NFC")
      .toLowerCase()
      .replace(/[^a-z\+\s']/g, "");

  const normalized = normalize(input);
  const chars = normalized.split("");

  let i = 0;
  while (i < chars.length) {
    const c = chars[i];
    const next = chars[i + 1];

    if (c === " ") {
      output.push(" ");
      i++;
      continue;
    }

    if (c === "'") {
      i++;
      continue;
    }

    if (c === "n" && next === "g") {
      const after = chars[i + 2];
      if (after === "+") {
        output.push("ng");
        i += 3;
        continue;
      }
      if (isVowel(after)) {
        output.push("ng" + after);
        i += 3;
        continue;
      }
      output.push("nga");
      i += 2;
      continue;
    }

    // Handle consonant + '+'
    if (isConsonant(c) && next === "+") {
      output.push(c); // final consonant, no vowel
      i += 2;
      continue;
    }

    // Handle consonant + vowel
    if (isConsonant(c) && isVowel(next)) {
      output.push(c + next);
      i += 2;
      continue;
    }

    // Handle lone consonant (implied 'a')
    if (isConsonant(c)) {
      output.push(c + "a");
      i++;
      continue;
    }

    // Handle vowel
    if (isVowel(c)) {
      output.push(c);
      i++;
      continue;
    }

    // Skip unsupported
    i++;
  }

  return output.join("");
}

function isVowel(c: string): boolean {
  return ["a", "e", "i", "o", "u"].includes(c);
}

function isConsonant(c: string): boolean {
  return /^[bcdfghjklmnpqrstvwxyz]$/.test(c);
}

const baybayinBases: Record<string, string> = {
  k: "ᜃ",
  g: "ᜄ",
  ng: "ᜅ",
  t: "ᜆ",
  d: "ᜇ",
  n: "ᜈ",
  p: "ᜉ",
  b: "ᜊ",
  m: "ᜋ",
  y: "ᜌ",
  l: "ᜎ",
  w: "ᜏ",
  s: "ᜐ",
  h: "ᜑ",
  r: "ᜍ",
  a: "ᜀ",
  i: "ᜁ",
  e: "ᜁ",
  o: "ᜂ",
  u: "ᜂ",
};

const kudlitI = "ᜒ";
const kudlitU = "ᜓ";
const virama = "᜔";

function appendSyllable(base: string, vowel: string | undefined) {
  if (vowel === "i" || vowel === "e") return base + kudlitI;
  if (vowel === "o" || vowel === "u") return base + kudlitU;
  return base;
}

// The transliterator stores a custom font encoding. This turns that encoding
// into Unicode so the field can be copied as real Baybayin.
export function latinToBaybayinUnicode(encoded: string): string {
  const text = encoded.normalize("NFC").toLowerCase();
  let result = "";
  let i = 0;

  while (i < text.length) {
    const c = text[i];
    const next = text[i + 1];

    if (c === "n" && next === "g") {
      const after = text[i + 2];
      if (after === "+") {
        result += baybayinBases.ng + virama;
        i += 3;
        continue;
      }
      result += appendSyllable(baybayinBases.ng, isVowel(after) ? after : undefined);
      i += isVowel(after) ? 3 : 2;
      continue;
    }

    if (isVowel(c) && (i === 0 || !isConsonant(text[i - 1]) || text[i - 1] === undefined)) {
      result += baybayinBases[c];
      i++;
      continue;
    }

    if (isConsonant(c) && isVowel(next)) {
      const base = baybayinBases[c];
      if (base) result += appendSyllable(base, next);
      i += 2;
      continue;
    }

    if (isConsonant(c) && next === "+") {
      const base = baybayinBases[c];
      if (base) result += base + virama;
      i += 2;
      continue;
    }

    if (isConsonant(c)) {
      const base = baybayinBases[c];
      if (base) result += base;
      i++;
      continue;
    }

    if (c === " " || c === "\n") {
      result += c;
      i++;
      continue;
    }

    if (c === "'") {
      i++;
      continue;
    }

    i++;
  }

  return result;
}

const encodedBases: Record<string, string> = {
  "ᜀ": "a",
  "ᜁ": "i",
  "ᜂ": "o",
  "ᜃ": "k",
  "ᜄ": "g",
  "ᜅ": "ng",
  "ᜆ": "t",
  "ᜇ": "d",
  "ᜈ": "n",
  "ᜉ": "p",
  "ᜊ": "b",
  "ᜋ": "m",
  "ᜌ": "y",
  "ᜍ": "r",
  "ᜎ": "l",
  "ᜏ": "w",
  "ᜐ": "s",
  "ᜑ": "h",
};

const independentVowels = new Set(["ᜀ", "ᜁ", "ᜂ"]);

// Edits in the Baybayin field come back as Unicode. Store the font encoding
// again so the Latin side can still be derived from it. Typed Latin codes
// such as "bt" are kept as-is.
export function baybayinUnicodeToEncoded(input: string): string {
  const chars = Array.from(input.normalize("NFC").toLowerCase());
  let result = "";

  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    const next = chars[i + 1];
    const base = encodedBases[c];

    if (base) {
      if (next === virama) {
        result += independentVowels.has(c) ? base : `${base}+`;
        i++;
      } else if (next === kudlitI || next === kudlitU) {
        result += independentVowels.has(c) ? base : base + (next === kudlitI ? "i" : "o");
        i++;
      } else {
        const standalone = independentVowels.has(c) && /[bcdfghjklmnpqrstvwxyz]$/.test(result);
        result += standalone ? `'${base}` : base;
      }
      continue;
    }

    if (c === kudlitI || c === kudlitU || c === virama) continue;
    if (c === " " || c === "\n" || c === "+" || isVowel(c) || isConsonant(c)) {
      result += c;
    }
  }

  return result;
}
