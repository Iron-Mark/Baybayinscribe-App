const VIRAMA = "\u1714";
const UNSUPPORTED = "cfjqvxz";

export function lessonVowelNote(unicode: string): string {
  if (!unicode.includes(VIRAMA)) return "";
  return "These lessons keep the vowel on each character. The mark that cancels a vowel is a later addition, and these lessons do not use it.";
}

export function unsupportedBaybayinLetters(text: string): string[] {
  const found: string[] = [];
  const seen = new Set<string>();
  for (const char of Array.from(text.normalize("NFC").toLowerCase())) {
    const missing =
      UNSUPPORTED.includes(char) ||
      (/\p{L}/u.test(char) && (char < "a" || char > "z"));
    if (!missing || seen.has(char)) continue;
    seen.add(char);
    found.push(char);
  }
  return found;
}

export function unsupportedLetterNote(letters: readonly string[]): string {
  if (letters.length === 0) return "";
  const list =
    letters.length === 1
      ? letters[0]
      : letters.length === 2
        ? `${letters[0]} or ${letters[1]}`
        : `${letters.slice(0, -1).join(", ")}, or ${letters[letters.length - 1]}`;
  const verb = letters.length === 1 ? "That letter is" : "Those letters are";
  return `Baybayin has no character for ${list}. ${verb} left out of this writing.`;
}
