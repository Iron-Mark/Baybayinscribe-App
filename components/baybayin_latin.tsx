import React from "react";
import Link from "next/link";
import { describeReading, lessonsForReadings } from "@/lib/recognition-reading";

type BaybayinLatinProps = {
  characters: string[];
};

const BaybayinLatin: React.FC<BaybayinLatinProps> = ({ characters }) => {
  const lessons = lessonsForReadings(characters);
  return (
    <span className="inline-flex flex-col items-start gap-3">
      <span className="inline-flex flex-wrap items-end gap-3">
        {characters.map((character, index) => {
          const reading = describeReading(character);
          return (
            <span key={`${character}-${index}`} className="inline-flex flex-col items-center text-center">
              <span className="script text-3xl leading-none text-blue-200">{reading.glyphs}</span>
              <span className="mt-1 font-sans text-sm text-blue-300">{reading.spoken}</span>
            </span>
          );
        })}
      </span>
      {lessons.map((lesson) => (
        <Link
          key={lesson.id}
          href={`/lesson/${lesson.id}`}
          className="inline-flex min-h-11 max-w-full flex-wrap items-center gap-x-1 text-sm text-blue-200 underline"
        >
          <span>Open the lesson</span>
          <span className="font-normal">{lesson.name}</span>
        </Link>
      ))}
    </span>
  );
};

export default BaybayinLatin;
