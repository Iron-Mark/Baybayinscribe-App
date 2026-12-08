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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const FILTER_OPTIONS = [
  { label: "All lessons", value: "all" },
  { label: "Visible", value: "visible" },
  { label: "Hidden", value: "hidden" },
];

const fieldClass =
  "h-11 w-full rounded-md border-blue-400 bg-neutral-white text-blue-200 placeholder:text-blue-300";

export default function AllLessonsPage() {
  const { getAllLessons, lessons, status } = useLearningResourceStore();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [filteredLessons, setFilteredLessons] = useState<LearningResource[]>(
    []
  );

  useEffect(() => {
    getAllLessons();
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    if (!lessons) return;
    let filtered = lessons;
    if (search) {
      filtered = filtered.filter((lesson) =>
        lesson.title.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (filter === "visible") {
      filtered = filtered.filter((lesson) => lesson.is_visible);
    } else if (filter === "hidden") {
      filtered = filtered.filter((lesson) => !lesson.is_visible);
    }
    setFilteredLessons(filtered);
  }, [lessons, search, filter]);

  const countLabel =
    status === "Loaded"
      ? `${filteredLessons.length} ${filteredLessons.length === 1 ? "lesson" : "lessons"}`
      : "Bundled samples for this visit.";

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-5 sm:px-6 sm:py-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-blue-200 sm:text-3xl">
          Lessons
        </h1>
        <p className="text-sm text-blue-300">{countLabel}</p>
      </header>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_12rem]">
        <Input
          placeholder="Search lessons"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search lessons"
          className={fieldClass}
        />
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger aria-label="Filter lessons" className={fieldClass}>
            <SelectValue placeholder="All lessons" />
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
      ) : filteredLessons.length === 0 ? (
        <p className="py-12 text-center text-sm text-blue-300">
          No lessons match this search.
        </p>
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
                <CardDescription className="script line-clamp-3 text-blue-300">
                  {lesson.description}
                </CardDescription>
              </CardHeader>
              <CardFooter className="mt-auto flex flex-col items-stretch gap-3 px-4">
                <p className="text-xs text-blue-300">
                  Updated{" "}
                  {lesson.updatedAt
                    ? new Date(lesson.updatedAt).toLocaleDateString()
                    : "—"}
                </p>
                <Button variant="blue" asChild>
                  <Link href={`/lesson/${lesson.id}`}>
                    View lesson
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
