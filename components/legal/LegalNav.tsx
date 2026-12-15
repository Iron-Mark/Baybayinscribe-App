import Link from "next/link";

export function LegalNav() {
  return (
    <nav
      aria-label="Course pages"
      className="mb-6 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-blue-200"
    >
      <Link className="inline-flex min-h-11 items-center underline" href="/learn">
        Open the lessons
      </Link>
      <Link className="inline-flex min-h-11 items-center underline" href="/faq">
        FAQ
      </Link>
      <Link className="inline-flex min-h-11 items-center underline" href="/">
        Back to the start
      </Link>
      <Link className="inline-flex min-h-11 items-center underline" href="/tos">
        Terms
      </Link>
      <Link className="inline-flex min-h-11 items-center underline" href="/privacypolicy">
        Privacy
      </Link>
      <Link className="inline-flex min-h-11 items-center underline" href="/datadeletion">
        Data deletion
      </Link>
    </nav>
  );
}
