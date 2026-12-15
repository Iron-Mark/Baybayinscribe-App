"use client";

import { useModuleStore } from "@/app/store/store.modules";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLessonContext } from "../../../LessonContext";
import ReactMarkdown from "react-markdown";
import remarkParse from "remark-parse";
import remarkBaybayin from "@/app/lib/remark-baybayin";
import axios from "axios";
// shadcn/ui imports
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import { authClient } from "@/app/lib/auth-client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { relatedSampleQuiz } from "@/lib/showcase-content";
import { CourseNav } from "@/components/course/CourseNav";

export default function ViewModule() {
  const { lesson_id, module_id } = useParams<{
    lesson_id: string;
    module_id: string;
  }>();
  const moduleStore = useModuleStore();
  const getModule = useModuleStore((state) => state.getModule);
  const lessonContext = useLessonContext();
  const router = useRouter();

  const buttonElement = useRef<HTMLButtonElement>(null);
  const modules = [...(lessonContext.lesson?.learning_resource_module ?? [])].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
  const currentIndex = modules.findIndex(
    (mod) => mod.module_id === module_id || mod.id === moduleStore.module?.id,
  );
  const previousModule = currentIndex > 0 ? modules[currentIndex - 1] : undefined;
  const nextModule = currentIndex >= 0 ? modules[currentIndex + 1] : undefined;
  const relatedQuiz = relatedSampleQuiz(lesson_id);

  const [loadingMarkdown, setLoadingMarkdown] = useState(true);
  const [markdown, setMarkdown] = useState("");
  const [showCongrats, setShowCongrats] = useState(false);
  const [markdownError, setMarkdownError] = useState<string | null>(null);

  useEffect(() => {
    if (lesson_id && module_id) {
      getModule(lesson_id, module_id);
    }
  }, [lesson_id, module_id, getModule]);

  useEffect(() => {
    if (moduleStore.status !== "Loaded") return;
    const url = moduleStore.module?.file?.[0]?.url;
    if (!url) {
      setMarkdownError("Module content is unavailable.");
      setLoadingMarkdown(false);
      return;
    }
    let cancelled = false;
    setLoadingMarkdown(true);
    setMarkdownError(null);
    void axios.get<string>(url).then((response) => {
      if (cancelled) return;
      setMarkdown(response.data);
      setLoadingMarkdown(false);
    }).catch(() => {
      if (cancelled) return;
      setMarkdownError("Unable to load module content. Please try again.");
      setLoadingMarkdown(false);
    });
    return () => { cancelled = true; };
  }, [moduleStore.status, moduleStore.module]);

  const markModuleAsComplete = async () => {
    if (!moduleStore.module) return;
    if (lessonContext.isGuest) {
      lessonContext.completeGuestModule(moduleStore.module.id);
      setShowCongrats(true);
      return;
    }
    const session = await authClient.getSession();
    if (!session || !session.data) {
      console.error("No session found");
      return;
    }

    if (!moduleStore.module) return;

    const completed = await moduleStore.markModuleFinished({
      lessonId: lesson_id,
      moduleId: moduleStore.module.id,
      userId: session.data.user.id,
    });

    if (completed) setShowCongrats(true);
  };

  if (moduleStore.status === "Error" || lessonContext.status === "Error" || markdownError) {
    const missing = moduleStore.status === "Error" || lessonContext.status === "Error";
    return (
      <main className="mx-auto mt-6 flex max-w-lg flex-col items-center rounded-md border border-blue-400 bg-neutral-white p-6 text-center" role="alert">
        <h1 className="text-2xl font-semibold text-blue-200">
          {missing ? "This module is not in the lesson" : "This module could not be opened"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-blue-300">
          {missing
            ? "Open the lesson and choose a module from the list."
            : markdownError || "Unable to load module content. Please try again."}
        </p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Button asChild>
            <Link href={`/lesson/${lesson_id}`}>Back to the lesson</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/lesson/all">Open the lesson list</Link>
          </Button>
        </div>
      </main>
    );
  }

  // Show loading skeleton while markdown is loading, even after initial data load
  if (
    lessonContext.status === "Loading" ||
    moduleStore.status === "Loading" ||
    !lessonContext.lesson ||
    loadingMarkdown // <-- add this condition
  ) {
    return (
      <main className="w-full min-h-[60vh]  py-8">
        <article className="max-w-3xl mx-auto px-4">
          <Skeleton className="h-10 w-2/3 mb-6" />
          <Skeleton className="h-6 w-full mb-3" />
          <Skeleton className="h-6 w-5/6 mb-3" />
          <Skeleton className="h-6 w-2/3 mb-3" />
          <Skeleton className="h-6 w-1/2 mb-3" />
          <Skeleton className="h-6 w-3/4 mb-3" />
          <Skeleton className="h-6 w-2/3 mb-3" />
          <Skeleton className="h-6 w-1/2 mb-3" />
          <Skeleton className="h-10 w-40 mt-10" />
        </article>
      </main>
    );
  }

  return (
    <main className="w-full min-h-[80vh] py-10">
      <article className="max-w-3xl mx-auto px-4">
        <button
          type="button"
          onClick={() => router.push(`/lesson/${lesson_id}`)}
          className="my-4 inline-flex min-h-11 items-center gap-1 text-blue-200"
        >
          <ChevronLeft aria-hidden="true" />
          Back to the lesson
        </button>
        <CourseNav className="mb-3" />
        <nav aria-label="Lesson pages" className="mb-6 flex flex-wrap gap-x-4 gap-y-1 text-sm text-blue-200">
          {previousModule?.module_id ? (
            <Link
              href={`/lesson/${lesson_id}/${previousModule.module_id}/view`}
              className="inline-flex min-h-11 max-w-full flex-wrap items-center gap-x-1 underline"
            >
              <span>Previous module</span>
              <span className="font-normal">{previousModule.module_name}</span>
            </Link>
          ) : null}
          {nextModule?.module_id ? (
            <Link
              href={`/lesson/${lesson_id}/${nextModule.module_id}/view`}
              className="inline-flex min-h-11 max-w-full flex-wrap items-center gap-x-1 underline"
            >
              <span>Next module</span>
              <span className="font-normal">{nextModule.module_name}</span>
            </Link>
          ) : null}
          {relatedQuiz ? (
            <Link
              href={`/quiz/${relatedQuiz.id}/view`}
              className="inline-flex min-h-11 max-w-full flex-wrap items-center gap-x-1 underline"
            >
              <span>Try the quiz</span>
              <span className="font-normal">{relatedQuiz.name}</span>
            </Link>
          ) : null}
        </nav>
        <div className="prose prose-lg script max-w-none text-blue-200 [&_a]:font-medium [&_a]:text-blue-200 [&_a]:underline">
          <ReactMarkdown
            remarkPlugins={[remarkParse, remarkBaybayin]}
            components={{
              a: ({ href, children }) => (
                <Link href={typeof href === "string" ? href : "/learn"}>{children}</Link>
              ),
            }}
          >
            {markdown}
          </ReactMarkdown>
        </div>
        <div className="mt-12 flex flex-col gap-2">
          <Button
            ref={buttonElement}
            onClick={markModuleAsComplete}
            variant="default"
            size="lg"
            className="relative w-full overflow-hidden sm:w-auto"
          >
            Complete Module
          </Button>
          {nextModule?.module_id ? (
            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
              <Link href={`/lesson/${lesson_id}/${nextModule.module_id}/view`}>
                Next module
                <span className="font-normal">{nextModule.module_name}</span>
              </Link>
            </Button>
          ) : null}
          {relatedQuiz ? (
            <Button asChild variant="outline" size="lg" className="w-full sm:w-auto">
              <Link href={`/quiz/${relatedQuiz.id}/view`}>
                Try the quiz
                <span className="font-normal">{relatedQuiz.name}</span>
              </Link>
            </Button>
          ) : null}
        </div>
        <Dialog open={showCongrats} onOpenChange={setShowCongrats}>
          <DialogContent className="border-blue-400 bg-neutral-white text-blue-200">
            <DialogHeader>
              <DialogTitle>Module complete</DialogTitle>
            </DialogHeader>
            <p className="text-sm leading-6 text-blue-200">
              You have completed this module.
            </p>
            <DialogFooter className="flex-col gap-2 sm:flex-col sm:space-x-0">
              {nextModule?.module_id ? (
                <Button
                  className="w-full"
                  onClick={() => {
                    setShowCongrats(false);
                    router.push(`/lesson/${lesson_id}/${nextModule.module_id}/view`);
                  }}
                >
                  Next module
                </Button>
              ) : relatedQuiz ? (
                <Button asChild className="w-full">
                  <Link href={`/quiz/${relatedQuiz.id}/view`}>
                    Try the quiz
                    <span className="font-normal">{relatedQuiz.name}</span>
                  </Link>
                </Button>
              ) : null}
              <Button
                variant="outline"
                className="w-full"
                onClick={() => router.push(`/lesson/${lesson_id}`)}
              >
                Back to the lesson
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </article>
    </main>
  );
}
