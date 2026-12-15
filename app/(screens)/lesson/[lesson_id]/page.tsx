"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { useLessonContext } from "../LessonContext";
import { CheckCircle2, Lock, FileText, ChevronLeft } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { isSampleContent, relatedSampleQuiz } from "@/lib/showcase-content";
import { CourseNav } from "@/components/course/CourseNav";

function ProgressBar({ value, max }: { value: number; max: number }) {
  const percent = max === 0 ? 0 : Math.round((value / max) * 100);
  return (
    <div className="mb-6 h-3 w-full overflow-hidden rounded-md bg-blue-800">
      <div
        className="h-full bg-blue-300"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

function LessonContent() {
  const [navigatingId, setNavigatingId] = React.useState<string | null>(null);
  const [isHeaderCollapsed, setIsHeaderCollapsed] = React.useState(false);
  const { lesson, status, isGuest } = useLessonContext();
  const router = useRouter();

  // Handle scroll to collapse/expand header
  React.useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsHeaderCollapsed(scrollY > 150);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (status === "Loading" || status == "Idle") {
    // Loading skeleton UI
    return (
      <div className="min-h-screen pb-20">
        <div className="sticky top-0 z-10 bg-blue-900 border-b border-blue-400 mb-8">
          <div className="max-w-4xl mx-auto px-4 pt-8">
            <div className="rounded-md border border-blue-400 bg-neutral-white">
              <div className="p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div>
                    <Skeleton className="h-10 w-64 mb-2" />
                    <Skeleton className="h-6 w-40 mb-2" />
                  </div>
                  <div className="flex flex-col md:items-end gap-1">
                    <Skeleton className="h-4 w-24 mb-1" />
                    <Skeleton className="h-4 w-32 mb-1" />
                    <Skeleton className="h-4 w-28" />
                  </div>
                </div>
                <Skeleton className="h-1 w-full my-6" />
                <div className="flex items-center gap-3 mb-3">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-4 w-32" />
                </div>
                <Skeleton className="h-3 w-full mb-6" />
              </div>
            </div>
          </div>
        </div>
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center gap-2 mb-2 mt-2">
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-5 w-10" />
          </div>
          <Skeleton className="h-1 w-full mb-6" />
          <div className="grid gap-8 md:grid-cols-2">
            {[...Array(2)].map((_, i) => (
              <div
                key={i}
                className="flex flex-col gap-3 rounded-md border border-blue-400 bg-neutral-white p-6"
              >
                <Skeleton className="h-6 w-40 mb-2" />
                <Skeleton className="h-4 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2 mb-2" />
                <Skeleton className="h-8 w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (status === "Error" || !lesson) {
    return (
      <div className="mx-auto mt-6 flex max-w-lg flex-col items-center rounded-md border border-blue-400 bg-neutral-white p-6 text-center">
        <h2 className="mb-2 text-2xl font-semibold text-blue-200">This lesson is not in the course</h2>
        <p className="max-w-md text-sm leading-6 text-blue-300">
          Open the lesson list and choose a published lesson.
        </p>
        <Button asChild className="mt-4">
          <Link href="/lesson/all">Open the lesson list</Link>
        </Button>
      </div>
    );
  }
  const modules = (lesson.learning_resource_module || [])
    .slice()
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
  const completedCount = modules.filter((m) => m.is_finished).length;

  return (
    <div className="min-h-screen pb-20">
      <div className={cn(
        "sticky top-0 z-10 bg-blue-900 border-b border-blue-400 mb-8",
        isHeaderCollapsed && "py-2"
      )}>
        <div className="max-w-4xl mx-auto px-4 pt-4 md:pt-8">
          {/* Back button */}
          <div className="mb-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/lesson/all")}
              aria-label="Back to the lessons"
              className="min-h-11 text-blue-200"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className={cn("transition-all", isHeaderCollapsed && "hidden md:inline")}>
                Back to the lessons
              </span>
            </Button>
          </div>
          
          <Card className="rounded-md border border-blue-400 bg-neutral-white text-blue-200 shadow-none">
            <CardHeader className={cn("transition-all duration-300", isHeaderCollapsed && "pb-3")}>
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <CardTitle className={cn(
                    "font-extrabold tracking-tight flex items-center gap-3 transition-all duration-300",
                    isHeaderCollapsed ? "text-2xl md:text-3xl" : "text-3xl md:text-4xl"
                  )}>
                    <span className={cn("min-w-0 break-words", isHeaderCollapsed && "truncate")}>
                      {lesson.learning_resource.title}
                    </span>
                  </CardTitle>
                  
                  {lesson.learning_resource.description && (
                    <div className={cn("mt-2 transition-all duration-300", isHeaderCollapsed && "hidden md:block")}>
                      <CardDescription className="text-base leading-relaxed text-blue-200 md:text-lg">
                        {lesson.learning_resource.description}
                      </CardDescription>
                    </div>
                  )}
                </div>
                
                {/* Metadata - responsive layout */}
                <div className={cn(
                  "flex flex-col gap-1 transition-all duration-300",
                  isHeaderCollapsed ? "md:items-end text-xs" : "md:items-end text-xs md:text-sm"
                )}>
                  {isSampleContent(lesson.learning_resource.id) ? null : (
                  <span className="whitespace-nowrap text-blue-200">
                    Updated{" "}
                    {new Date(
                      lesson.learning_resource.updatedAt ||
                        lesson.learning_resource.createdAt
                    ).toLocaleDateString()}
                  </span>
                  )}
                  <span className="text-blue-200">
                    {isSampleContent(lesson.learning_resource.id)
                      ? "BaybayInscribe"
                      : "From the course"}
                  </span>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className={cn("transition-all duration-300", isHeaderCollapsed && "pt-0 pb-4")}>
              <Separator className="my-4" />
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-3">
                <span className="whitespace-nowrap text-sm font-semibold text-blue-200">
                  Progress:
                </span>
                <span className="text-sm font-semibold text-blue-200">
                  {completedCount}/{modules.length} modules read.
                  {completedCount === modules.length && modules.length > 0 && (
                    <span className="text-success-600"> Every module in this lesson is read.</span>
                  )}
                </span>
              </div>
              <ProgressBar value={completedCount} max={modules.length} />
              {(() => {
                const related = relatedSampleQuiz(lesson.learning_resource.id);
                if (!related) return null;
                return (
                  <Button asChild className="mt-4 w-full sm:w-auto">
                    <Link href={`/quiz/${related.id}/view`}>
                      Try the quiz
                      <span className="font-normal">{related.name}</span>
                    </Link>
                  </Button>
                );
              })()}
            </CardContent>
          </Card>
        </div>
      </div>
      <div className="max-w-4xl mx-auto px-4">
        <CourseNav className="mb-4" />
        <div className="flex items-center gap-2 mb-4">
          <h2 className="text-xl font-bold text-blue-200 md:text-2xl">Modules</h2>
          <span className="text-sm text-blue-200">
            ({modules.length})
          </span>
        </div>
        <Separator className="mb-6" />
        
        <TooltipProvider>
          <div className="grid gap-4 md:gap-6 lg:gap-8 sm:grid-cols-1 md:grid-cols-2">
            {modules.length === 0 && (
              <div className="col-span-full py-12 text-center text-blue-200">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">No modules in this lesson</p>
                <p className="text-sm">Modules are listed here when they belong to the lesson.</p>
              </div>
            )}
            {(() => {
              let firstUnfinishedFound = false;
              return modules.map(
                (mod) => {
                  if (!mod.module_id) {
                    // Skip modules without a valid module_id
                    return null;
                  }
                  let canView = isGuest;
                  if (!mod.is_finished && !firstUnfinishedFound) {
                    canView = true;
                    firstUnfinishedFound = true;
                  }
                  if (mod.is_finished) {
                    canView = true;
                  }
                  return (
                    <Card
                      key={mod.module_id}
                      className={cn(
                        "border border-blue-400 bg-neutral-white text-blue-200",
                        !canView && "opacity-60"
                      )}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start gap-3">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="mt-1 shrink-0 rounded-md bg-blue-800 p-2">
                                {mod.is_finished ? (
                                  <CheckCircle2
                                    className="text-success-600"
                                    size={20}
                                  />
                                ) : canView ? (
                                  <FileText
                                    className="text-blue-300"
                                    size={20}
                                  />
                                ) : (
                                  <Lock className="text-blue-300" size={20} />
                                )}
                              </div>
                            </TooltipTrigger>
                            <TooltipContent>
                              {mod.is_finished
                                ? "Module completed"
                                : canView
                                ? "Module available"
                                : "Locked until previous modules are completed"}
                            </TooltipContent>
                          </Tooltip>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <CardTitle className="text-base md:text-lg font-semibold leading-tight">
                                {mod.module_name}
                              </CardTitle>
                            </div>
                            <CardDescription className="mt-2 text-sm leading-6 text-blue-200">
                              {mod.module_description}
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="pt-0">
                        {mod.file ? (
                          canView ? (
                            <Button
                              variant="default"
                              size="sm"
                              disabled={navigatingId !== null}
                              className={cn(
                                "w-full font-semibold",
                                navigatingId !== null && "opacity-50 cursor-not-allowed"
                              )}
                              onClick={() => {
                                setNavigatingId(mod.module_id);
                                void router.push(
                                  `${lesson.learning_resource.id}/${mod.module_id}/view`
                                );
                              }}
                            >
                              {navigatingId === mod.module_id ? "Opening..." : "Open the module"}
                            </Button>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              className="w-full"
                              disabled
                            >
                              <Lock className="mr-2 h-4 w-4" />
                              <span className="hidden sm:inline">Complete previous modules to unlock</span>
                              <span className="sm:hidden">Locked</span>
                            </Button>
                          )
                        ) : (
                          <span className="block text-xs text-blue-200">
                            This module has no reading yet.
                          </span>
                        )}
                      </CardContent>
                      
                      {mod.is_finished && (
                        <div className="absolute top-3 right-3">
                          <Badge variant="secondary" className="border-blue-400 bg-blue-800 text-blue-200">
                            <CheckCircle2 size={12} className="mr-1" />
                            <span className="hidden sm:inline">Completed</span>
                            <span className="sm:hidden">✓</span>
                          </Badge>
                        </div>
                      )}
                    </Card>
                  );
                }
              );
            })()}
          </div>
        </TooltipProvider>
      </div>
    </div>
  );
}

export default function LessonPage() {
  return <LessonContent />;
}
