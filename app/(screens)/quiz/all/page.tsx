"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import useQuizStore from "@/app/store/store.quiz";
import { Quiz, QuizDifficulty } from "@/types/type.quiz";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const FILTER_OPTIONS = [
  { label: "All quizzes", value: "all" },
  { label: "Easy", value: QuizDifficulty.Easy },
  { label: "Moderate", value: QuizDifficulty.Moderate },
  { label: "Hard", value: QuizDifficulty.Hard },
];

const fieldClass =
  "h-11 w-full rounded-md border-blue-400 bg-neutral-white text-blue-200 placeholder:text-blue-300";

export default function AllQuizzesPage() {
  const { loadAllQuiz, quizzes, status } = useQuizStore();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [filteredQuizzes, setFilteredQuizzes] = useState<Quiz[]>([]);

  useEffect(() => {
    void loadAllQuiz();
  }, [loadAllQuiz]);

  useEffect(() => {
    if (!quizzes) return;
    let filtered = quizzes;
    if (search) {
      filtered = filtered.filter((quiz) =>
        quiz.metadata.quiz_name.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (filter !== "all") {
      filtered = filtered.filter((quiz) => quiz.metadata.difficulty === filter);
    }
    setFilteredQuizzes(filtered);
  }, [quizzes, search, filter]);

  const countLabel =
    status === "Loaded"
      ? `${filteredQuizzes.length} ${filteredQuizzes.length === 1 ? "quiz" : "quizzes"}`
      : "Bundled practice for this visit.";

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-5 sm:px-6 sm:py-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-blue-200 sm:text-3xl">
          Quizzes
        </h1>
        <p className="text-sm text-blue-300">{countLabel}</p>
      </header>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_12rem]">
        <Input
          placeholder="Search quizzes"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search quizzes"
          className={fieldClass}
        />
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger aria-label="Filter quizzes" className={fieldClass}>
            <SelectValue placeholder="All quizzes" />
          </SelectTrigger>
          <SelectContent>
            {FILTER_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {status === "Loading" || status === "Idle" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-44 rounded-md bg-blue-800" />
          ))}
        </div>
      ) : filteredQuizzes.length === 0 ? (
        <p className="py-12 text-center text-sm text-blue-300">
          No quizzes match this search.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredQuizzes.map((quiz) => (
            <Card
              key={quiz.metadata.quiz_id}
              className="gap-4 rounded-md border-blue-400 bg-neutral-white py-4 text-blue-200 shadow-none"
            >
              <CardHeader className="gap-2 px-4">
                <CardTitle className="line-clamp-2 text-lg text-blue-200">
                  {quiz.metadata.quiz_name}
                </CardTitle>
                <CardDescription className="script line-clamp-3 text-blue-300">
                  {quiz.metadata.description}
                </CardDescription>
              </CardHeader>
              <CardFooter className="mt-auto flex flex-col items-stretch gap-3 px-4">
                <p className="text-xs text-blue-300">
                  {quiz.metadata.difficulty} · Updated{" "}
                  {quiz.metadata.updated_at
                    ? new Date(quiz.metadata.updated_at).toLocaleDateString()
                    : "—"}
                </p>
                <Button variant="blue" asChild>
                  <Link href={`/quiz/${quiz.metadata.quiz_id}/view`}>
                    View quiz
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
