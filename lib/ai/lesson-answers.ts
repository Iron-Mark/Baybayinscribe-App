import { baybayinAnswers } from "../baybayin-answers";
import baybayifyWord, {
  baybayinToLatin,
  baybayinUnicodeToEncoded,
  latinToBaybayinUnicode,
} from "../baybayify";
import { localTranslation } from "./lesson-glossary";
import { lessonVowelNote } from "../script-note";

const OPEN_WORDS: Record<string, string> = {
  bata: "child",
  mata: "eye",
  ama: "father",
  ina: "mother",
  bili: "to buy",
  sama: "to accompany",
  aso: "dog",
  gabi: "night",
  wika: "language",
  puso: "heart",
  bunga: "flower",
  daga: "rat",
  sira: "broken",
  lima: "five",
  sanga: "branch",
  dila: "tongue",
  babae: "woman",
  bula: "foam",
};

const FINAL_CONSONANT =
  "These lessons do not cancel the vowel to spell a final consonant. ᜀᜅ is read anga, not ang. The krus-kudlit is a later addition, and these lessons do not use it.";
const NOT_A_LESSON_WORD =
  "That word is not in these lessons. Try a lesson word such as child, flower, or night.";
const KUDLIT_NOTE = "A mark above is read as i or e, and a mark below is read as u or o.";

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();
}

function askedTheSame(left: string, right: string): boolean {
  const strip = (value: string) => value.replace(/\b in baybayin\b/g, "").replace(/\s+/g, " ").trim();
  return strip(left) === strip(right);
}

function openGlyph(word: string): string {
  const encoded = baybayifyWord(word);
  if (!encoded || encoded.includes("+")) return "";
  const glyph = latinToBaybayinUnicode(encoded);
  return glyph.includes("\u1714") ? "" : glyph;
}

function titleCase(word: string): string {
  return word.slice(0, 1).toUpperCase() + word.slice(1);
}

function openSyllableGlyph(word: string): string {
  const glyph = openGlyph(word);
  if (!glyph || glyph.includes("undefined")) return "";
  return glyph;
}

function spelling(word: string): string | null {
  if (word === "ang" || word === "bahay") return FINAL_CONSONANT;
  const glyph = openSyllableGlyph(word);
  if (!glyph) return null;
  const meaning = OPEN_WORDS[word];
  const note = glyph.includes("\u1712") || glyph.includes("\u1713")
    ? KUDLIT_NOTE
    : "A consonant character already includes the vowel a.";
  if (meaning) return `${word}, the word for ${meaning}, is ${glyph}. ${note}`;
  return `${word} is ${glyph}. ${note}`;
}

function lessonSentence(word: string): string | null {
  const faq = baybayinAnswers.find((item) =>
    askedTheSame(normalize(`how do you write ${word}`), normalize(item.question))
  );
  return faq?.answer ?? spelling(word);
}

function answerWord(word: string): string | null {
  const mapped = localTranslation(word, "en-tl");
  const target = mapped && mapped !== word ? mapped : word;
  const lesson = lessonSentence(target);
  if (!lesson) return NOT_A_LESSON_WORD;
  const lessonText = lesson.toLowerCase();
  const bare = word.replace(/^(?:a|an|the)\s+/, "");
  if (
    mapped &&
    mapped !== word &&
    !lessonText.includes(word) &&
    !lessonText.includes(bare)
  ) {
    return `${titleCase(word)} is ${target}. ${lesson}`;
  }
  return lesson;
}

function conceptAnswer(phrase: string): string | null {
  const bare = phrase.replace(/^(?:a|an|the)\s+/, "");
  if (bare === "kudlit") return faqByQuestion("What is a kudlit?");
  if (bare === "nga") return faqByQuestion("How do you write nga in Baybayin?");
  if (bare === "baybayin") return faqByQuestion("What is Baybayin?");
  if (bare === "vowel" || bare === "vowels") return faqByQuestion("What are the Baybayin vowels?");
  if (bare === "consonant" || bare === "consonants") {
    return "A consonant character already includes the vowel a. ᜊ is ba, and bata is ᜊᜆ.";
  }
  return null;
}

function answerMeaning(phrase: string): string {
  const concept = conceptAnswer(phrase);
  if (concept) return concept;
  if (localTranslation(phrase, "en-tl")) return answerWord(phrase) ?? NOT_A_LESSON_WORD;
  const bare = phrase.replace(/^(?:a|an|the)\s+/, "");
  if (bare !== phrase) {
    if (localTranslation(bare, "en-tl")) return answerWord(bare) ?? NOT_A_LESSON_WORD;
    const bareConcept = conceptAnswer(bare);
    if (bareConcept) return bareConcept;
  }
  if (!phrase.includes(" ") && /^[a-z]{1,3}$/.test(phrase)) {
    return sound(phrase) ?? spelling(phrase) ?? NOT_A_LESSON_WORD;
  }
  return NOT_A_LESSON_WORD;
}

function answerPhrase(phrase: string, writing: boolean): string | null {
  const concept = conceptAnswer(phrase);
  if (concept) return concept;
  if (!phrase.includes(" ")) return answerWord(phrase);
  const mapped = localTranslation(phrase, "en-tl");
  if (mapped) return answerWord(phrase);
  const bare = phrase.replace(/^(?:a|an|the)\s+/, "");
  if (bare !== phrase && !bare.includes(" ")) return answerWord(bare);
  if (writing) return NOT_A_LESSON_WORD;
  return null;
}

function faqByQuestion(question: string): string | null {
  return baybayinAnswers.find((item) => item.question === question)?.answer ?? null;
}

function aliasAnswer(text: string): string | null {
  const bare = text.replace(/\b in baybayin\b/g, "").replace(/\s+/g, " ").trim();
  if (
    /^(?:what is|what does|explain) (?:a |the )?kudlit(?: do| mean)?$/.test(bare) ||
    bare === "what does a kudlit do"
  ) {
    return faqByQuestion("What is a kudlit?");
  }
  if (/^(?:what are|list) the (?:baybayin )?vowels$/.test(bare)) {
    return faqByQuestion("What are the Baybayin vowels?");
  }
  if (/^(?:what is|define) baybayin$/.test(bare)) {
    return faqByQuestion("What is Baybayin?");
  }
  if (
    /^(?:what is nga|is nga one character|how is nga written|what does nga look like)$/.test(bare)
  ) {
    return faqByQuestion("How do you write nga in Baybayin?");
  }
  if (
    /^(?:are da and ra the same|is da the same as ra|what is the difference between da and ra|difference between da and ra)$/.test(
      bare
    )
  ) {
    return faqByQuestion("Are da and ra the same character?");
  }
  if (
    /^(?:how does baybayin write a final consonant|how do you write a final consonant|what about a final consonant)$/.test(
      bare
    )
  ) {
    return faqByQuestion("How does Baybayin write a final consonant?");
  }
  return null;
}

function readGlyph(glyph: string): string | null {
  if (!glyph) return null;
  if (glyph.includes("\u1714")) {
    const note = lessonVowelNote(glyph);
    return note
      ? `${glyph} uses the mark that cancels a vowel. ${note}`
      : null;
  }
  if (glyph === "ᜀᜅ") return FINAL_CONSONANT;
  if (glyph === "ᜅ") return "Nga is one character, ᜅ. It is not na followed by ga.";
  if (glyph === "ᜇ") return "ᜇ is da. The later ra is ᜍ.";
  if (glyph === "ᜍ") return "ᜍ is the later ra, not another way to write da.";
  if (glyph === "ᜀ") return "ᜀ is a.";
  if (glyph === "ᜁ") return "ᜁ is i. e uses this same character.";
  if (glyph === "ᜂ") return "ᜂ is u. o uses this same character.";
  if (glyph === "ᜊ") return "ᜊ is ba. With no kudlit, the vowel stays a.";
  if (glyph === "ᜊᜒ") return "ᜊᜒ is be or bi. The mark above is the i or e sign.";
  if (glyph === "ᜊᜓ") return "ᜊᜓ is bo or bu. The mark below is the u or o sign.";
  const latin = baybayinToLatin(baybayinUnicodeToEncoded(glyph)).trim();
  if (!latin) return null;
  const note =
    glyph.includes("\u1712") || glyph.includes("\u1713")
      ? KUDLIT_NOTE
      : "A consonant character already includes the vowel a.";
  const vowelKey = (word: string) => word.replace(/e/g, "i").replace(/o/g, "u");
  const word =
    OPEN_WORDS[latin]
      ? latin
      : Object.keys(OPEN_WORDS).find((item) => vowelKey(item) === vowelKey(latin));
  if (word) {
    const extra = word === "bula" ? " The same characters are also read bola." : "";
    return `${glyph} is ${word}, the word for ${OPEN_WORDS[word]}.${extra} ${note}`;
  }
  if (glyph.includes("\u1712") || glyph.includes("\u1713")) {
    return `${glyph} uses a kudlit. ${note}`;
  }
  return `${glyph} is ${latin}. ${note}`;
}

function glyphAnswer(question: string): string | null {
  if (!/[\u1700-\u171F]/.test(question)) return null;
  if (!/\b(read|sound|what|how|mean|write|spell|this)\b/i.test(question)) return null;
  const run = question.match(/[\u1700-\u171F]+/)?.[0] ?? "";
  return readGlyph(run);
}

function sound(syllable: string): string | null {
  if (syllable === "be" || syllable === "bi") {
    return "ᜊᜒ is be or bi. The mark above is the i or e sign.";
  }
  if (syllable === "bo" || syllable === "bu") {
    return "ᜊᜓ is bo or bu. The mark below is the u or o sign.";
  }
  if (syllable === "nga") return "Nga is one character, ᜅ. It is not na followed by ga.";
  const glyph = openGlyph(syllable);
  if (!glyph) return null;
  if (syllable === "ba") return "ᜊ is ba. With no kudlit, the vowel stays a.";
  return `${glyph} is ${syllable}. A consonant character already includes a vowel.`;
}

export function answerFromLessons(question: string): string | null {
  const text = normalize(question);
  if (!text.includes(" ")) return null;

  const faq = baybayinAnswers.find((item) => askedTheSame(normalize(item.question), text));
  if (faq) return faq.answer;

  const alias = aliasAnswer(text);
  if (alias) return alias;

  const glyph = glyphAnswer(question);
  if (glyph) return glyph;

  const heard = text.match(/^what sound does ([a-z]+) make$/);
  if (heard) return sound(heard[1]);

  const meaning = text.match(/^what does (.+) mean$/);
  if (meaning) return answerMeaning(meaning[1]);
  const defined = text.match(/^(?:what is the meaning of|meaning of) (.+)$/);
  if (defined) return answerMeaning(defined[1]);

  const written = text.match(
    /^(how do you write|how to write|how do you spell|how is|write|spell|what is) ([a-z]+(?: [a-z]+){0,3})(?: written| spelled| in baybayin)?$/
  );
  if (written) {
    const writing = written[1] !== "what is" && written[1] !== "how is";
    return answerPhrase(written[2], writing);
  }

  const named = text.match(/^([a-z]+(?: [a-z]+){0,3}) in baybayin$/);
  if (named) return answerPhrase(named[1], true);
  return null;
}
