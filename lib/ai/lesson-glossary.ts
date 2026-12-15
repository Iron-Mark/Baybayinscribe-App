const PAIRS: { tagalog: string; english: string; aliases: string[] }[] = [
  { tagalog: "bata", english: "child", aliases: ["kid", "a child", "the child"] },
  { tagalog: "mata", english: "eye", aliases: ["eyes"] },
  { tagalog: "ama", english: "father", aliases: ["dad"] },
  { tagalog: "ina", english: "mother", aliases: ["mom"] },
  { tagalog: "bili", english: "to buy", aliases: ["buy"] },
  { tagalog: "sama", english: "to accompany", aliases: ["accompany"] },
  { tagalog: "aso", english: "dog", aliases: [] },
  { tagalog: "gabi", english: "night", aliases: ["evening"] },
  { tagalog: "wika", english: "language", aliases: [] },
  { tagalog: "puso", english: "heart", aliases: [] },
  { tagalog: "bunga", english: "flower", aliases: [] },
  { tagalog: "daga", english: "rat", aliases: [] },
  { tagalog: "sira", english: "broken", aliases: [] },
  { tagalog: "babae", english: "woman", aliases: [] },
  { tagalog: "bula", english: "foam", aliases: ["bubble"] },
  { tagalog: "lima", english: "five", aliases: [] },
  { tagalog: "sanga", english: "branch", aliases: [] },
  { tagalog: "dila", english: "tongue", aliases: [] },
  { tagalog: "bahay", english: "house", aliases: ["home"] },
];

function phraseKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function englishMatch(pair: { english: string; aliases: string[] }, phrase: string): boolean {
  if (pair.english === phrase || pair.aliases.includes(phrase)) return true;
  const bare = phrase.replace(/^(?:a|an|the)\s+/, "");
  return bare !== phrase && (pair.english === bare || pair.aliases.includes(bare));
}

export function localTranslation(
  text: string,
  direction: "en-tl" | "tl-en"
): string | null {
  const phrase = phraseKey(text);
  if (!phrase) return null;

  if (direction === "en-tl") {
    const known = PAIRS.find((pair) => pair.tagalog === phrase);
    if (known) return known.tagalog;
    const hit = PAIRS.find((pair) => englishMatch(pair, phrase));
    return hit ? hit.tagalog : null;
  }

  const hit = PAIRS.find((pair) => pair.tagalog === phrase);
  return hit ? hit.english : null;
}
