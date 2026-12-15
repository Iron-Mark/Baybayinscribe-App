"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Facebook, Globe, Linkedin } from "lucide-react";
import { landingCopy, type LandingLang } from "@/components/landing/copy";
import { DemoTour } from "@/components/landing/DemoTour";
import { PhoneMock } from "@/components/landing/PhoneMock";

const CONTACT_EMAIL = "gilasbaybayinscribe@gmail.com";
const FACEBOOK_URL = "https://www.facebook.com/baybayinscribe";
const LINKEDIN_URL = "https://www.linkedin.com/company/baybayinscribe";
const CASE_STUDY_URL = "https://www.marksiazon.dev/projects/baybayinscribe";
const socialLink =
  "flex size-10 items-center justify-center rounded-full border border-[#E7ECFE] text-[#E7ECFE] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B2C6FF]";
const frame = "mx-auto w-full max-w-6xl px-5 min-[840px]:px-8";

function LanguageToggle({
  lang,
  onChange,
}: {
  lang: LandingLang;
  onChange: (lang: LandingLang) => void;
}) {
  const filipino = lang === "tl";
  return (
    <button
      type="button"
      onClick={() => onChange(filipino ? "en" : "tl")}
      aria-label={filipino ? "Wika: Filipino. Palitan ang wika." : "Language: English. Switch language."}
      className="inline-flex min-h-11 min-w-11 items-center justify-center"
    >
      <span className="inline-flex items-center gap-1 rounded-[6px] bg-[#B2C6FF] px-1.5 py-1 text-xs font-medium text-[#162969] min-[1280px]:gap-2 min-[1280px]:px-3 min-[1280px]:py-2 min-[1280px]:text-base">
        <Image src="/landing/lang-flag.png" alt="" width={12} height={12} className="size-3 rounded-[2px] object-cover min-[1280px]:size-5" />
        {filipino ? "PH" : "EN"}
        <Image src="/landing/lang-chevron.svg" alt="" width={7} height={5} className="h-[5px] w-[7px] min-[1280px]:h-2 min-[1280px]:w-3" />
      </span>
    </button>
  );
}

function FeatureCard({ feature }: { feature: (typeof landingCopy)["tl"]["featuresList"][number] }) {
  return (
    <Link
      href={feature.href}
      data-card
      className="flex w-full flex-col items-center rounded-xl border border-[#D3DDFD] bg-[#E7ECFE] px-3 py-2.5 text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#162969]"
    >
      <h3 className="text-2xl font-bold text-[#162969]">{feature.title}</h3>
      <div className="mt-1 w-[12.25rem]">
        <PhoneMock src={feature.image} alt="" sizes="196px" />
      </div>
      <p className="mt-3 text-sm text-[#626784]">{feature.caption}</p>
      <ul className="mt-3 list-disc pl-5 text-left text-base text-[#0E1425]">
        {feature.points.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </Link>
  );
}

function FeatureRow({ copy }: { copy: (typeof landingCopy)["tl"] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  function measure() {
    const node = scroller.current;
    if (!node) return;
    setEdges({
      start: node.scrollLeft <= 4,
      end: node.scrollLeft + node.clientWidth >= node.scrollWidth - 4,
    });
  }

  useEffect(() => {
    measure();
    const node = scroller.current;
    node?.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      node?.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  function move(direction: number) {
    const node = scroller.current;
    const card = node?.querySelector("[data-card]");
    if (!node || !(card instanceof HTMLElement)) return;
    node.scrollBy({ left: direction * node.clientWidth, behavior: "smooth" });
  }

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Previous feature"
        disabled={edges.start}
        onClick={() => move(-1)}
        className="absolute top-1/2 left-1 z-10 flex size-11 -translate-y-1/2 items-center justify-center disabled:opacity-30 min-[960px]:hidden"
      >
        <Image src="/landing/card-chevron.svg" alt="" width={30} height={30} className="size-[30px]" />
      </button>
      <div
        ref={scroller}
        className="flex snap-x snap-mandatory overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] min-[960px]:grid min-[960px]:grid-cols-3 min-[960px]:gap-8 min-[960px]:overflow-visible [&::-webkit-scrollbar]:hidden"
      >
        {copy.featuresList.map((feature) => (
          <div key={feature.href} className="flex w-full min-w-full shrink-0 snap-center min-[960px]:min-w-0">
            <FeatureCard feature={feature} />
          </div>
        ))}
      </div>
      <button
        type="button"
        aria-label="Next feature"
        disabled={edges.end}
        onClick={() => move(1)}
        className="absolute top-1/2 right-1 z-10 flex size-11 -translate-y-1/2 items-center justify-center disabled:opacity-30 min-[960px]:hidden"
      >
        <Image src="/landing/card-chevron.svg" alt="" width={30} height={30} className="size-[30px] -scale-x-100" />
      </button>
    </div>
  );
}

const LANDING_LANG_KEY = "baybayinscribe.landing-lang";

export function LandingPage() {
  const [lang, setLang] = useState<LandingLang>("tl");
  const copy = landingCopy[lang];

  useEffect(() => {
    const stored = localStorage.getItem(LANDING_LANG_KEY);
    if (stored === "en" || stored === "tl") setLang(stored);
  }, []);

  function changeLang(next: LandingLang) {
    setLang(next);
    localStorage.setItem(LANDING_LANG_KEY, next);
  }

  return (
    <div lang={lang === "tl" ? "tl" : "en"} className="overflow-x-hidden bg-[#E7ECFE] text-[#122254]">
      <header className={`${frame} flex items-center justify-between gap-3 py-3`}>
        <Link href="/" className="flex min-w-0 items-center gap-2">
          <Image
            src="/landing/logo.png"
            alt=""
            width={602}
            height={602}
            className="h-8 w-8 shrink-0 rounded-md object-cover shadow-[0px_1px_1px_#00000040]"
          />
          <span className="truncate text-[clamp(0.75rem,2vw,1rem)] font-semibold text-[#576EB6]">
            BaybayInscribe
          </span>
        </Link>
        <Link
          href="/learn"
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-[12.5px] border border-[#576EB6] px-3 text-[clamp(0.7rem,1.6vw,0.875rem)] font-medium text-[#576EB6]"
        >
          {copy.start}
        </Link>
      </header>

      <section className="relative">
        <div className={`${frame} grid items-center gap-6 pb-6 min-[840px]:grid-cols-2 min-[840px]:items-start min-[840px]:pb-8`}>
        <Image
          src="/landing/blob.svg"
          alt=""
          width={572}
          height={512}
          className="pointer-events-none absolute top-[18%] -right-[20%] -z-10 w-[min(42rem,140%)] max-w-none opacity-80 min-[840px]:top-0 min-[840px]:-right-[10%]"
        />
        <div className="mx-auto flex w-full flex-col items-center text-center min-[840px]:mx-0 min-[840px]:items-start min-[840px]:text-left">
          <p className="font-baybayin text-[2.875rem] leading-[0.7] tracking-[0.8px] text-[#3F5187] min-[1280px]:text-[3.25rem]">
            ᜋᜆᜓᜆᜓ
          </p>
          <p className="mt-2.5 text-sm font-semibold tracking-[-0.14px] text-[#162969]/50">ma . tu . to</p>
          <h1 className="mt-3 w-full text-xl font-bold leading-tight text-[#576EB6] min-[840px]:text-[2.5rem]">
            {copy.headline.replace("\n", " ")}
          </h1>
          <p className="mt-3 w-full text-xs leading-normal text-[#122254] min-[840px]:text-lg min-[840px]:leading-relaxed min-[840px]:opacity-80">
            {copy.body}
          </p>
          <Link
            href="/learn"
            className="mt-6 inline-flex min-h-12 w-40 items-center justify-center rounded-[12.5px] bg-[#355CD4] px-4 py-2 text-center text-sm leading-normal font-medium whitespace-pre-line text-[#E7ECFE] shadow-[0px_5px_45px_4px_#1300e566]"
          >
            {copy.heroCta}
          </Link>
          <div className="mt-5 hidden min-[840px]:block">
            <LanguageToggle lang={lang} onChange={changeLang} />
          </div>
        </div>

        <div className="relative mx-auto aspect-[273/297] w-full min-[840px]:mx-0 min-[840px]:w-full">
          <Image
            src="/landing/curve.svg"
            alt=""
            width={88}
            height={131}
            className="pointer-events-none absolute top-[14%] left-[42%] h-auto w-[36%] -translate-x-1/2 -translate-y-1/2 rotate-[104deg] min-[840px]:top-[78%] min-[840px]:left-[-8%] min-[840px]:w-[22%] min-[840px]:rotate-[89deg]"
          />
          <Image
            src="/landing/bird.png"
            alt=""
            width={1536}
            height={2048}
            sizes="(min-width: 840px) 200px, 140px"
            className="pointer-events-none absolute top-[62%] left-[30%] z-10 h-auto w-[38%] -translate-x-1/2 -translate-y-1/2 -rotate-[35deg] min-[840px]:top-[70%] min-[840px]:left-[28%] min-[840px]:w-[32%]"
          />
          <Link
            href="/learn"
            className="absolute top-1/2 left-[66%] z-20 block w-[42%] -translate-x-1/2 -translate-y-1/2 rotate-[20deg] drop-shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#162969]"
          >
            <PhoneMock
              src="/landing/screens/learn.png"
              alt={lang === "tl" ? "Mga aralin ng BaybayInscribe sa telepono" : "BaybayInscribe lessons on a phone"}
              sizes="(min-width: 840px) 280px, 180px"
              priority
              className="w-full"
            />
          </Link>
          <div className="absolute bottom-1 left-0 z-30 min-[840px]:hidden">
            <LanguageToggle lang={lang} onChange={changeLang} />
          </div>
        </div>
        </div>
      </section>

      <section id="features" className="scroll-mt-6 bg-gradient-to-b from-[#7C8EC6] from-[26%] to-[#576EB6] py-6">
        <div className={frame}>
          <FeatureRow copy={copy} />
        </div>
      </section>

      <section
        id="demonstration"
        className="relative scroll-mt-6 overflow-hidden bg-gradient-to-b from-[#576EB6] to-[#263150] py-6"
      >
        <Image
          src="/landing/wave-a.png"
          alt=""
          width={1511}
          height={1429}
          className="pointer-events-none absolute -top-16 -left-24 w-[min(40rem,120%)] max-w-none -rotate-12 opacity-80"
        />
        <Image
          src="/landing/wave-b.png"
          alt=""
          width={3791}
          height={2845}
          className="pointer-events-none absolute top-0 -right-10 w-[min(46rem,130%)] max-w-none opacity-70"
        />
        <div className={`${frame} relative`}>
        <h2 className="text-center text-2xl text-[#E7ECFE]">{copy.demoTitle}</h2>
        <DemoTour
          lang={lang}
          playLabel={copy.play}
          pauseLabel={copy.pause}
          openLabel={copy.openScreen}
          tryApp={copy.tryApp}
          demoBody={copy.demoBody}
        />
        </div>
      </section>

      <section id="download" className="scroll-mt-6 bg-[#D3DDFD] py-8 text-center">
        <div className={frame}>
        <div className="relative mx-auto h-36 w-[17rem] max-w-full">
          <p aria-hidden="true" className="font-baybayin absolute inset-x-0 top-0 text-center text-[8rem] leading-[0.7] tracking-[0.8px] text-[#3F5187]/50 uppercase">
            HI
          </p>
          <Image
            src="/landing/mascot.png"
            alt=""
            width={1536}
            height={2048}
            sizes="140px"
            className="absolute top-6 left-1/2 z-10 w-[min(7rem,28vw)] -translate-x-1/2"
          />
        </div>
        <h2 className="mt-4 text-[clamp(1.15rem,2.4vw,1.5rem)] font-medium text-[#0E1425]">{copy.installTitle}</h2>
        <p className="mx-auto mt-2 max-w-md text-base text-pretty text-[#0E1425]">
          {copy.installLead}
          <br />
          {copy.installDetail}
        </p>
        <div className="mt-6 grid w-full gap-4 min-[840px]:grid-cols-2 min-[840px]:gap-8">
          <div>
            <Link
              href="/learn"
              className="flex h-[50px] items-center justify-center gap-2 rounded-[10px] border border-[#626784] bg-[#E7ECFE] px-4 text-base text-[#122254] shadow-[3px_3px_2.5px_#00000040]"
            >
              <Image src="/landing/android.svg" alt="" width={21} height={13} className="h-[13px] w-[21px]" />
              {copy.downloadAndroid}
            </Link>
            <p className="mt-1 text-sm text-[#0E1425]/90">{copy.opensInBrowser}</p>
          </div>
          <div>
            <Link
              href="/learn"
              className="flex h-[50px] items-center justify-center gap-2 rounded-[10px] border border-[#626784] bg-[#E7ECFE] px-4 text-base text-[#122254] shadow-[3px_3px_2.5px_#00000040]"
            >
              <Image src="/landing/ios.svg" alt="" width={19} height={22} className="h-[22px] w-[18px]" />
              {copy.downloadIos}
            </Link>
            <p className="mt-1 text-sm text-[#0E1425]/90">{copy.opensInBrowser}</p>
          </div>
        </div>
        <Link href="/learn" className="mt-6 inline-flex min-h-11 items-center text-xs text-[#0E1425]/80 underline">
          {copy.early}
        </Link>
        <div className="mt-8 flex items-center justify-center gap-3">
          <Image
            src="/landing/logo.png"
            alt=""
            width={602}
            height={602}
            className="h-12 w-12 rounded-[10px] object-cover shadow-[0px_2px_2px_#00000040]"
          />
          <p className="text-2xl font-bold text-[#3F5187]">BaybayInscribe</p>
        </div>
        </div>
      </section>

      <footer className="relative overflow-hidden bg-[#122254] pt-8 pb-6 text-[#E7ECFE]">
        <div className={frame}>
        <div className="grid gap-8 min-[840px]:grid-cols-2">
          <nav aria-label={copy.quickLinks}>
            <h2 className="text-2xl text-[#B2C6FF]">{copy.quickLinks}</h2>
            <ul className="mt-3 text-base">
              <li><Link className="inline-flex py-1.5" href="/">{copy.home}</Link></li>
              <li><Link className="inline-flex py-1.5" href="#features">{copy.features}</Link></li>
              <li><Link className="inline-flex py-1.5" href="#demonstration">{copy.demonstration}</Link></li>
              <li><Link className="inline-flex py-1.5" href="#download">{copy.download}</Link></li>
              <li><Link className="inline-flex py-1.5" href="/faq">{copy.faq}</Link></li>
            </ul>
          </nav>
          <nav aria-label={copy.legal}>
            <h2 className="text-2xl text-[#B2C6FF]">{copy.legal}</h2>
            <ul className="mt-3 text-base">
              <li><Link className="inline-flex py-1.5" href="/tos">{copy.terms}</Link></li>
              <li><Link className="inline-flex py-1.5" href="/privacypolicy">{copy.privacy}</Link></li>
              <li>
                <a className="inline-flex py-1.5 break-all" href={`mailto:${CONTACT_EMAIL}`}>
                  Email: {CONTACT_EMAIL}
                </a>
              </li>
            </ul>
          </nav>
        </div>
        <nav aria-label="Social" className="mt-8 flex justify-center gap-4">
          <a className={socialLink} href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label="Facebook">
            <Facebook className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </a>
          <a className={socialLink} href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
            <Linkedin className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </a>
          <a className={socialLink} href={CASE_STUDY_URL} target="_blank" rel="noopener noreferrer" aria-label="BaybayInscribe case study">
            <Globe className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </a>
        </nav>
        <p className="mt-8 text-center text-xs">© 2026 BaybayInscribe - All Rights Reserved</p>
        <div className="relative mt-4 h-[clamp(7rem,22vw,10rem)]">
          <Image src="/landing/plant-b.png" alt="" width={148} height={198} className="absolute bottom-0 left-0 w-[min(7rem,22vw)] -rotate-12" />
          <Image src="/landing/plant-a.png" alt="" width={167} height={223} className="absolute right-0 bottom-0 w-[min(8rem,24vw)]" />
          <Image
            src="/landing/logo.png"
            alt="BaybayInscribe"
            width={602}
            height={602}
            className="absolute bottom-4 left-1/2 h-12 w-12 -translate-x-1/2 rounded-[20px] object-cover shadow-[0px_2px_2px_#00000040]"
          />
        </div>
        </div>
      </footer>
    </div>
  );
}
