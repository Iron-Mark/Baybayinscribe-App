import React from "react";
import Link from "next/link";
import Image from "next/image";
import { cn } from "@/lib/utils";
import {
  Card,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { BookText, ChevronRight, Clock } from "lucide-react";

const CARD_STYLES = {
  container: "transition-all duration-500",
  disabled: "cursor-not-allowed pointer-events-auto",
  card: {
    base: "relative pr-4 cardrow:pr-0 mb-6 cardrow:mb-0 w-full flex-1 flex flex-row items-center overflow-hidden group",
    size: "cardrow:min-h-[459px] cardrow:min-w-[300px] cardrow:flex-col cardrow:items-stretch",
    animation: "transition-colors duration-200 hover:border-blue-300",
    disabled:
      "opacity-75 hover:translate-y-0 active:translate-y-0 active:shadow-none active:scale-100",
  },
  content:
    "relative flex min-w-0 flex-1 flex-col items-stretch gap-3 ps-4 cardrow:flex-1 cardrow:gap-y-6 cardrow:px-4",
  imageContainer:
    "relative h-24 w-full shrink-0 overflow-hidden bg-blue-900 cardrow:h-[200px]",
  iconContainer: "w-fit h-fit sm:w-12 sm:h-12 flex items-center justify-center",
  comingSoon: {
    container: "flex flex-col items-center justify-center gap-1",
    icon: "text-blue-400 w-9 h-9",
    text: "text-xs text-blue-400 font-medium sr-only",
  },
  title: {
    base: "font-semibold text-xl group-hover:text-blue-300 group-hover:font-bold group-hover:transition-all group-hover:duration-500",
    disabled: "group-hover:text-inherit group-hover:font-semibold",
    clamp: "line-clamp-1",
  },
  description: "text-base leading-6 text-blue-100 mt-1.5 line-clamp-4 sm:mt-0",
  button: {
    container: "cardrow:mx-4 cardrow:mb-4",
    base: "w-fit h-11 text-center rounded-lg font-medium text-blue-900",
    size: "cardrow:w-full cardrow:h-11 px-3 cardrow:py-2 ml-2 cardrow:ml-0",
    disabled: "cardrow:bg-blue-800 text-blue-100 cursor-not-allowed",
    enabled: "bg-transparent cardrow:bg-blue-300 cardrow:hover:bg-blue-200",
    chevron: {
      base: "text-blue-300 cardrow:hidden -ml-4",
      disabled: "opacity-50",
    },
  },
} as const;

interface NavCardProps {
  title: string;
  description: string;
  href: string;
  buttonText?: string;
  image?: string;
  isComingSoon?: boolean;
  clampTitle?: boolean;
  className?: string;
}

export function HomeCard({
  title,
  description,
  href,
  buttonText = "Start Learning",
  image,
  isComingSoon = false,
  clampTitle = false,
  className,
}: NavCardProps) {
  const cardId = `home-card-${title.toLowerCase().replace(/\s+/g, "-")}`;
  const buttonId = `${cardId}-button`;

  return (
    <Link
      href={isComingSoon ? "#" : href}
      className={cn(
        CARD_STYLES.container,
        isComingSoon && CARD_STYLES.disabled
      )}
      tabIndex={isComingSoon ? -1 : 0}
      aria-disabled={isComingSoon}
      aria-label={`${title} - ${description}`}
      id={cardId}
    >
      <Card
        className={cn(
          CARD_STYLES.card.base,
          CARD_STYLES.card.size,
          CARD_STYLES.card.animation,
          isComingSoon && CARD_STYLES.card.disabled,
          className
        )}
      >
        <CardContent className={CARD_STYLES.content}>
          <div className={CARD_STYLES.imageContainer}>
            {image ? (
              <div className="relative size-full">
                <Image
                  src={image}
                  alt=""
                  className="object-contain"
                  fill
                  sizes="(max-width: 639px) 100vw, 300px"
                />
              </div>
            ) : (
              <div className={CARD_STYLES.iconContainer}>
                {isComingSoon ? (
                  <div className={CARD_STYLES.comingSoon.container}>
                    <Clock
                      className={CARD_STYLES.comingSoon.icon}
                      aria-hidden="true"
                      strokeWidth={1.5}
                    />
                    <span className={CARD_STYLES.comingSoon.text}>
                      Coming Soon
                    </span>
                  </div>
                ) : (
                  <BookText
                    className={CARD_STYLES.comingSoon.icon}
                    aria-hidden="true"
                    strokeWidth={1.5}
                  />
                )}
              </div>
            )}
          </div>
          <div className="min-w-0 cardrow:min-w-auto">
            <CardTitle
              className={cn(
                CARD_STYLES.title.base,
                isComingSoon && CARD_STYLES.title.disabled,
                clampTitle && CARD_STYLES.title.clamp
              )}
            >
              {title}
            </CardTitle>
            <CardDescription className={CARD_STYLES.description}>
              {description}
            </CardDescription>
            <span className="mt-2 text-sm font-medium text-blue-200 cardrow:hidden">
              {isComingSoon ? "Coming Soon" : buttonText}
            </span>
          </div>
        </CardContent>
        <div className={CARD_STYLES.button.container}>
          <div
            className={cn(
              CARD_STYLES.button.base,
              CARD_STYLES.button.size,
              isComingSoon
                ? CARD_STYLES.button.disabled
                : CARD_STYLES.button.enabled
            )}
            id={buttonId}
          >
            <div className="flex items-center justify-center gap-2">
              <span className="hidden cardrow:inline">
                {isComingSoon ? "Coming Soon" : buttonText}
              </span>
              <ChevronRight
                className={cn(
                  CARD_STYLES.button.chevron.base,
                  isComingSoon && CARD_STYLES.button.chevron.disabled
                )}
                size={46}
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}

export function ComingSoonCard(props: Omit<NavCardProps, "isComingSoon">) {
  return <HomeCard {...props} isComingSoon={true} />;
}
