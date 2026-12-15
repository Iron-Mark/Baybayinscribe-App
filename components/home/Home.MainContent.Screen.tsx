"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useLearningResourceStore } from "@/app/store/store.lr";
import useQuizStore from "@/app/store/store.quiz";
import { HomeCard } from "./cards/HomeCard";
import { Quiz } from "@/types/type.quiz";
import { ContentSection } from "./Home.Sect.Content";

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
      <ContentSection<Lesson>
        title="Guide to Baybayin"
        seeMoreHref="/lesson/all"
        isLoading={lessonsStatus === "Loading" || lessonsStatus === "Idle"}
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
              buttonText="Open the lesson"
              clampTitle={false}
            />
          </article>
        )}
        emptyMessage={lessonError || "No lessons are in the course."}
        emptyType="lesson"
      />

      <ContentSection<Quiz>
        title="Baybayin quizzes"
        seeMoreHref="/quiz/all"
        isLoading={quizzesStatus === "Loading" || quizzesStatus === "Idle"}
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
              buttonText="Open the quiz"
              clampTitle={false}
            />
          </article>
        )}
        emptyMessage={quizError || "No quizzes are in the course."}
        emptyType="quiz"
        className="mb-6"
      />
      <nav
        aria-label="Course pages"
        className="mx-4 mb-8 flex flex-wrap gap-x-4 gap-y-2 text-sm text-blue-200 sm:mx-6"
      >
        <Link className="inline-flex min-h-11 items-center underline" href="/lesson/all">
          Lesson list
        </Link>
        <Link className="inline-flex min-h-11 items-center underline" href="/quiz/all">
          Quiz list
        </Link>
        <Link className="inline-flex min-h-11 items-center underline" href="/faq">
          FAQ
        </Link>
        <Link className="inline-flex min-h-11 items-center underline" href="/transliterator">
          Transliterate
        </Link>
        <Link className="inline-flex min-h-11 items-center underline" href="/ai/sketch">
          Sketch
        </Link>
        <Link className="inline-flex min-h-11 items-center underline" href="/ai/vision">
          Scanner
        </Link>
        <Link className="inline-flex min-h-11 items-center underline" href="/ai/chat">
          Chat
        </Link>
        <Link className="inline-flex min-h-11 items-center underline" href="/tos">
          Terms
        </Link>
        <Link className="inline-flex min-h-11 items-center underline" href="/privacypolicy">
          Privacy
        </Link>
        <Link className="inline-flex min-h-11 items-center underline" href="/datadeletion">
          Data deletion
        </Link>
      </nav>
    </main>
  );
}