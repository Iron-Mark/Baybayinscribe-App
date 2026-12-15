import { mockLessons } from '@/constants/mock/mockLessons';
import { mockQuizzes } from '@/constants/mock/mockQuizzes';
import { QuizDifficulty } from '@/types/type.quiz';

/** Deliberately separate IDs: these are public bundled examples, never DB rows. */
export const SAMPLE_LESSON_ID = 'sample-baybayin-introduction';
export const SAMPLE_LESSON_KUDLIT_ID = 'sample-baybayin-kudlit';
export const SAMPLE_LESSON_CONSONANTS_ID = 'sample-baybayin-consonants';
export const SAMPLE_QUIZ_ID = 'sample-baybayin-basics';
export const SAMPLE_QUIZ_KUDLIT_ID = 'sample-quiz-kudlit';
export const SAMPLE_QUIZ_SYLLABLES_ID = 'sample-quiz-syllables';

export const isSampleContent = (id?: string) => id?.startsWith('sample-') === true;

export const SAMPLE_PREVIEW_INTRODUCTION = '/showcase/previews/introduction.svg';
export const SAMPLE_PREVIEW_KUDLIT = '/showcase/previews/kudlit.svg';
export const SAMPLE_PREVIEW_CONSONANTS = '/showcase/previews/consonants.svg';
export const SAMPLE_PREVIEW_BASICS = '/showcase/previews/basics.svg';
export const SAMPLE_PREVIEW_KUDLIT_QUIZ = '/showcase/previews/kudlit-quiz.svg';
export const SAMPLE_PREVIEW_SYLLABLES = '/showcase/previews/syllables.svg';

const date = new Date('2024-01-01T00:00:00.000Z');

export const sampleLesson = {
  ...mockLessons[0],
  id: SAMPLE_LESSON_ID,
  title: 'Introduction to Baybayin',
  description:
    'Baybayin writes each syllable as one character. A consonant already includes a vowel, so ba is one character and bata is two. E is read on the same character as i, and o is read on the same character as u.',
  preview: SAMPLE_PREVIEW_INTRODUCTION,
};

export const sampleFile = {
  id: 'sample-file-basics',
  name: 'baybayin-basics.md',
  url: '/showcase/baybayin-basics.md',
  uploaded_by: null,
  learning_resource_id: SAMPLE_LESSON_ID,
  createdAt: date,
  updatedAt: date,
};

export const sampleModule = {
  id: 'sample-module-basics',
  module_id: sampleFile.id,
  module_name: 'Syllables and vowels',
  module_description:
    'Read the vowels that stand alone, then a consonant that already includes its vowel. Bata, the word for child, is written ᜊᜆ.',
  learning_resource_id: SAMPLE_LESSON_ID,
  createdAt: date,
  updatedAt: date,
};

export const sampleFileWords = {
  id: 'sample-file-words',
  name: 'baybayin-words.md',
  url: '/showcase/baybayin-words.md',
  uploaded_by: null,
  learning_resource_id: SAMPLE_LESSON_ID,
  createdAt: date,
  updatedAt: date,
};

export const sampleModuleWords = {
  id: 'sample-module-words',
  module_id: sampleFileWords.id,
  module_name: 'Words you can write',
  module_description:
    'Read short words whose syllables already include a vowel. Bata, mata, and sama do not insert ᜀ inside a syllable.',
  learning_resource_id: SAMPLE_LESSON_ID,
  createdAt: date,
  updatedAt: date,
};

export const sampleLessonDetail = {
  learning_resource: sampleLesson,
  learning_resource_module: [
    { ...sampleModule, file: sampleFile, is_finished: false },
    { ...sampleModuleWords, file: sampleFileWords, is_finished: false },
  ],
};

export const sampleLessonKudlit = {
  ...mockLessons[0],
  id: SAMPLE_LESSON_KUDLIT_ID,
  title: 'Kudlit vowel marks',
  description:
    'A kudlit changes the vowel already inside a consonant. A mark above is read as i or e, and a mark below is read as u or o. The word chooses which reading of the pair to use.',
  createdAt: date,
  updatedAt: date,
  preview: SAMPLE_PREVIEW_KUDLIT,
};

export const sampleFileKudlit = {
  id: 'sample-file-kudlit',
  name: 'baybayin-kudlit.md',
  url: '/showcase/baybayin-kudlit.md',
  uploaded_by: null,
  learning_resource_id: SAMPLE_LESSON_KUDLIT_ID,
  createdAt: date,
  updatedAt: date,
};

export const sampleModuleKudlit = {
  id: 'sample-module-kudlit',
  module_id: sampleFileKudlit.id,
  module_name: 'Kudlit vowel marks',
  module_description:
    'One consonant takes three readings. With no mark the vowel stays a. A mark above is i or e, and a mark below is u or o.',
  learning_resource_id: SAMPLE_LESSON_KUDLIT_ID,
  createdAt: date,
  updatedAt: date,
};

export const sampleFileKudlitWords = {
  id: 'sample-file-kudlit-words',
  name: 'baybayin-kudlit-words.md',
  url: '/showcase/baybayin-kudlit-words.md',
  uploaded_by: null,
  learning_resource_id: SAMPLE_LESSON_KUDLIT_ID,
  createdAt: date,
  updatedAt: date,
};

export const sampleModuleKudlitWords = {
  id: 'sample-module-kudlit-words',
  module_id: sampleFileKudlitWords.id,
  module_name: 'Words with a kudlit',
  module_description:
    'Read words that use the mark above or the mark below. Gabi keeps the mark above on bi, and bula keeps the mark below on bu.',
  learning_resource_id: SAMPLE_LESSON_KUDLIT_ID,
  createdAt: date,
  updatedAt: date,
};

export const sampleLessonKudlitDetail = {
  learning_resource: sampleLessonKudlit,
  learning_resource_module: [
    { ...sampleModuleKudlit, file: sampleFileKudlit, is_finished: false },
    { ...sampleModuleKudlitWords, file: sampleFileKudlitWords, is_finished: false },
  ],
};

export const sampleLessonConsonants = {
  ...mockLessons[0],
  id: SAMPLE_LESSON_CONSONANTS_ID,
  title: 'Consonant characters',
  description:
    'Each of these characters already includes the vowel a. Nga is one character, not na followed by ga. Da is ᜇ, and the later ra is ᜍ.',
  createdAt: date,
  updatedAt: date,
  preview: SAMPLE_PREVIEW_CONSONANTS,
};

export const sampleFileConsonants = {
  id: 'sample-file-consonants',
  name: 'baybayin-consonants.md',
  url: '/showcase/baybayin-consonants.md',
  uploaded_by: null,
  learning_resource_id: SAMPLE_LESSON_CONSONANTS_ID,
  createdAt: date,
  updatedAt: date,
};

export const sampleModuleConsonants = {
  id: 'sample-module-consonants',
  module_id: sampleFileConsonants.id,
  module_name: 'Consonant characters',
  module_description:
    'Read the consonant characters from ka through sa, with nga as a single character. Da and the later ra are not the same character.',
  learning_resource_id: SAMPLE_LESSON_CONSONANTS_ID,
  createdAt: date,
  updatedAt: date,
};

export const sampleFileConsonantWords = {
  id: 'sample-file-consonant-words',
  name: 'baybayin-consonant-words.md',
  url: '/showcase/baybayin-consonant-words.md',
  uploaded_by: null,
  learning_resource_id: SAMPLE_LESSON_CONSONANTS_ID,
  createdAt: date,
  updatedAt: date,
};

export const sampleModuleConsonantWords = {
  id: 'sample-module-consonant-words',
  module_id: sampleFileConsonantWords.id,
  module_name: 'Nga, da, and ra in words',
  module_description:
    'Read bunga with nga as one character, daga with ᜇ, and sira with the later ra ᜍ.',
  learning_resource_id: SAMPLE_LESSON_CONSONANTS_ID,
  createdAt: date,
  updatedAt: date,
};

export const sampleLessonConsonantsDetail = {
  learning_resource: sampleLessonConsonants,
  learning_resource_module: [
    { ...sampleModuleConsonants, file: sampleFileConsonants, is_finished: false },
    { ...sampleModuleConsonantWords, file: sampleFileConsonantWords, is_finished: false },
  ],
};

const sampleLessonDetailsById: Record<string, typeof sampleLessonDetail> = {
  [SAMPLE_LESSON_ID]: sampleLessonDetail,
  [SAMPLE_LESSON_KUDLIT_ID]: sampleLessonKudlitDetail,
  [SAMPLE_LESSON_CONSONANTS_ID]: sampleLessonConsonantsDetail,
};

type SampleModuleLookup = {
  module: typeof sampleModule;
  file: typeof sampleFile;
};

const sampleModulesByLessonAndFileId: Record<string, SampleModuleLookup> = {
  [`${SAMPLE_LESSON_ID}:${sampleFile.id}`]: { module: sampleModule, file: sampleFile },
  [`${SAMPLE_LESSON_ID}:${sampleFileWords.id}`]: { module: sampleModuleWords, file: sampleFileWords },
  [`${SAMPLE_LESSON_KUDLIT_ID}:${sampleFileKudlit.id}`]: {
    module: sampleModuleKudlit,
    file: sampleFileKudlit,
  },
  [`${SAMPLE_LESSON_KUDLIT_ID}:${sampleFileKudlitWords.id}`]: {
    module: sampleModuleKudlitWords,
    file: sampleFileKudlitWords,
  },
  [`${SAMPLE_LESSON_CONSONANTS_ID}:${sampleFileConsonants.id}`]: {
    module: sampleModuleConsonants,
    file: sampleFileConsonants,
  },
  [`${SAMPLE_LESSON_CONSONANTS_ID}:${sampleFileConsonantWords.id}`]: {
    module: sampleModuleConsonantWords,
    file: sampleFileConsonantWords,
  },
};

export const allSampleLessons = [
  sampleLesson,
  sampleLessonKudlit,
  sampleLessonConsonants,
];

export function getSampleLessonDetail(lessonId: string) {
  return sampleLessonDetailsById[lessonId];
}

export function getSampleModule(resourceId: string, moduleId: string) {
  const entry = sampleModulesByLessonAndFileId[`${resourceId}:${moduleId}`];
  if (!entry) return null;
  return { ...entry.module, file: [entry.file] };
}

// Reuse only the first existing public example. Normalize the old fixture's
// answer text to the index expected by the existing MCQ player.
const originalQuiz = mockQuizzes.find((quiz) => quiz.metadata.is_public)!;

function makeMcqQuestion(
  quizId: string,
  questionNumber: number,
  questionId: string,
  question: string,
  options: string[],
  correctIndex: number,
  flags: {
    is_options_baybayin?: boolean;
    is_question_baybayin?: boolean;
  }
) {
  return {
    id: questionId,
    quiz_id: quizId,
    question_number: questionNumber,
    type: 'MCQ' as const,
    language: 'en',
    question,
    options,
    is_options_baybayin: flags.is_options_baybayin ?? false,
    is_question_baybayin: flags.is_question_baybayin ?? false,
    is_input_baybayin: false,
    display_text: null,
    correct_answer: String(correctIndex),
    character: null,
    description: '',
    pairs: null,
    created_at: date,
    updated_at: date,
  };
}

export const sampleQuiz = {
  ...originalQuiz,
  id: SAMPLE_QUIZ_ID,
  created_by: 'bundled-showcase',
  preview: SAMPLE_PREVIEW_BASICS,
  metadata: {
    ...originalQuiz.metadata,
    quiz_id: SAMPLE_QUIZ_ID,
    quiz_name: 'Baybayin Basics',
    description:
      'Check the vowels, a consonant with no kudlit, and the spellings of bata, mata, and ama. A consonant already includes a, so those words do not insert ᜀ inside a syllable.',
  },
  questions: [
    makeMcqQuestion(
      SAMPLE_QUIZ_ID,
      1,
      'sample-question-1',
      'Which character is the vowel a?',
      ['ᜀ', 'ᜁ', 'ᜂ', 'ᜃ'],
      0,
      { is_options_baybayin: true }
    ),
    makeMcqQuestion(
      SAMPLE_QUIZ_ID,
      2,
      'sample-question-2',
      'ᜊ with no kudlit is read as',
      ['ba', 'be or bi', 'bo or bu', 'b'],
      0,
      { is_question_baybayin: true }
    ),
    makeMcqQuestion(
      SAMPLE_QUIZ_ID,
      3,
      'sample-question-3',
      'bata (child) is written',
      ['ᜊᜆ', 'ᜊᜀᜆᜀ', 'ᜊᜒᜆ', 'ᜆᜊ'],
      0,
      { is_options_baybayin: true }
    ),
    makeMcqQuestion(
      SAMPLE_QUIZ_ID,
      4,
      'sample-question-4',
      'Which character is the vowel i?',
      ['ᜀ', 'ᜁ', 'ᜂ', 'ᜊ'],
      1,
      { is_options_baybayin: true }
    ),
    makeMcqQuestion(
      SAMPLE_QUIZ_ID,
      5,
      'sample-question-5',
      'mata (eye) is written',
      ['ᜋᜆ', 'ᜋᜀᜆ', 'ᜆᜋ', 'ᜋᜒᜆ'],
      0,
      { is_options_baybayin: true }
    ),
    makeMcqQuestion(
      SAMPLE_QUIZ_ID,
      6,
      'sample-question-6',
      'ama (father) is written',
      ['ᜀᜋ', 'ᜀᜀᜋ', 'ᜋᜀ', 'ᜁᜈ'],
      0,
      { is_options_baybayin: true }
    ),
  ],
};

export const sampleQuizKudlit = {
  id: SAMPLE_QUIZ_KUDLIT_ID,
  created_by: 'bundled-showcase',
  preview: SAMPLE_PREVIEW_KUDLIT_QUIZ,
  metadata: {
    quiz_id: SAMPLE_QUIZ_KUDLIT_ID,
    quiz_name: 'Kudlit marks',
    description:
      'Read a consonant with the mark above, a consonant with the mark below, the shared writing of e and i, and a final e that uses the vowel character ᜁ.',
    is_public: true,
    difficulty: QuizDifficulty.Easy,
    category: 'Baybayin',
    time_limit: 60,
    created_at: date,
    updated_at: date,
  },
  questions: [
    makeMcqQuestion(
      SAMPLE_QUIZ_KUDLIT_ID,
      1,
      'sample-question-kudlit-1',
      'Which form is be or bi?',
      ['ᜊ', 'ᜊᜒ', 'ᜊᜓ', 'ᜀ'],
      1,
      { is_options_baybayin: true }
    ),
    makeMcqQuestion(
      SAMPLE_QUIZ_KUDLIT_ID,
      2,
      'sample-question-kudlit-2',
      'A kudlit below ᜃ makes which reading?',
      ['ka', 'ke or ki', 'ko or ku', 'k'],
      2,
      {}
    ),
    makeMcqQuestion(
      SAMPLE_QUIZ_KUDLIT_ID,
      3,
      'sample-question-kudlit-3',
      'In classical Baybayin, e and i are written',
      [      'with two different marks', 'with the same kudlit', 'by cancelling the vowel', 'as the separate character ᜀ'],
      1,
      {}
    ),
    makeMcqQuestion(
      SAMPLE_QUIZ_KUDLIT_ID,
      4,
      'sample-question-kudlit-4',
      'The marked character in ᜄᜊᜒ is read',
      ['ga', 'ge or gi', 'go or gu', 'g'],
      1,
      { is_question_baybayin: true }
    ),
    makeMcqQuestion(
      SAMPLE_QUIZ_KUDLIT_ID,
      5,
      'sample-question-kudlit-5',
      'gabi (night) is written',
      ['ᜄᜊᜒ', 'ᜄᜀᜊᜒ', 'ᜄᜊ', 'ᜊᜄ'],
      0,
      { is_options_baybayin: true }
    ),
    makeMcqQuestion(
      SAMPLE_QUIZ_KUDLIT_ID,
      6,
      'sample-question-kudlit-6',
      'A kudlit above a consonant is the',
      ['a sign', 'i sign', 'u sign', 'cancelled vowel'],
      1,
      {}
    ),
    makeMcqQuestion(
      SAMPLE_QUIZ_KUDLIT_ID,
      7,
      'sample-question-kudlit-7',
      'babae (woman) is written',
      ['ᜊᜊᜁ', 'ᜊᜊᜒ', 'ᜊᜊᜀ', 'ᜊᜁ'],
      0,
      { is_options_baybayin: true }
    ),
  ],
};

export const sampleQuizSyllables = {
  id: SAMPLE_QUIZ_SYLLABLES_ID,
  created_by: 'bundled-showcase',
  preview: SAMPLE_PREVIEW_SYLLABLES,
  metadata: {
    quiz_id: SAMPLE_QUIZ_SYLLABLES_ID,
    quiz_name: 'Read a syllable',
    description:
      'Read a character on its own, a character with a kudlit, nga as one character, anga rather than ang, and ra as distinct from da.',
    is_public: true,
    difficulty: QuizDifficulty.Easy,
    category: 'Baybayin',
    time_limit: 60,
    created_at: date,
    updated_at: date,
  },
  questions: [
    makeMcqQuestion(
      SAMPLE_QUIZ_SYLLABLES_ID,
      1,
      'sample-question-syllables-1',
      'ᜊ alone is read',
      ['ba', 'b', 'bi', 'bu'],
      0,
      { is_question_baybayin: true }
    ),
    makeMcqQuestion(
      SAMPLE_QUIZ_SYLLABLES_ID,
      2,
      'sample-question-syllables-2',
      'ᜋᜓ is read',
      ['ma', 'me or mi', 'mo or mu', 'm'],
      2,
      { is_question_baybayin: true }
    ),
    makeMcqQuestion(
      SAMPLE_QUIZ_SYLLABLES_ID,
      3,
      'sample-question-syllables-3',
      'Which character is nga?',
      ['ᜅ', 'ᜈ', 'ᜋ', 'ᜐ'],
      0,
      { is_options_baybayin: true }
    ),
    makeMcqQuestion(
      SAMPLE_QUIZ_SYLLABLES_ID,
      4,
      'sample-question-syllables-4',
      'Which character is ra, as distinct from da?',
      ['ᜍ', 'ᜇ', 'ᜈ', 'ᜎ'],
      0,
      { is_options_baybayin: true }
    ),
    makeMcqQuestion(
      SAMPLE_QUIZ_SYLLABLES_ID,
      5,
      'sample-question-syllables-5',
      'ᜀᜅ is read',
      ['anga', 'ang', 'a ng', 'na'],
      0,
      { is_question_baybayin: true }
    ),
    makeMcqQuestion(
      SAMPLE_QUIZ_SYLLABLES_ID,
      6,
      'sample-question-syllables-6',
      'bunga (flower) is written, with nga as one character',
      ['ᜊᜓᜅ', 'ᜊᜓᜈᜄ', 'ᜊᜅ', 'ᜅᜊ'],
      0,
      { is_options_baybayin: true }
    ),
    makeMcqQuestion(
      SAMPLE_QUIZ_SYLLABLES_ID,
      7,
      'sample-question-syllables-7',
      'sira uses the later ra. It is written',
      ['ᜐᜒᜍ', 'ᜐᜒᜇ', 'ᜍᜐ', 'ᜐᜍ'],
      0,
      { is_options_baybayin: true }
    ),
  ],
};

const sampleQuizzesById: Record<string, typeof sampleQuiz> = {
  [SAMPLE_QUIZ_ID]: sampleQuiz,
  [SAMPLE_QUIZ_KUDLIT_ID]: sampleQuizKudlit,
  [SAMPLE_QUIZ_SYLLABLES_ID]: sampleQuizSyllables,
};

export const allSampleQuizzes = [sampleQuiz, sampleQuizKudlit, sampleQuizSyllables];

export function getSampleQuiz(quizId: string) {
  return sampleQuizzesById[quizId];
}

const relatedQuizByLessonId: Record<string, { id: string; name: string }> = {
  [SAMPLE_LESSON_ID]: { id: SAMPLE_QUIZ_ID, name: sampleQuiz.metadata.quiz_name },
  [SAMPLE_LESSON_KUDLIT_ID]: { id: SAMPLE_QUIZ_KUDLIT_ID, name: sampleQuizKudlit.metadata.quiz_name },
  [SAMPLE_LESSON_CONSONANTS_ID]: {
    id: SAMPLE_QUIZ_SYLLABLES_ID,
    name: sampleQuizSyllables.metadata.quiz_name,
  },
};

export function relatedSampleQuiz(lessonId: string) {
  return relatedQuizByLessonId[lessonId] ?? null;
}

const relatedLessonByQuizId: Record<string, { id: string; name: string }> = {
  [SAMPLE_QUIZ_ID]: { id: SAMPLE_LESSON_ID, name: sampleLesson.title },
  [SAMPLE_QUIZ_KUDLIT_ID]: { id: SAMPLE_LESSON_KUDLIT_ID, name: sampleLessonKudlit.title },
  [SAMPLE_QUIZ_SYLLABLES_ID]: {
    id: SAMPLE_LESSON_CONSONANTS_ID,
    name: sampleLessonConsonants.title,
  },
};

export function relatedSampleLesson(quizId: string) {
  return relatedLessonByQuizId[quizId] ?? null;
}