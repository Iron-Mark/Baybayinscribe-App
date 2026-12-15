"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLearningResourceStore } from "@/app/store/store.lr";
import { LearningResource } from "@/types/type.lessons";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getSampleLessonDetail, isSampleContent } from "@/lib/showcase-content";
import { matchesSearch, withLessonGlosses } from "@/lib/public-search";
import { CourseNav } from "@/components/course/CourseNav";

function lessonFields(lesson: LearningResource): string[] {
  const fields = [lesson.title, lesson.description ?? ""];
  const detail = getSampleLessonDetail(lesson.id);
  if (!detail) return fields;
  for (const entry of detail.learning_resource_module) {
    fields.push(entry.module_name, entry.module_description);
  }
  return fields;
}

const fieldClass =
  "h-11 w-full rounded-md border-blue-400 bg-neutral-white text-blue-200 placeholder:text-blue-300";

export default function AllLessonsPage() {
  const { getAllLessons, lessons, status } = useLearningResourceStore();
  const [search, setSearch] = useState("");
  const [filteredLessons, setFilteredLessons] = useState<LearningResource[]>(
    []
  );

  useEffect(() => {
    getAllLessons();
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    if (!lessons) return;
    const query = search.trim().toLowerCase();
    setFilteredLessons(
      lessons.filter((lesson) => matchesSearch(query, ...withLessonGlosses(lessonFields(lesson))))
    );
  }, [lessons, search]);

  const countLabel =
    status === "Loaded"
      ? `${filteredLessons.length} ${filteredLessons.length === 1 ? "lesson" : "lessons"}`
      : "Loading lessons.";

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-5 sm:px-6 sm:py-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-blue-200 sm:text-3xl">
          Lessons
        </h1>
        <p className="text-sm text-blue-300">{countLabel}</p>
        <CourseNav omit="/lesson/all" className="mt-2" />
      </header>

      <Input
        placeholder="Search lessons"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        aria-label="Search lessons"
        className={fieldClass}
      />

      {status === "Loading" || status === "Idle" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-44 rounded-md bg-blue-800" />
          ))}
        </div>
      ) : filteredLessons.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-12">
          <p className="text-center text-sm text-blue-300">
            {search.trim() ? "No lessons match this search." : "No lessons are in the course."}
          </p>
          {search.trim() ? (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="inline-flex min-h-11 items-center text-sm text-blue-200 underline"
            >
              Clear search
            </button>
          ) : null}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredLessons.map((lesson) => (
            <Card
              key={lesson.id}
              className="gap-4 rounded-md border-blue-400 bg-neutral-white py-4 text-blue-200 shadow-none"
            >
              <CardHeader className="gap-2 px-4">
                <CardTitle className="line-clamp-2 text-lg text-blue-200">
                  {lesson.title}
                </CardTitle>
                <CardDescription className="script text-sm leading-6 text-blue-300">
                  {lesson.description}
                </CardDescription>
              </CardHeader>
              <CardFooter className="mt-auto flex flex-col items-stretch gap-3 px-4">
                {isSampleContent(lesson.id) ? null : (
                <p className="text-xs text-blue-300">
                  Updated{" "}
                  {lesson.updatedAt
                    ? new Date(lesson.updatedAt).toLocaleDateString()
                    : "—"}
                </p>
                )}
                <Button variant="blue" asChild>
                  <Link href={`/lesson/${lesson.id}`}>
                    Open the lesson
                    <ArrowRight />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
