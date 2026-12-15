import Link from "next/link";

const links = [
  { href: "/learn", label: "Course" },
  { href: "/lesson/all", label: "Lessons" },
  { href: "/quiz/all", label: "Quizzes" },
  { href: "/faq", label: "FAQ" },
  { href: "/transliterator", label: "Transliterate" },
  { href: "/ai/sketch", label: "Sketch" },
  { href: "/ai/vision", label: "Scanner" },
  { href: "/ai/chat", label: "Chat" },
] as const;

export function CourseNav({ omit, className = "" }: { omit?: string; className?: string }) {
  return (
    <nav aria-label="Course pages" className={`flex flex-wrap gap-x-4 gap-y-1 text-sm text-blue-200 ${className}`}>
      {links.filter((link) => link.href !== omit).map((link) => (
        <Link key={link.href} href={link.href} className="inline-flex min-h-11 items-center underline">
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
