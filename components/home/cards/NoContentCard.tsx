import React from "react";
import { Frown } from "lucide-react";

const CARD_STYLES = {
  container: "w-full flex-shrink-0",
  card: "flex min-h-44 flex-col items-center justify-center rounded-md border border-blue-400 bg-neutral-white px-8 py-6 sm:min-h-52",
  icon: {
    wrapper: "mb-2",
    base: "h-10 w-10 text-blue-300 sm:h-12 sm:w-12",
  },
  title: "mb-1 text-center text-lg font-semibold text-blue-200 sm:text-xl",
  description:
    "max-w-xs text-center text-sm leading-6 text-blue-300 sm:max-w-sm sm:text-base",
} as const;

const MESSAGES = {
  lesson: {
    title: "No lessons are in the course",
    description: "Published lessons are listed here.",
  },
  quiz: {
    title: "No quizzes are in the course",
    description: "Published quizzes are listed here.",
  },
} as const;

interface NoContentCardProps {
  /** Type of content (lesson or quiz) */
  type: "lesson" | "quiz";
  /** Optional aria-label for the card. If not provided, will use the default title */
  ariaLabel?: string;
}

export function NoContentCard({ type, ariaLabel }: NoContentCardProps) {
  const content = MESSAGES[type];
  const cardId = `no-content-${type}`;

  return (
    <section
      className={CARD_STYLES.container}
      aria-label={ariaLabel || content.title}
      role="status"
      id={cardId}
    >
      <div className={CARD_STYLES.card} aria-live="polite">
        <div className={CARD_STYLES.icon.wrapper}>
          <Frown
            className={CARD_STYLES.icon.base}
            aria-hidden="true"
            role="presentation"
          />
        </div>
        <h2 className={CARD_STYLES.title}>{content.title}</h2>
        <p className={CARD_STYLES.description}>{content.description}</p>
      </div>
    </section>
  );
}
