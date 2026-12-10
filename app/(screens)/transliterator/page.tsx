"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import {
  InputContainer,
  SwitchButton,
  TransliteratorHeader,
} from "./components";
import baybayifyWord, {
  baybayinToLatin,
  baybayinUnicodeToEncoded,
  latinToBaybayinUnicode,
} from "@/lib/baybayify";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import Image from "next/image";
import { translateForScript } from "@/lib/translate-public";
import { useSearchParams } from "next/navigation";

function TransliterationContent() {
  const [latinText, setLatinText] = useState("");
  const [baybayinText, setBaybayinText] = useState(baybayifyWord(""));
  const [switchOrder, setSwitchOrder] = useState(false);
  const [latinLang, setLatinLang] = useState("filipino");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [gloss, setGloss] = useState("");

  const params = useSearchParams();
  const latinRef = useRef(latinText);
  const baybayinRef = useRef(baybayinText);
  const langRef = useRef(latinLang);
  const orderRef = useRef(switchOrder);
  const appliedLanguage = useRef(false);
  latinRef.current = latinText;
  baybayinRef.current = baybayinText;
  langRef.current = latinLang;
  orderRef.current = switchOrder;

  useEffect(() => {
    const incoming = params.get("s")?.trim() || "";
    if (!incoming) return;
    setNotice("");
    setGloss("");
    setLoading(false);
    setLatinText(incoming);
    if (langRef.current !== "english" && !orderRef.current) {
      setBaybayinText(baybayifyWord(incoming));
    }
  }, [params]);

  useEffect(() => {
    if (!appliedLanguage.current) {
      appliedLanguage.current = true;
      return;
    }
    if (latinLang !== "filipino") return;
    setNotice("");
    setGloss("");
    setLoading(false);
    const script = baybayinRef.current.trim();
    if (script) {
      setLatinText(baybayinToLatin(script));
      return;
    }
    setLatinText("");
    setBaybayinText("");
  }, [latinLang]);

  useEffect(() => {
    if (latinLang !== "english" || switchOrder) return;
    const source = latinText.trim();
    if (!source) {
      setBaybayinText("");
      setNotice("");
      setGloss("");
      setLoading(false);
      return;
    }
    setGloss("");
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      setNotice("");
      setBaybayinText("");
      try {
        const result = await translateForScript(source, "en-tl");
        if (cancelled || latinRef.current.trim() !== source) return;
        if (!result.ok) {
          setBaybayinText("");
          setNotice(result.text);
          return;
        }
        setBaybayinText(baybayifyWord(result.text));
        setGloss(result.text);
      } catch {
        if (!cancelled) setNotice("Translation is not available right now.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 1000);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [latinText, latinLang, switchOrder]);

  useEffect(() => {
    if (latinLang !== "english" || !switchOrder) return;
    const encoded = baybayinText.trim();
    if (!encoded) {
      setLatinText("");
      setNotice("");
      setGloss("");
      setLoading(false);
      return;
    }
    const source = baybayinToLatin(encoded);
    if (!source.trim()) {
      setLoading(false);
      return;
    }
    setGloss("");
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      setNotice("");
      setLatinText("");
      try {
        const result = await translateForScript(source, "tl-en");
        if (cancelled || baybayinRef.current.trim() !== encoded) return;
        if (!result.ok) {
          setNotice(result.text);
          return;
        }
        setLatinText(result.text);
      } catch {
        if (!cancelled) setNotice("Translation is not available right now.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 1000);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [baybayinText, latinLang, switchOrder]);

  const handleLatinChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setLatinText(value);
    if (latinLang !== "english") {
      setBaybayinText(value === "" ? "" : baybayifyWord(value));
    }
    // If english, effect will handle translation
  };

  const handleBaybayinChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = baybayinUnicodeToEncoded(e.target.value);
    setBaybayinText(value);
    if (latinLang !== "english") {
      setLatinText(value === "" ? "" : baybayinToLatin(value));
    }
    // If english, effect will handle translation
  };

  const latinInput = (
    <InputContainer
      title="Latin letters"
      value={latinText}
      onChange={handleLatinChange}
      placeholder="Type a word"
      headerRight={
        <Select
          value={latinLang}
          onValueChange={setLatinLang}
        >
          <SelectTrigger className="w-fit min-w-[9rem] shrink-0 whitespace-nowrap min-h-11 bg-blue-900 text-blue-200 border-blue-400 focus-visible:ring-blue-200">
            <SelectValue placeholder="Language" />
          </SelectTrigger>
          <SelectContent className="bg-neutral-white text-blue-200 border-blue-400">
            <SelectItem
              className="min-h-11 hover:bg-blue-800 hover:text-blue-200 focus:bg-blue-800 focus:text-blue-200 flex items-center gap-2"
              value="filipino"
            >
              <Image
                src="/images/flag-ph.webp"
                alt="Philippines flag"
                width={20}
                height={20}
              />
              Filipino
            </SelectItem>
            <SelectItem
              className="min-h-11 hover:bg-blue-800 hover:text-blue-200 focus:bg-blue-800 focus:text-blue-200 flex items-center gap-2"
              value="english"
            >
              <Image
                src="/images/flag-us.webp"
                alt="US flag"
                width={20}
                height={20}
              />
              English
            </SelectItem>
          </SelectContent>
        </Select>
      }
    />
  );

  const baybayinInput = (
    <InputContainer
      title="Baybayin"
      value={latinToBaybayinUnicode(baybayinText)}
      onChange={handleBaybayinChange}
      placeholder="Type Baybayin"
      className="font-['Noto_Sans_Tagalog'] text-xl sm:text-2xl md:text-3xl lg:text-4xl"
    />
  );

  const status = notice
    ? notice
    : loading
      ? switchOrder
        ? "Translating into English…"
        : "Translating into Tagalog…"
      : gloss && latinLang === "english" && !switchOrder
        ? `Tagalog: ${gloss}`
        : "";

  const switchBtn = (
    <SwitchButton
      onClick={() => setSwitchOrder(!switchOrder)}
      currentOrder={switchOrder}
    />
  );

  return (
    <main className="flex flex-col items-center min-h-full font-sans">
      <TransliteratorHeader />

      <section className="w-full max-w-8xl px-2 sm:px-4 md:px-6 lg:px-8">
        <div className="mb-2 flex land:!hidden md:hidden sm:mb-3 md:mb-4">
          <SwitchButton
            onClick={() => setSwitchOrder(!switchOrder)}
            isMobile
            currentOrder={switchOrder}
          />
        </div>

        <div className="relative flex flex-col items-center gap-2 land:flex-row sm:gap-3 md:flex-row md:gap-4">
          <div className="contents">{switchOrder ? baybayinInput : latinInput}</div>
          <div className="contents">{switchBtn}</div>
          <div className="contents">{switchOrder ? latinInput : baybayinInput}</div>
        </div>
        {status ? (
          <p className="mt-3 text-center text-sm text-blue-200" role="status">
            {status}
          </p>
        ) : null}
      </section>
    </main>
  );
}

export default function TransliterationScreen() {
  return (
    <Suspense
      fallback={
        <main className="flex flex-col items-center min-h-full font-sans">
          <TransliteratorHeader />
          <div className="flex items-center justify-center p-8">
            <span className="text-blue-200 text-sm animate-pulse">
              Loading...
            </span>
          </div>
        </main>
      }
    >
      <TransliterationContent />
    </Suspense>
  );
}
