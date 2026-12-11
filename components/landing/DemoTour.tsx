"use client";

import { useRef, useState, type UIEvent } from "react";
import { Pause } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { LandingLang } from "@/components/landing/copy";

const chapters = [
  {
    at: 0,
    src: "/landing/screens/learn.png",
    href: "/learn",
    label: { tl: "Mga aralin", en: "Lessons" },
  },
  {
    at: 5.1,
    src: "/landing/screens/lesson-overview.png",
    href: "/lesson/sample-baybayin-introduction",
    label: { tl: "Aralin", en: "A lesson" },
  },
  {
    at: 9.7,
    src: "/landing/screens/translate.png",
    href: "/transliterator?s=bata",
    label: { tl: "Transliterasyon", en: "Transliterator" },
  },
] as const;

function chapterAt(time: number) {
  let current = 0;
  chapters.forEach((item, index) => {
    if (time >= item.at) current = index;
  });
  return current;
}

export function DemoTour({
  lang,
  playLabel,
  pauseLabel,
  openLabel,
  tryApp,
  demoBody,
}: {
  lang: LandingLang;
  playLabel: string;
  pauseLabel: string;
  openLabel: string;
  tryApp: string;
  demoBody: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const heldChapter = useRef<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [chapter, setChapter] = useState(0);
  const screen = chapters[chapter];

  async function onPlay() {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused && !video.ended) {
      video.pause();
      return;
    }
    if (video.ended || video.currentTime >= (video.duration || 0) - 0.05) {
      show(0);
    }
    try {
      await video.play();
    } catch {
      setPlaying(false);
    }
  }

  function show(index: number) {
    const next = Math.min(chapters.length - 1, Math.max(0, index));
    const video = videoRef.current;
    const target = chapters[next].at;
    heldChapter.current = next;
    if (video) {
      const release = () => {
        if (heldChapter.current === next) heldChapter.current = null;
      };
      if (Number.isFinite(video.duration) && Math.abs(video.currentTime - target) < 0.2) {
        release();
      } else {
        video.addEventListener("seeked", release, { once: true });
        if (video.readyState >= 1) video.currentTime = target;
        else video.addEventListener("loadedmetadata", () => { video.currentTime = target; }, { once: true });
      }
    }
    setChapter(next);
    const scroller = scrollerRef.current;
    if (scroller) {
      scroller.scrollTo({ left: next * scroller.clientWidth, behavior: "smooth" });
    }
  }

  function onScroll(event: UIEvent<HTMLDivElement>) {
    const node = event.currentTarget;
    const width = node.clientWidth || 1;
    const next = Math.min(chapters.length - 1, Math.max(0, Math.round(node.scrollLeft / width)));
    if (heldChapter.current != null) {
      if (next === heldChapter.current) heldChapter.current = null;
      return;
    }
    if (next === chapter) return;
    const video = videoRef.current;
    if (video && video.readyState >= 1) video.currentTime = chapters[next].at;
    setChapter(next);
  }

  function onFull() {
    const node = screenRef.current;
    if (!node) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void node.requestFullscreen?.();
  }

  return (
    <div className="relative mt-4 w-full">
      <div className="overflow-hidden rounded-xl bg-[#122254] shadow-[0px_4px_4px_#00000040]">
        <div ref={screenRef} className="relative h-64 bg-[#D1D3E1] min-[840px]:h-[18.75rem]">
          <div
            ref={scrollerRef}
            className="flex h-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="region"
            aria-roledescription="carousel"
            aria-label={lang === "tl" ? "Mga screen ng BaybayInscribe" : "BaybayInscribe screens"}
            onScroll={onScroll}
          >
            {chapters.map((item) => (
              <div key={item.href} className="relative h-full w-full min-w-full shrink-0 snap-center">
                <div className="absolute inset-x-3 top-2 bottom-16">
                  <Image src={item.src} alt="" fill sizes="(min-width: 840px) 560px, 280px" draggable={false} className="pointer-events-none object-contain object-top" />
                </div>
              </div>
            ))}
          </div>
          <video
            ref={videoRef}
            src="/landing/demo.mp4"
            playsInline
            preload="auto"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
            onTimeUpdate={(event) => {
              if (heldChapter.current != null || event.currentTarget.paused) return;
              const next = chapterAt(event.currentTarget.currentTime);
              const scroller = scrollerRef.current;
              if (scroller) {
                const width = scroller.clientWidth || 1;
                const visible = Math.round(scroller.scrollLeft / width);
                if (visible !== next) {
                  heldChapter.current = next;
                  scroller.scrollTo({ left: next * width, behavior: "smooth" });
                }
              }
              setChapter((current) => (current === next ? current : next));
            }}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
          />
          <button
            type="button"
            onClick={onFull}
            aria-label={lang === "tl" ? "Buong screen" : "Full screen"}
            className="absolute top-3 right-3 z-10 rounded-md bg-[#31384D] p-1"
          >
            <Image src="/landing/video-fullscreen.svg" alt="" width={12} height={12} className="size-3" />
          </button>
          <button
            type="button"
            onClick={onPlay}
            aria-pressed={playing}
            className="absolute bottom-3 left-4 z-10 inline-flex min-h-11 items-center gap-2"
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-[#31384D]">
              {playing ? (
                <Pause className="size-5 text-[#E7ECFE]" />
              ) : (
                <Image src="/landing/play.svg" alt="" width={24} height={24} className="size-6" />
              )}
            </span>
            <span className="text-sm font-medium text-[#31384D]">{playing ? pauseLabel : playLabel}</span>
          </button>
        </div>
        <div className="flex justify-center gap-1 px-4 pt-3">
          {chapters.map((item, itemIndex) => (
            <button
              key={item.href}
              type="button"
              aria-label={item.label[lang]}
              aria-current={itemIndex === chapter ? "true" : undefined}
              onClick={() => show(itemIndex)}
              className="flex size-11 items-center justify-center"
            >
              <span className={`block size-2.5 rounded-full ${itemIndex === chapter ? "bg-[#E7ECFE]" : "bg-[#E7ECFE]/40"}`} />
            </button>
          ))}
        </div>
        <div className="px-5 pb-5">
          <h3 className="text-xl font-medium text-[#E7ECFE]">{tryApp}</h3>
          <p className="mt-3 text-sm tracking-[-0.42px] text-[#D3DDFD]">{demoBody}</p>
          <Link href={screen.href} className="mt-3 inline-flex min-h-11 items-center text-sm text-[#B2C6FF] underline">
            {openLabel}
          </Link>
        </div>
      </div>
    </div>
  );
}
