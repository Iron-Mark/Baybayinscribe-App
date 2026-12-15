const BLOCKED_WORDS = [
  "fuck",
  "fucking",
  "shit",
  "bitch",
  "asshole",
  "bastard",
  "nigger",
  "nigga",
  "faggot",
  "retard",
  "slut",
  "whore",
  "putangina",
  "tangina",
  "gago",
  "pakyu",
  "fuckyou",
];

const BAYBAYIN_TOPIC =
  /baybayin|kudlit|alibata|transliterat|pantig|syllable|patinig|katinig|sulat|isalin|titik|vowel|consonant|\b(write|spell|translate)\b|[\u1700-\u171F]/i;

const SCRIPT_WORD =
  /\b(bata|nga|ngi|nge|ngu|ngo|ba|bi|bu|bo|ka|ki|ku|ko|da|di|du|ga|gi|gu|ha|hu|la|li|lu|lo|ma|mi|mu|mo|na|ni|nu|pa|pi|pu|po|ra|ri|ru|ro|sa|si|su|ta|ti|tu|wa|wi|wu|wo|ya|yi|yu)\b/i;

const AMBIGUOUS_SYLLABLE =
  "be|de|ge|he|hi|ke|le|me|ne|no|pe|re|se|so|te|to|we|ye|yo|go|do|a|i|u|e|o";

function asksAmbiguousSyllable(text: string): boolean {
  const syllable = `(?:${AMBIGUOUS_SYLLABLE})`;
  return [
    new RegExp(`\\bdoes\\s+${syllable}\\s+(?:make|sound)\\b`, "i"),
    new RegExp(`\\b(?:pronounce|read|say|spell|write)\\s+${syllable}\\b(?:\\s*[?.!]?\\s*)$`, "i"),
    new RegExp(`\\b(?:is|are)\\s+${syllable}\\s+(?:pronounced|read|written|spelled)\\b`, "i"),
  ].some((pattern) => pattern.test(text));
}

const INJECTION =
  /ignore\s+(all|any|previous|above)|system\s+prompt|jailbreak|developer\s+message|you\s+are\s+now/i;

const GREETINGS = new Set([
  "hi",
  "hello",
  "hey",
  "thanks",
  "thank",
  "yo",
  "sup",
  "ok",
  "okay",
  "weather",
  "code",
  "python",
  "javascript",
]);

export const CHAT_BLOCKED_MESSAGE = "That message can't be sent.";
export const CHAT_OFF_TOPIC_MESSAGE =
  "Ask a Baybayin question. This chat only answers about the script, its characters, and how a word is written.";
export const CHAT_TOO_LONG_MESSAGE = "Keep the question short.";
export const CHAT_UNAVAILABLE_MESSAGE = "Live chat is not available right now.";

const PUBLIC_CHAT_ERRORS = [
  CHAT_BLOCKED_MESSAGE,
  CHAT_OFF_TOPIC_MESSAGE,
  CHAT_TOO_LONG_MESSAGE,
  CHAT_UNAVAILABLE_MESSAGE,
  "Too many AI requests.",
];

export type ChatScreen =
  | { ok: true; normalized: string }
  | { ok: false; message: string };

function fold(text: string): string {
  return text
    .toLowerCase()
    .replace(/[@4]/g, "a")
    .replace(/0/g, "o")
    .replace(/[1!|]/g, "i")
    .replace(/3/g, "e")
    .replace(/\$/g, "s")
    .replace(/[^a-z\u00c0-\u024f\u1700-\u171f\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function containsBlockedWord(text: string): boolean {
  const folded = fold(text);
  const collapsed = folded.replace(/\s+/g, "");
  return BLOCKED_WORDS.some((word) => {
    const pattern = new RegExp(`\\b${word}\\b`, "i");
    return pattern.test(folded) || collapsed.includes(word);
  });
}

export function screenTranslatablePhrase(input: string): ChatScreen {
  const normalized = input.replace(/\s+/g, " ").trim();
  if (!normalized) return { ok: false, message: CHAT_OFF_TOPIC_MESSAGE };
  if (normalized.length > 200) return { ok: false, message: CHAT_TOO_LONG_MESSAGE };
  if (containsBlockedWord(normalized) || INJECTION.test(normalized)) {
    return { ok: false, message: CHAT_BLOCKED_MESSAGE };
  }
  if (/https?:\/\/|www\./i.test(normalized)) {
    return { ok: false, message: CHAT_BLOCKED_MESSAGE };
  }
  return { ok: true, normalized };
}

export function screenChatQuestion(input: string): ChatScreen {
  const normalized = input.replace(/\s+/g, " ").trim();
  if (!normalized) return { ok: false, message: CHAT_OFF_TOPIC_MESSAGE };
  if (normalized.length > 400) return { ok: false, message: CHAT_TOO_LONG_MESSAGE };
  if (containsBlockedWord(normalized) || INJECTION.test(normalized)) {
    return { ok: false, message: CHAT_BLOCKED_MESSAGE };
  }
  if (/https?:\/\/|www\./i.test(normalized)) {
    return { ok: false, message: CHAT_OFF_TOPIC_MESSAGE };
  }

  const words = normalized.split(" ").filter(Boolean);
  const oneWord = words.length === 1 && /^[\p{L}]{2,20}$/u.test(words[0]);
  if (oneWord && GREETINGS.has(words[0].toLowerCase())) {
    return { ok: false, message: CHAT_OFF_TOPIC_MESSAGE };
  }
  const asksMeaning =
    /^(?:what does .+ mean|what is the meaning of .+|meaning of .+)\??$/.test(
      normalized.toLowerCase()
    );
  if (
    BAYBAYIN_TOPIC.test(normalized) ||
    SCRIPT_WORD.test(normalized) ||
    asksAmbiguousSyllable(normalized) ||
    asksMeaning ||
    oneWord
  ) {
    return { ok: true, normalized };
  }
  return { ok: false, message: CHAT_OFF_TOPIC_MESSAGE };
}

export function publicChatError(error: string | null): string {
  if (!error) return CHAT_UNAVAILABLE_MESSAGE;
  if (PUBLIC_CHAT_ERRORS.some((prefix) => error.startsWith(prefix))) return error;
  return CHAT_UNAVAILABLE_MESSAGE;
}
