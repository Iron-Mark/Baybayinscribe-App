"use client";

import { useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { baybayinAnswers } from "@/lib/baybayin-answers";
import { matchesSearch, withLessonGlosses } from "@/lib/public-search";
import { lessonForChat } from "@/lib/recognition-reading";

export function BaybayinFaq() {
  const [search, setSearch] = useState("");
  const visible = baybayinAnswers.filter((item) =>
    matchesSearch(search, ...withLessonGlosses([item.question, item.answer]))
  );

  return (
    <div className="flex flex-col gap-6">
      <Input
        placeholder="Search questions"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        aria-label="Search questions"
        className="h-11 w-full rounded-md border-blue-400 bg-neutral-white text-blue-200 placeholder:text-blue-300"
      />
      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-8">
          <p className="text-center text-sm text-blue-300">
            No questions match this search.
          </p>
          <button
            type="button"
            onClick={() => setSearch("")}
            className="inline-flex min-h-11 items-center text-sm text-blue-200 underline"
          >
            Clear search
          </button>
        </div>
      ) : (
        visible.map((item) => {
          const index = baybayinAnswers.findIndex((entry) => entry.question === item.question);
          const lesson = lessonForChat(item.question, item.answer);
          return (
            <section key={item.question} aria-labelledby={`baybayin-q-${index}`}>
              <h2 id={`baybayin-q-${index}`} className="text-lg font-medium text-card-foreground">
                {item.question}
              </h2>
              <p className="script mt-1 text-sm leading-6 text-blue-100">{item.answer}</p>
              {lesson ? (
                <Link
                  href={`/lesson/${lesson.id}`}
                  className="mt-1 inline-flex min-h-11 max-w-full flex-wrap items-center gap-x-1 text-sm text-blue-200 underline"
                >
                  <span>Open the lesson</span>
                  <span className="font-normal">{lesson.name}</span>
                </Link>
              ) : null}
            </section>
          );
        })
      )}
    </div>
  );
}
