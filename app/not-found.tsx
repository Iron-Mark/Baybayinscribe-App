import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] w-full max-w-lg flex-col justify-center gap-4 px-5 py-12 text-blue-200">
      <h1 className="text-2xl font-semibold">This page is not in BaybayInscribe</h1>
      <p className="text-sm leading-6 text-blue-300">
        That address does not match a lesson, a quiz, or a tool. The lessons are the place to keep reading Baybayin.
      </p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button asChild>
          <Link href="/learn">Open the lessons</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/quiz/all">Open the quizzes</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Back to the start</Link>
        </Button>
      </div>
    </main>
  );
}
