/**
 * Interface for section content in terms and privacy policy
 */
interface Section {
  title: string;
  content: string;
}

/**
 * Interface for terms and privacy policy content
 */
interface PolicyContent {
  title: string;
  sections: Section[];
}

/**
 * Terms of Service content
 */
export const termsOfServiceContent: PolicyContent = {
  title: "Terms of Service",
  sections: [
    {
      title: "1. Using BaybayInscribe",
      content:
        "BaybayInscribe teaches Tagalog Baybayin. You can use the lessons, quizzes, transliterator, sketch pad, scanner, chat, and FAQ without an account. By using the app, you agree to these terms. If you do not agree, do not use the app.",
    },
    {
      title: "2. The lessons and tools",
      content:
        "The lessons teach Tagalog Baybayin as an abugida. A consonant character already includes a vowel. A kudlit changes that vowel. Nga is one character. These lessons do not cancel a vowel to spell a final consonant. The scanner and the sketch pad recognize a character on your device, and a reading can be wrong. Check it against the lesson before you rely on it. Chat answers questions about the script, its characters, and how a word is written.",
    },
    {
      title: "3. An existing account",
      content:
        "The public app does not ask you to create an account. If you already have one, you are responsible for the password and for what is done with that account. To delete an existing account, email gilasbaybayinscribe@gmail.com with the subject Delete my Account.",
    },
    {
      title: "4. Limits",
      content:
        "The app is provided as it is. A character reading, a chat answer, or a translation can be incomplete or wrong. BaybayInscribe is not liable for loss that comes from relying on a reading or an answer, or from being unable to use the app.",
    },
    {
      title: "5. Changes",
      content:
        "These terms can change. The date on this page is the date of the current text. Continued use of the app after that date means you accept the current terms.",
    },
  ],
};

/**
 * Privacy Policy content
 */
export const privacyPolicyContent: PolicyContent = {
  title: "Privacy Policy",
  sections: [
    {
      title: "1. No account is required",
      content:
        "The public BaybayInscribe app does not require an account. Lessons, quizzes, the transliterator, the sketch pad, the scanner, chat, and the FAQ can be used without a name, an email address, or a sign-in.",
    },
    {
      title: "2. Chat and translation",
      content:
        "A Baybayin question you send in chat is sent so it can be answered. An English phrase you ask the transliterator to translate is sent so it can be turned into Tagalog before it is written in Baybayin. Filipino transliteration stays in the browser.",
    },
    {
      title: "3. Character recognition",
      content:
        "The scanner and the sketch pad recognize a character on your device. The drawing or photo used for that reading is not uploaded for recognition.",
    },
    {
      title: "4. What the browser stores",
      content:
        "This browser stores the landing language, lesson and quiz progress, and scanner history. Clearing the site data for BaybayInscribe removes them. The app does not keep a server score for a public lesson or quiz.",
    },
    {
      title: "5. Page measurements",
      content:
        "The site measures which pages are opened and how quickly they load. That measurement sees the page and ordinary browser details. It is not used to create an account.",
    },
    {
      title: "6. An existing account",
      content:
        "If you already created an account, the name, email, and other details you gave then remain with that account. To delete it, email gilasbaybayinscribe@gmail.com with the subject Delete my Account.",
    },
    {
      title: "7. Contact",
      content:
        "Questions about this policy can be sent to gilasbaybayinscribe@gmail.com. The date on this page is the date of the current text.",
    },
  ],
};
