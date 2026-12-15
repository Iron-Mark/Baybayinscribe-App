import { latinToBaybayinUnicode } from "@/lib/baybayify";

const CONSONANT = /^[bcdfghjklmnpqrstvwxyz]$/;

function normalizePart(part: string): string {
  const cleaned = part.trim().toLowerCase().replace(/\+$/, "");
  if (!cleaned) return "";
  if (cleaned === "ng") return "nga";
  if (CONSONANT.test(cleaned)) return `${cleaned}a`;
  return cleaned;
}

function speak(parts: string[]): string {
  if (parts.length <= 1) return parts[0] ?? "";
  if (parts.length === 2) return `${parts[0]} or ${parts[1]}`;
  return `${parts.slice(0, -1).join(", ")}, or ${parts[parts.length - 1]}`;
}

export const readingLessons = {
  introduction: { id: "sample-baybayin-introduction", name: "Introduction to Baybayin" },
  kudlit: { id: "sample-baybayin-kudlit", name: "Kudlit vowel marks" },
  consonants: { id: "sample-baybayin-consonants", name: "Consonant characters" },
} as const;

const VOWELS = new Set(["a", "e", "i", "o", "u"]);
const VIRAMA = "\u1714";

function readingParts(label: string | readonly string[]): string[] {
  const raw = typeof label === "string" ? label.split("_") : [...label];
  return raw.map((part) => normalizePart(part)).filter(Boolean);
}

export function lessonForReading(label: string | readonly string[]) {
  const parts = readingParts(label);
  if (parts.length === 0) return null;
  if (parts.some((part) => part.startsWith("ng") || part.startsWith("d") || part.startsWith("r"))) {
    return readingLessons.consonants;
  }
  if (parts.some((part) => !VOWELS.has(part) && !part.endsWith("a"))) {
    return readingLessons.kudlit;
  }
  return readingLessons.introduction;
}

export function lessonsForReadings(labels: readonly (string | readonly string[])[]) {
  const seen = new Set<string>();
  const lessons: Array<(typeof readingLessons)[keyof typeof readingLessons]> = [];
  for (const label of labels) {
    const lesson = lessonForReading(label);
    if (!lesson || seen.has(lesson.id)) continue;
    seen.add(lesson.id);
    lessons.push(lesson);
  }
  return lessons;
}

const CLOSED_CHAT = /not in these lessons|only answers about the script|can't be sent|sign in to use live/i;

export function lessonForChat(question: string, answer: string) {
  if (!answer.trim() || CLOSED_CHAT.test(answer)) return null;
  const text = `${question}\n${answer}`.toLowerCase();
  if (/\bbabae\b/.test(text) || /reads it as e/.test(text)) return readingLessons.kudlit;
  const glyphs = `${question} ${answer}`.match(/[\u1700-\u171F]/g)?.join("") ?? "";
  const fromGlyphs = lessonForScript(glyphs);
  if (fromGlyphs) return fromGlyphs;
  if (/\b(nga|daga|sira|bunga|ra)\b/.test(text) || /\bda\b/.test(text)) return readingLessons.consonants;
  if (/\bkudlit\b/.test(text)) return readingLessons.kudlit;
  if (/\b(baybayin|vowel|vowels|bata|syllable|consonant|consonants)\b/.test(text)) {
    return readingLessons.introduction;
  }
  return null;
}

const KUDLIT_TOPIC = /\bkudlit\b|mark above|mark below|\bi sign\b|\bu sign\b|be or bi|bo or bu|ke or ki|ko or ku|ge or gi|go or gu|me or mi|mo or mu/;
const NO_KUDLIT = /no kudlit|\balone\b/;

export function lessonForQuizItem(question: string, correctAnswer: string) {
  const text = `${question}\n${correctAnswer}`.toLowerCase();
  const glyphs = `${question} ${correctAnswer}`.match(/[\u1700-\u171F]/g)?.join("") ?? "";
  if (KUDLIT_TOPIC.test(text) && !NO_KUDLIT.test(text)) return readingLessons.kudlit;
  if (/[ᜒᜓ]/.test(glyphs) && !/[ᜅᜇᜍ]/.test(glyphs)) return readingLessons.kudlit;
  return lessonForChat(question, correctAnswer) ?? lessonForScript(glyphs);
}

export function lessonForScript(unicode: string) {
  if (!unicode || unicode.includes(VIRAMA) || !/[\u1700-\u171F]/.test(unicode)) return null;
  if (/[ᜅᜇᜍ]/.test(unicode)) return readingLessons.consonants;
  if (/[ᜒᜓ]/.test(unicode)) return readingLessons.kudlit;
  if (/[\u1703-\u1711][\u1712\u1713]?[\u1701\u1702]/.test(unicode)) return readingLessons.kudlit;
  return readingLessons.introduction;
}

export function describeReading(label: string | readonly string[]): { glyphs: string; spoken: string } {
  const raw = typeof label === "string" ? label.split("_") : [...label];
  const parts = raw.map((part) => normalizePart(part)).filter(Boolean);
  const glyphs = [...new Set(parts.map((part) => latinToBaybayinUnicode(part)).filter(Boolean))].join(" ");
  return { glyphs, spoken: speak(parts) };
}

export const practiceCharacters: Array<string | string[]> = [
  "a",
  ["e", "i"],
  ["o", "u"],
  "ba",
  ["be", "bi"],
  ["bo", "bu"],
  "ka",
  ["ke", "ki"],
  ["ko", "ku"],
  "da",
  ["de", "di"],
  ["do", "du"],
  "ga",
  ["ge", "gi"],
  ["go", "gu"],
  "ha",
  ["he", "hi"],
  ["ho", "hu"],
  "la",
  ["le", "li"],
  ["lo", "lu"],
  "ma",
  ["me", "mi"],
  ["mo", "mu"],
  "na",
  ["ne", "ni"],
  ["no", "nu"],
  "nga",
  ["nge", "ngi"],
  ["ngo", "ngu"],
  "pa",
  ["pe", "pi"],
  ["po", "pu"],
  "ra",
  ["re", "ri"],
  ["ro", "ru"],
  "sa",
  ["se", "si"],
  ["so", "su"],
  "ta",
  ["te", "ti"],
  ["to", "tu"],
  "wa",
  ["we", "wi"],
  ["wo", "wu"],
  "ya",
  ["ye", "yi"],
  ["yo", "yu"],
];
