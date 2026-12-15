import Link from "next/link";
import type { QuizReviewItem } from "@/lib/quiz/review";

export function QuizReviewList({ items }: { items: QuizReviewItem[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => (
        <li key={item.id} className="border border-blue-400 px-3 py-3">
          <p className="script text-sm font-medium">{item.question}</p>
          <p className="mt-2 text-sm">
            Your answer: <span className="script">{item.yourAnswer}</span>
          </p>
          <p className="mt-1 text-sm">
            Correct answer: <span className="script text-base">{item.correctAnswer}</span>
          </p>
          {item.lessonId ? (
            <Link
              href={`/lesson/${item.lessonId}`}
              className="mt-2 inline-flex min-h-11 max-w-full flex-wrap items-center gap-x-1 text-sm underline"
            >
              <span>Open the lesson</span>
              <span className="font-normal">{item.lessonName}</span>
            </Link>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
