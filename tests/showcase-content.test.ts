import assert from 'node:assert/strict';
import test from 'node:test';
import axios from '../lib/axios';
import { useLearningResourceStore } from '../app/store/store.lr';
import { useModuleStore } from '../app/store/store.modules';
import useQuizStore from '../app/store/store.quiz';
import {
  sampleLesson,
  sampleModule,
  sampleFile,
  sampleQuiz,
  SAMPLE_LESSON_ID,
  SAMPLE_QUIZ_ID,
  SAMPLE_LESSON_KUDLIT_ID,
  SAMPLE_LESSON_CONSONANTS_ID,
  SAMPLE_QUIZ_KUDLIT_ID,
  SAMPLE_QUIZ_SYLLABLES_ID,
  sampleLessonKudlit,
  sampleQuizKudlit,
  sampleFileKudlit,
  sampleModuleKudlit,
  allSampleLessons,
  allSampleQuizzes,
  getSampleLessonDetail,
  relatedSampleQuiz,
  relatedSampleLesson,
} from '../lib/showcase-content';

test('bundled lessons and quizzes keep separate IDs and valid MCQ indexes', () => {
  assert.equal(sampleLesson.is_visible, true);
  assert.equal(sampleQuiz.metadata.is_public, true);
  assert.equal(sampleLesson.title, 'Introduction to Baybayin');
  assert.equal(sampleQuiz.metadata.quiz_name, 'Baybayin Basics');
  for (const question of sampleQuiz.questions) {
    assert.equal(question.quiz_id, SAMPLE_QUIZ_ID);
    assert.equal(question.type, 'MCQ');
    assert.ok(Number(question.correct_answer) >= 0);
    assert.ok(Number(question.correct_answer) < question.options.length);
  }
  assert.equal(allSampleLessons.length, 3);
  assert.equal(allSampleQuizzes.length, 3);
  assert.ok(sampleQuiz.questions.length >= 6);
  assert.ok(sampleQuizKudlit.questions.length >= 6);
  assert.ok(allSampleQuizzes[2].questions.length >= 6);
  for (const lesson of allSampleLessons) {
    assert.equal(getSampleLessonDetail(lesson.id)?.learning_resource_module.length, 2);
  }
  assert.equal(allSampleLessons[0].id, SAMPLE_LESSON_ID);
  assert.equal(allSampleLessons[1].id, SAMPLE_LESSON_KUDLIT_ID);
  assert.equal(allSampleLessons[2].id, SAMPLE_LESSON_CONSONANTS_ID);
  assert.equal(allSampleQuizzes[0].id, SAMPLE_QUIZ_ID);
  assert.equal(allSampleQuizzes[1].id, SAMPLE_QUIZ_KUDLIT_ID);
  assert.equal(allSampleQuizzes[2].id, SAMPLE_QUIZ_SYLLABLES_ID);
  assert.equal(sampleLessonKudlit.title, 'Kudlit vowel marks');
  assert.equal(
    sampleLessonKudlit.description,
    'A kudlit changes the vowel already inside a consonant. A mark above is read as i or e, and a mark below is read as u or o. The word chooses which reading of the pair to use.',
  );
  assert.equal(sampleQuizKudlit.metadata.quiz_name, 'Kudlit marks');
  assert.deepEqual(relatedSampleQuiz(SAMPLE_LESSON_ID), {
    id: SAMPLE_QUIZ_ID,
    name: 'Baybayin Basics',
  });
  assert.deepEqual(relatedSampleQuiz(SAMPLE_LESSON_KUDLIT_ID), {
    id: SAMPLE_QUIZ_KUDLIT_ID,
    name: 'Kudlit marks',
  });
  assert.deepEqual(relatedSampleQuiz(SAMPLE_LESSON_CONSONANTS_ID), {
    id: SAMPLE_QUIZ_SYLLABLES_ID,
    name: 'Read a syllable',
  });
  assert.equal(relatedSampleQuiz('missing-lesson'), null);
  assert.deepEqual(relatedSampleLesson(SAMPLE_QUIZ_ID), {
    id: SAMPLE_LESSON_ID,
    name: 'Introduction to Baybayin',
  });
  assert.deepEqual(relatedSampleLesson(SAMPLE_QUIZ_KUDLIT_ID), {
    id: SAMPLE_LESSON_KUDLIT_ID,
    name: 'Kudlit vowel marks',
  });
  assert.deepEqual(relatedSampleLesson(SAMPLE_QUIZ_SYLLABLES_ID), {
    id: SAMPLE_LESSON_CONSONANTS_ID,
    name: 'Consonant characters',
  });
  assert.equal(relatedSampleLesson('missing-quiz'), null);
  assert.match(allSampleQuizzes[2].metadata.description ?? '', /anga rather than ang/);
  for (const quiz of allSampleQuizzes) {
    for (const question of quiz.questions) {
      assert.equal(question.type, 'MCQ');
      const index = Number(question.correct_answer);
      assert.ok(index >= 0 && index < question.options.length);
    }
  }
  for (const lesson of allSampleLessons) {
    const preview = (lesson as { preview?: string }).preview;
    assert.match(preview ?? '', /^\/showcase\/previews\//);
  }
  for (const quiz of allSampleQuizzes) {
    const preview = (quiz as typeof sampleQuiz & { preview?: string }).preview;
    assert.match(preview ?? '', /^\/showcase\/previews\//);
  }
});

test('unavailable content gets labelled samples, which load and practice without API writes', async () => {
  const original = axios.defaults.adapter;
  let calls = 0;
  axios.defaults.adapter = async () => { calls++; throw new Error('Synthetic unavailable backend'); };
  try {
    await useLearningResourceStore.getState().getAllLessons();
    const lessons = useLearningResourceStore.getState().lessons;
    assert.equal(lessons?.length, 3);
    assert.equal(lessons?.[0].id, SAMPLE_LESSON_ID);
    assert.equal(lessons?.[1].id, SAMPLE_LESSON_KUDLIT_ID);
    assert.equal(lessons?.[2].id, SAMPLE_LESSON_CONSONANTS_ID);
    assert.equal(useLearningResourceStore.getState().error, undefined);
    await useQuizStore.getState().loadAllQuiz();
    const quizzes = useQuizStore.getState().quizzes;
    assert.equal(quizzes?.length, 3);
    assert.equal(quizzes?.[0].metadata.quiz_id, SAMPLE_QUIZ_ID);
    assert.equal(quizzes?.[1].metadata.quiz_id, SAMPLE_QUIZ_KUDLIT_ID);
    assert.equal(quizzes?.[2].metadata.quiz_id, SAMPLE_QUIZ_SYLLABLES_ID);
    const before = calls;
    await useLearningResourceStore.getState().getLesson(SAMPLE_LESSON_ID, 'signed-in-actor');
    await useModuleStore.getState().getModule(SAMPLE_LESSON_ID, sampleFile.id);
    assert.equal(useModuleStore.getState().module?.id, sampleModule.id);
    await useQuizStore.getState().loadQuiz(SAMPLE_QUIZ_ID);
    await useQuizStore.getState().loadQuizDetails(SAMPLE_QUIZ_ID);
    await useQuizStore.getState().loadQuizAnswerHistory(SAMPLE_QUIZ_ID, 'signed-in-actor');
    await useQuizStore.getState().submitQuizAnswers(SAMPLE_QUIZ_ID, []);
    await useLearningResourceStore.getState().getLesson(SAMPLE_LESSON_KUDLIT_ID, 'signed-in-actor');
    assert.ok(useLearningResourceStore.getState().lesson?.learning_resource.id === SAMPLE_LESSON_KUDLIT_ID);
    await useModuleStore.getState().getModule(SAMPLE_LESSON_KUDLIT_ID, sampleFileKudlit.id);
    assert.equal(useModuleStore.getState().module?.id, sampleModuleKudlit.id);
    await useQuizStore.getState().loadQuiz(SAMPLE_QUIZ_KUDLIT_ID);
    await useQuizStore.getState().loadQuizDetails(SAMPLE_QUIZ_KUDLIT_ID);
    await useQuizStore.getState().loadQuizAnswerHistory(SAMPLE_QUIZ_KUDLIT_ID, 'signed-in-actor');
    await useQuizStore.getState().submitQuizAnswers(SAMPLE_QUIZ_KUDLIT_ID, []);
    assert.equal(calls, before, 'sample reads/history/results must not access the backend');
    await useLearningResourceStore.getState().getLesson('sample-missing');
    assert.equal(useLearningResourceStore.getState().lesson, undefined);
    await useModuleStore.getState().getModule(SAMPLE_LESSON_ID, 'sample-missing');
    assert.equal(useModuleStore.getState().module, null);
    assert.equal(calls, before);
    useQuizStore.setState({ error: "Quiz is unavailable or not public.", status: "Error" });
    await useQuizStore.getState().loadAllQuiz();
    assert.equal(useQuizStore.getState().error, undefined);
    assert.equal(useQuizStore.getState().quizzes?.length, 3);
  } finally { axios.defaults.adapter = original; }
});

test('a loaded quiz catalog clears an earlier quiz error', async () => {
  const original = axios.defaults.adapter;
  axios.defaults.adapter = async (config) => ({
    data: allSampleQuizzes,
    status: 200,
    statusText: 'OK',
    headers: {},
    config,
  });
  try {
    useQuizStore.setState({ error: 'Quiz is unavailable or not public.', status: 'Error', quizzes: undefined });
    await useQuizStore.getState().loadAllQuiz();
    assert.equal(useQuizStore.getState().error, undefined);
    assert.equal(useQuizStore.getState().status, 'Loaded');
    assert.equal(useQuizStore.getState().quizzes?.length, 3);
  } finally { axios.defaults.adapter = original; }
});
