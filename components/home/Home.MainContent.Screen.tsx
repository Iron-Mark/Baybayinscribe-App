"use client";

import React, { useEffect } from "react";
import { useLearningResourceStore } from "@/app/store/store.lr";
import useQuizStore from "@/app/store/store.quiz";
import { HomeCard } from "./cards/HomeCard";
import { Quiz } from "@/types/type.quiz";
import { ContentSection } from "./Home.Sect.Content";
import { HomeAnswers } from "./HomeAnswers";

interface Lesson {
  title: string;
  id: string;
  created_by: string;
  description: string;
  is_visible: boolean;
  createdAt: Date;
  updatedAt: Date;
  preview?: string;
}

export function HomeMainContentScreen() {
  const lessonsStatus = useLearningResourceStore((state) => state.status);
  const lessons = useLearningResourceStore((state) => state.lessons);
  const lessonError = useLearningResourceStore((state) => state.error);
  const getAllLessons = useLearningResourceStore(
    (state) => state.getAllLessons
  );

  const quizzesStatus = useQuizStore((state) => state.status);
  const quizzes = useQuizStore((state) => state.quizzes);
  const quizError = useQuizStore((state) => state.error);
  const loadAllQuiz = useQuizStore((state) => state.loadAllQuiz);

  useEffect(() => {
    if (lessonsStatus !== "Loaded" && lessonsStatus !== "Loading") {
      getAllLessons();
    }
  }, [lessonsStatus, getAllLessons]);

  useEffect(() => {
    if (quizzesStatus !== "Loaded" && quizzesStatus !== "Loading") {
      loadAllQuiz();
    }
  }, [quizzesStatus, loadAllQuiz]);

  return (
    <main className="min-h-screen max-w-8xl mx-auto pb-6 mt-6 sm:mt-0">
      <header className="mb-2 w-full short:mb-0">
        <h1 className="text-xl font-medium text-card-foreground sm:text-2xl">
          Learn Tagalog Baybayin
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-blue-100 short:hidden">
          BaybayInscribe teaches the script with lessons, quizzes, and tools that run in the browser. A consonant already includes a, so bata is ᜊᜆ.
        </p>
      </header>
      <ContentSection<Lesson>
        title="Guide to Baybayin"
        seeMoreHref="/lesson/all"
        isLoading={lessonsStatus === "Loading"}
        items={lessons}
        renderItem={(lesson) => (
          <article
            key={lesson.title}
            className="w-full cardrow:max-w-[300px] flex-shrink-0"
          >
            <HomeCard
              title={lesson.title}
              description={lesson.description}
              href={`/lesson/${lesson.id}`}
              image={lesson.preview}
              clampTitle={false}
            />
          </article>
        )}
        emptyMessage={lessonError || "No lessons yet"}
      />

      <ContentSection<Quiz>
        title="Baybayin Quizzes and Challenges"
        seeMoreHref="/quiz/all"
        isLoading={quizzesStatus === "Loading"}
        items={quizzes}
        renderItem={(quiz) => (
          <article
            key={quiz.metadata.quiz_id}
            className="w-full h-full cardrow:max-w-[300px] min-h-fit flex-shrink-0 pt-3"
          >
            <HomeCard
              title={quiz.metadata.quiz_name}
              description={quiz.metadata.description ?? "No Description"}
              href={`/quiz/${quiz.metadata.quiz_id}/view`}
              image={quiz.preview}
              clampTitle={false}
            />
          </article>
        )}
        emptyMessage={quizError || "No quizzes yet"}
        className="mb-6"
      />
      <HomeAnswers />
    </main>
  );
}