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
const bundledLessonDescriptionPrefix =
  'Bundled showcase example, not recovered original course content.';
const bundledQuizDescription =
  'Bundled practice example. Scores stay in this visit and are never saved to an account.';
const bundledModuleDescription =
  'A small bundled demonstration. Completion is not saved to an account.';

export const sampleLesson = {
  ...mockLessons[0],
  id: SAMPLE_LESSON_ID,
  title: 'Sample: Introduction to Baybayin',
  description:
    bundledLessonDescriptionPrefix +
    ' Baybayin writes syllables. ᜀ is a, and ᜊ is ba, not the letter b.',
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
  module_name: 'Sample: syllables and vowels',
  module_description: bundledModuleDescription,
  learning_resource_id: SAMPLE_LESSON_ID,
  createdAt: date,
  updatedAt: date,
};

export const sampleLessonDetail = {
  learning_resource: sampleLesson,
  learning_resource_module: [
    { ...sampleModule, file: sampleFile, is_finished: false },
  ],
};

export const sampleLessonKudlit = {
  ...mockLessons[0],
  id: SAMPLE_LESSON_KUDLIT_ID,
  title: 'Sample: Kudlit vowel marks',
  description:
    bundledLessonDescriptionPrefix +
    ' A kudlit above makes e or i. A kudlit below makes o or u. The word chooses which.',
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
  module_name: 'Sample: Kudlit vowel marks',
  module_description: bundledModuleDescription,
  learning_resource_id: SAMPLE_LESSON_KUDLIT_ID,
  createdAt: date,
  updatedAt: date,
};

export const sampleLessonKudlitDetail = {
  learning_resource: sampleLessonKudlit,
  learning_resource_module: [
    { ...sampleModuleKudlit, file: sampleFileKudlit, is_finished: false },
  ],
};

export const sampleLessonConsonants = {
  ...mockLessons[0],
  id: SAMPLE_LESSON_CONSONANTS_ID,
  title: 'Sample: Consonant characters',
  description:
    bundledLessonDescriptionPrefix +
    ' Fourteen consonants with an inherent a. ᜅ is nga. ᜇ is da, and ᜍ is ra.',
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
  module_name: 'Sample: Consonant characters',
  module_description: bundledModuleDescription,
  learning_resource_id: SAMPLE_LESSON_CONSONANTS_ID,
  createdAt: date,
  updatedAt: date,
};

export const sampleLessonConsonantsDetail = {
  learning_resource: sampleLessonConsonants,
  learning_resource_module: [
    { ...sampleModuleConsonants, file: sampleFileConsonants, is_finished: false },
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
  [`${SAMPLE_LESSON_KUDLIT_ID}:${sampleFileKudlit.id}`]: {
    module: sampleModuleKudlit,
    file: sampleFileKudlit,
  },
  [`${SAMPLE_LESSON_CONSONANTS_ID}:${sampleFileConsonants.id}`]: {
    module: sampleModuleConsonants,
    file: sampleFileConsonants,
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
    quiz_name: 'Sample: Baybayin Basics',
    description: bundledQuizDescription,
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
  ],
};

export const sampleQuizKudlit = {
  id: SAMPLE_QUIZ_KUDLIT_ID,
  created_by: 'bundled-showcase',
  preview: SAMPLE_PREVIEW_KUDLIT_QUIZ,
  metadata: {
    quiz_id: SAMPLE_QUIZ_KUDLIT_ID,
    quiz_name: 'Sample: Kudlit marks',
    description: bundledQuizDescription,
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
      ['with two different marks', 'with the same kudlit', 'by cancelling the vowel', 'as the separate character ᜀ'],
      1,
      {}
    ),
  ],
};

export const sampleQuizSyllables = {
  id: SAMPLE_QUIZ_SYLLABLES_ID,
  created_by: 'bundled-showcase',
  preview: SAMPLE_PREVIEW_SYLLABLES,
  metadata: {
    quiz_id: SAMPLE_QUIZ_SYLLABLES_ID,
    quiz_name: 'Sample: Read a syllable',
    description: bundledQuizDescription,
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