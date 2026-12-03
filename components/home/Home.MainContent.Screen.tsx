"use client";

import React, { useEffect, useRef } from "react";
import { toast } from "sonner";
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

  const sampleNoticeShown = useRef(false);
  useEffect(() => {
    if (sampleNoticeShown.current) return;
    const usingSample = lessonError?.includes("bundled sample") || quizError?.includes("bundled sample");
    if (!usingSample) return;
    sampleNoticeShown.current = true;
    toast("Live content is unavailable or empty.", {
      description:
        "Sample-labelled content is bundled for this showcase; it is not the original course data and practice is not saved to an account.",
      duration: 9000,
      className: "border-blue-400 bg-blue-300 text-blue-900",
      descriptionClassName: "text-blue-900",
    });
  }, [lessonError, quizError]);

  return (
    <main className="min-h-screen max-w-8xl mx-auto pb-6 mt-6 sm:mt-0">
      <ContentSection<Lesson>
        title="Guide to Baybayin"
        seeMoreHref="/lesson/all"
        isLoading={lessonsStatus === "Loading"}
        items={lessons}
        renderItem={(lesson) => (
          <article
            key={lesson.title}
            className="w-full sm:max-w-[300px] flex-shrink-0"
          >
            <HomeCard
              title={lesson.title}
              description={lesson.description}
              href={`/lesson/${lesson.id}`}
              image={lesson.preview}
              clampTitle={true}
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
            className="w-full h-full sm:max-w-[300px] min-h-fit flex-shrink-0 overflow-auto pt-3"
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
    </main>
  );
}