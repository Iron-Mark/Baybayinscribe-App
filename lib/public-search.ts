const LESSON_GLOSSES: { tagalog: string; english: string[] }[] = [
  { tagalog: "bata", english: ["child", "kid"] },
  { tagalog: "mata", english: ["eye", "eyes"] },
  { tagalog: "ama", english: ["father", "dad"] },
  { tagalog: "ina", english: ["mother", "mom"] },
  { tagalog: "bili", english: ["buy"] },
  { tagalog: "sama", english: ["accompany"] },
  { tagalog: "aso", english: ["dog"] },
  { tagalog: "gabi", english: ["night", "evening"] },
  { tagalog: "wika", english: ["language"] },
  { tagalog: "puso", english: ["heart"] },
  { tagalog: "bunga", english: ["flower"] },
  { tagalog: "daga", english: ["rat"] },
  { tagalog: "sira", english: ["broken"] },
  { tagalog: "babae", english: ["woman"] },
  { tagalog: "bula", english: ["foam", "bubble"] },
  { tagalog: "lima", english: ["five"] },
  { tagalog: "sanga", english: ["branch"] },
  { tagalog: "dila", english: ["tongue"] },
  { tagalog: "bahay", english: ["house", "home"] },
];

export function matchesSearch(query: string, ...fields: string[]): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return fields.some((field) => field.toLowerCase().includes(needle));
}

export function withLessonGlosses(fields: string[]): string[] {
  const haystack = fields.join(" ").toLowerCase();
  const extra: string[] = [];
  for (const entry of LESSON_GLOSSES) {
    const word = new RegExp(`\\b${entry.tagalog}\\b`);
    if (word.test(haystack)) extra.push(...entry.english);
  }
  return extra.length ? [...fields, ...extra] : fields;
}
