import React from "react";
import { cn } from "@/lib/utils";
import { SectionNavigation } from "./Home.Sect.Navigation";
import { SkeletonCard } from "./cards/SkeletonCard";
import { NoContentCard } from "./cards/NoContentCard";

interface ContentSectionProps<
  T extends { id?: string; metadata?: { quiz_id: string } }
> {
  title: string;
  seeMoreHref: string;
  isLoading: boolean;
  items: T[] | undefined;
  renderItem: (item: T) => React.ReactNode;
  emptyMessage: string;
  className?: string;
}

export function ContentSection<
  T extends { id?: string; metadata?: { quiz_id: string } }
>({
  title,
  seeMoreHref,
  isLoading,
  items,
  renderItem,
  emptyMessage,
  className,
}: ContentSectionProps<T>) {
  return (
    <section className={cn("mb-8 w-full", className)}>
      <SectionNavigation title={title} seeMoreHref={seeMoreHref} />
      <div className="w-full cardrow:overflow-x-auto">
        <div
          className={cn(
            "flex flex-col gap-4",
            "cardrow:flex-row cardrow:gap-x-6 cardrow:space-x-4 cardrow:space-y-0 cardrow:pb-2 cardrow:pt-4"
          )}
        >
          {isLoading ? (
            <>
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </>
          ) : (
            <>
              {items && items.length > 0 ? (
                <>
                  {items.map((item) => {
                    const key =
                      item.id ||
                      item.metadata?.quiz_id ||
                      Math.random().toString();
                    return <div key={key}>{renderItem(item)}</div>;
                  })}
                </>
              ) : (
                <NoContentCard
                  type={
                    title.toLowerCase().includes("lesson") ? "lesson" : "quiz"
                  }
                  ariaLabel={emptyMessage}
                />
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
