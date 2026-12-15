"use client";
import React, { useState, useEffect, useRef } from "react";
import { useAiStore } from "@/app/store/store.ai";
import AppLogo from "@/public/images/BaybayInscribe-AppIcon.webp";
import { SendIcon, ChevronLeft } from "lucide-react";
import Markdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import Link from "next/link";
import remarkParse from "remark-parse";
import remarkBaybayin from "@/app/lib/remark-baybayin";
import Image from "next/image";
import { publicChatError } from "@/lib/ai/chat-guard";
import { lessonForChat } from "@/lib/recognition-reading";
import { CourseNav } from "@/components/course/CourseNav";

type ChatBubbleProps = {
  text: string;
  isUser: boolean;
  question?: string;
};

const ChatPageHeader = () => {
  const router = useRouter();
  return (
    <div className="sticky top-0 z-20 flex h-16 w-full items-center gap-3 border-b border-blue-400 bg-neutral-white px-3 sm:px-4">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => router.push("/learn")}
        aria-label="Back to the lessons"
      >
        <ChevronLeft />
      </Button>
      <div className="size-11 shrink-0 overflow-hidden rounded-md border border-blue-400">
        <Image
          src={AppLogo.src}
          alt=""
          className="size-full object-cover"
          width={44}
          height={44}
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <h1 className="truncate text-base font-semibold text-blue-200">Chat</h1>
        <p className="truncate text-sm text-blue-300">
          Ask about a character or a word.
        </p>
      </div>
    </div>
  );
};

const ChatBubble = (props: ChatBubbleProps) => {
  const router = useRouter();
  const lesson = props.isUser ? null : lessonForChat(props.question ?? "", props.text);

  // extract navigation commands with keywords
  const commands: Array<{
    type: "sketch" | "transliterate";
    keyword?: string;
  }> = [];

  // Check for sketch command with keyword
  const sketchMatch = props.text.match(/navigate:sketch(?:\?s=([^&\s]+))?/);
  if (sketchMatch) {
    commands.push({
      type: "sketch",
      keyword: sketchMatch[1] ? decodeURIComponent(sketchMatch[1]) : undefined,
    });
  }

  // Check for transliterate command with keyword
  const transliterateMatch = props.text.match(
    /navigate:transliterate(?:\?s=([^&\s]+))?/
  );
  if (transliterateMatch) {
    commands.push({
      type: "transliterate",
      keyword: transliterateMatch[1]
        ? decodeURIComponent(transliterateMatch[1])
        : undefined,
    });
  }

  // strip navigation tokens from display text
  const displayText = props.text
    .replace(/navigate:sketch(?:\?s=[^&\s]+)?/g, "")
    .replace(/navigate:transliterate(?:\?s=[^&\s]+)?/g, "")
    .replace(/undefined/g, "")
    .trim();

  return (
    <div
      className={`w-full flex ${
        props.isUser ? "justify-end" : "justify-start"
      } px-3 sm:px-4 lg:px-6`}
    >
      <div
        className={`max-w-[85%] rounded-md border border-blue-400 p-3 text-sm leading-relaxed sm:max-w-[75%] sm:p-4 md:max-w-[65%] ${
          props.isUser ? "bg-blue-300 text-blue-900" : "bg-neutral-white text-blue-200"
        }`}
      >
        <div className="script max-w-none [&_p]:my-2 [&_p:first-child]:mt-0 [&_p:last-child]:mb-0 [&_a]:underline">
          <Markdown remarkPlugins={[remarkParse, remarkBaybayin]}>
            {displayText}
          </Markdown>
        </div>

        {/* render navigation buttons if any */}
        {lesson ? (
          <Button asChild variant="blue" className="mt-3 h-auto min-h-11 w-full whitespace-normal sm:w-auto">
            <Link href={`/lesson/${lesson.id}`}>
              {`Open the lesson ${lesson.name}`}
            </Link>
          </Button>
        ) : null}
        {commands.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-2 mt-3">
            {commands.map((cmd, index) => (
              <Button
                key={`${cmd.type}-${index}`}
                data-navigate={cmd.type}
                data-keyword={cmd.keyword}
                variant="blue"
                className="w-full sm:w-auto"
                onClick={() => {
                  if (cmd.type === "sketch") {
                    const url = cmd.keyword
                      ? `/ai/sketch?s=${encodeURIComponent(cmd.keyword)}`
                      : "/ai/sketch";
                    router.push(url);
                  } else if (cmd.type === "transliterate") {
                    const url = cmd.keyword
                      ? `/transliterator?s=${encodeURIComponent(cmd.keyword)}`
                      : "/transliterator";
                    router.push(url);
                  }
                }}
              >
                {cmd.type === "sketch"
                  ? `Open the sketch${cmd.keyword ? ` (${cmd.keyword})` : ""}`
                  : `Open the transliterator${
                      cmd.keyword ? ` (${cmd.keyword})` : ""
                    }`}
              </Button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const WAITING_TIPS = [
  "A consonant already includes a vowel, so ba is one character and bata is ᜊᜆ.",
  "With no kudlit, the vowel stays a. ᜊ is ba.",
  "A kudlit above changes that vowel to i or e.",
  "A kudlit below changes that vowel to u or o.",
  "E is read on ᜁ, the same character as i. O is read on ᜂ, the same character as u.",
  "Nga is one character, ᜅ.",
  "Do not write ᜀ inside a syllable. Bata is ᜊᜆ.",
  "ᜇ is da. The later ra is ᜍ.",
  "The krus-kudlit drops a vowel. It is a later mark, and these lessons do not use it.",
  "This chat answers questions about Baybayin characters, kudlit, and how a word is written.",
  "Each character stands for a syllable, not one Latin letter.",
  "The vowel characters are ᜀ, ᜁ, and ᜂ.",
  "ᜆ is ta, not the letter t.",
  "ᜊᜒ is bi or be. The kudlit sits above.",
  "ᜊᜓ is bu or bo. The kudlit sits below.",
  "The word chooses between i and e, and between u and o.",
  "ᜋᜆ is mata: ma, then ta.",
  "ᜊᜒᜎᜒ is bili: bi, then li.",
  "ᜊᜓᜎ is bula. The same characters can also be read bola.",
  "ᜀᜅ reads anga, not ang.",
  "A kudlit is a mark, not a new letter.",
  "A kudlit changes the vowel already inside the consonant.",
  "ᜐᜋ is sama: sa, then ma.",
  "Nga is ᜅ. It is not na followed by ga.",
  "These lessons teach Tagalog Baybayin. Hanunoo, Buhid, and Tagbanwa are separate scripts.",
  "The 1593 Doctrina prints ᜇ and has no separate ra.",
  "ka is ᜃ, ga is ᜄ, and na is ᜈ.",
  "pa is ᜉ, ma is ᜋ, and ya is ᜌ.",
  "la is ᜎ, wa is ᜏ, and sa is ᜐ.",
  "ᜀ is a. ᜁ is i. ᜂ is u.",
  "ᜊᜆ is bata, the word for child.",
  "ᜋᜆ is mata, the word for eye.",
  "ᜊᜒᜎᜒ is bili, to buy.",
  "ᜊᜓᜎ is bula, foam. It can also be read bola.",
  "ᜐᜋ is sama, to accompany.",
  "Sama is two characters, ᜐᜋ. Do not spell it as s, a, m, a.",
  "These characters cannot cancel a vowel.",
  "ᜀ, ᜁ, and ᜂ can stand alone.",
  "ᜃᜒ is ki or ke. The kudlit sits above.",
  "ᜄᜓ is gu or go. The kudlit sits below.",
];

const LoadingBubble = () => {
  const [index, setIndex] = useState(
    () => Math.floor(Math.random() * WAITING_TIPS.length)
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % WAITING_TIPS.length);
    }, 6000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex w-full items-start justify-start px-3 sm:px-4 lg:px-6">
      <div className="flex w-full max-w-[85%] flex-col gap-2 rounded-md border border-blue-400 bg-neutral-white p-3 sm:max-w-md sm:p-4">
        <span className="flex space-x-1" aria-hidden="true">
          <span className="block size-2 rounded-full bg-blue-300 motion-safe:animate-bounce" />
          <span
            className="block size-2 rounded-full bg-blue-300 motion-safe:animate-bounce"
            style={{ animationDelay: "0.15s" }}
          />
          <span
            className="block size-2 rounded-full bg-blue-300 motion-safe:animate-bounce"
            style={{ animationDelay: "0.3s" }}
          />
        </span>
        <p className="text-xs font-medium text-blue-300">While you wait</p>
        <p
          className="script text-sm leading-relaxed text-blue-200"
          data-waiting-tip=""
          aria-live="polite"
        >
          {WAITING_TIPS[index]}
        </p>
      </div>
    </div>
  );
};

const CHAT_STARTERS = [
  "How do you write bata?",
  "What is a kudlit?",
  "How do you write bunga?",
  "What sound does ba make?",
  "How do you write gabi?",
  "How do you write babae?",
  "How do you write flower?",
  "Are da and ra the same character?",
] as const;

const ChatPageChatBody = ({
  messages,
  waiting,
  onStarter,
}: {
  messages: { text: string; isUser: boolean }[];
  waiting: boolean;
  onStarter: (question: string) => void;
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [messages, waiting]);

  return (
    <div
      ref={scrollRef}
      className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3 sm:p-4"
    >
      {messages.map((message, index) => (
        <ChatBubble
          key={index}
          text={message.text}
          isUser={message.isUser}
          question={message.isUser ? "" : messages[index - 1]?.text ?? ""}
        />
      ))}
      {messages.length === 0 && !waiting && (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-8 text-center">
          <Image
            src="/images/ButtyWave.webp"
            className="h-28 w-auto sm:h-36"
            alt="Butty waving"
            width={160}
            height={160}
          />
          <div className="flex max-w-sm flex-col gap-2">
            <p className="text-xl font-semibold text-blue-200">Baybayin chat</p>
            <p className="text-sm leading-relaxed text-blue-300">
              Ask how a Baybayin character is read, or how a Tagalog word is written. The chat covers syllables, kudlit, and the consonant characters.
            </p>
          </div>
          <div className="flex max-w-md flex-wrap justify-center gap-2">
            {CHAT_STARTERS.map((question) => (
              <button
                key={question}
                type="button"
                onClick={() => onStarter(question)}
                className="inline-flex min-h-11 items-center rounded-md border border-blue-400 bg-neutral-white px-3 text-sm text-blue-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-200"
              >
                {question}
              </button>
            ))}
          </div>
          <Button variant="blue" className="max-w-xs whitespace-normal" asChild>
            <Link href="/transliterator">Transliterate a word</Link>
          </Button>
        </div>
      )}
      {waiting && <LoadingBubble />}
    </div>
  );
};

const ChatPageInput = ({
  input,
  setInput,
  onSend,
  disabled,
}: {
  input: string;
  setInput: (s: string) => void;
  onSend: () => void;
  disabled: boolean;
}) => (
  <form
    className="border-t border-blue-400 bg-blue-900 px-3 py-3 sm:px-4"
    onSubmit={(event) => {
      event.preventDefault();
      if (!disabled && input.trim()) onSend();
    }}
  >
    <div className="mx-auto flex w-full max-w-3xl items-center gap-2">
      <Label htmlFor="chat-message" className="sr-only">
        Message
      </Label>
      <Input
        id="chat-message"
        value={input}
        onChange={(event) => setInput(event.target.value)}
        disabled={disabled}
        placeholder="Ask about a character or a word"
        autoComplete="off"
        className="h-11 border-blue-400 bg-neutral-white text-base text-blue-200 placeholder:text-blue-300"
      />
      <Button
        type="submit"
        size="icon"
        aria-label="Send message"
        disabled={disabled || input.trim().length === 0}
      >
        <SendIcon />
      </Button>
    </div>
  </form>
);

const ChatPage = () => {
  const { response, status, error, sendPrompt } = useAiStore();
  const [messages, setMessages] = useState<{ text: string; isUser: boolean }[]>(
    []
  );
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const pendingReply = useRef(false);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || sending) return;
    setInput("");
    setMessages((m) => [...m, { text, isUser: true }]);
    pendingReply.current = true;
    setSending(true);
    await sendPrompt(text);
  };

  useEffect(() => {
    if (!pendingReply.current) return;
    if (status !== "Loaded" && status !== "Error") return;
    pendingReply.current = false;
    setSending(false);
    const text =
      status === "Loaded" ? response.trim() : publicChatError(error);
    if (!text) return;
    setMessages((m) => [...m, { text, isUser: false }]);
  }, [status, response, error]);

  const waiting = sending;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <ChatPageHeader />
      <CourseNav omit="/ai/chat" className="shrink-0 border-b border-blue-400 px-3 py-1 short:hidden sm:px-4" />
      <ChatPageChatBody
        messages={messages}
        waiting={waiting}
        onStarter={(question) => {
          setInput(question);
          document.getElementById("chat-message")?.focus();
        }}
      />
      <ChatPageInput
        input={input}
        setInput={setInput}
        onSend={handleSend}
        disabled={waiting}
      />
    </div>
  );
};

export default ChatPage;
