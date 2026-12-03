"use client";
import React, { useEffect, useState } from "react";
import { useLearningResourceStore } from "@/app/store/store.lr";
import { LearningResource } from "@/types/type.lessons";
import { Input } from "@/components/ui/input"; // Assume you have a styled Input component
import { Button } from "@/components/ui/button"; // Assume you have a styled Button component
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select"; // Assume you have a styled Select component
import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";

const FILTER_OPTIONS = [
  { label: "All", value: "all" },
  { label: "Visible", value: "visible" },
  { label: "Hidden", value: "hidden" },
];

export default function AllLessonsPage() {
  const { getAllLessons, lessons, status } = useLearningResourceStore();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [filteredLessons, setFilteredLessons] = useState<LearningResource[]>(
    []
  );

  const router = useRouter();

  useEffect(() => {
    getAllLessons();
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    if (!lessons) return;
    let filtered = lessons;
    if (search) {
      filtered = filtered.filter((l) =>
        l.title.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (filter === "visible") {
      filtered = filtered.filter((l) => l.is_visible);
    } else if (filter === "hidden") {
      filtered = filtered.filter((l) => !l.is_visible);
    }
    setFilteredLessons(filtered);
  }, [lessons, search, filter]);

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-4">
            <ChevronLeft className="h-6 w-6 text-gray-500 cursor-pointer" onClick={() => router.back()}  />
          <h1 className="text-3xl font-bold mb-6 text-center">All Lessons</h1>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 mb-6 items-center justify-between">
          <div className="flex gap-2 w-full sm:w-auto">
            <Input
              placeholder="Search lessons..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full sm:w-64"
            />
            <Button onClick={() => getAllLessons()} variant="outline">
              Refresh
            </Button>
          </div>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-full sm:w-40" />
            <SelectContent>
              {FILTER_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {status === "Loading" ? (
          <div className="text-center py-10 text-gray-500">
            Loading lessons...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {filteredLessons.length === 0 ? (
              <div className="col-span-full text-center text-gray-400">
                No lessons found.
              </div>
            ) : (
              filteredLessons.map((lesson) => (
                <div
                  key={lesson.id}
                  className="relative rounded-xl bg-neutral-white p-6 flex flex-col border border-blue-400"
                >
                  <h2 className="text-xl font-bold mb-1 text-blue-200 line-clamp-2">
                    {lesson.title}
                  </h2>
                  <p className="text-blue-100 mb-4 line-clamp-3 text-sm">
                    {lesson.description}
                  </p>
                  <div className="flex items-center justify-between mt-auto pt-2">
                    <span className="text-xs text-muted-foreground">
                      Updated:{" "}
                      {lesson.updatedAt
                        ? new Date(lesson.updatedAt).toLocaleDateString()
                        : "-"}
                    </span>
                    <button
                      className="inline-flex min-h-11 items-center gap-1 rounded-md bg-blue-300 px-3 text-sm font-medium text-blue-900 hover:bg-blue-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200 focus-visible:ring-offset-2"
                      onClick={() => {
                        window.location.href = `/lesson/${lesson.id}`;
                      }}
                    >
                      View Lesson
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
