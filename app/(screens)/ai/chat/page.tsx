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
import { authClient } from "@/app/lib/auth-client";

type ChatBubbleProps = {
  text: string;
  isUser: boolean;
};

const ChatPageHeader = () => {
  const router = useRouter();
  return (
    <div className="sticky top-0 z-20 flex h-16 w-full items-center gap-3 border-b border-blue-400 bg-neutral-white px-3 sm:px-4">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => router.back()}
        aria-label="Back"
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
          This is the chat screen. Live replies stay off until you sign in.
        </p>
      </div>
    </div>
  );
};

const ChatBubble = (props: ChatBubbleProps) => {
  const router = useRouter();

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
                  ? `Gumuhit ka!${cmd.keyword ? ` (${cmd.keyword})` : ""}`
                  : `Go to Transliterate${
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

// Loading placeholder with bouncing dots
const LoadingBubble = () => (
  <div className="w-full h-auto flex flex-row items-start justify-start px-3 sm:px-4 lg:px-6">
    <div className="flex w-full max-w-[85%] items-center gap-2 rounded-md border border-blue-400 bg-neutral-white p-3 sm:max-w-[60%] sm:p-4 md:max-w-[50%]">
      <span className="flex space-x-1">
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
    </div>
  </div>
);

const ChatPageChatBody = ({
  messages,
  animating,
}: {
  messages: { text: string; isUser: boolean }[];
  animating: boolean;
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [messages, animating]);

  return (
    <div
      ref={scrollRef}
      className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3 sm:p-4"
    >
      {messages.map((m, i) => (
        <ChatBubble key={i} text={m.text} isUser={m.isUser} />
      ))}
      {messages.length === 0 && !animating && (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-8 text-center">
          <Image
            src="/images/ButtyWave.webp"
            className="h-28 w-auto sm:h-36"
            alt="Butty waving"
            width={160}
            height={160}
          />
          <div className="flex max-w-sm flex-col gap-2">
            <p className="text-xl font-semibold text-blue-200">Butty</p>
            <p className="text-sm leading-relaxed text-blue-300">
              This is the chat screen. Live replies stay off until you sign in.
            </p>
          </div>
          <Button variant="blue" className="max-w-xs whitespace-normal" asChild>
            <Link href="/transliterator">Open the transliterator</Link>
          </Button>
        </div>
      )}
      {animating && <LoadingBubble />}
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
        placeholder="Write a message"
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
  const { response, status, sendPrompt } = useAiStore();
  const { data: session } = authClient.useSession();
  const [messages, setMessages] = useState<{ text: string; isUser: boolean }[]>(
    []
  );
  const [input, setInput] = useState("");
  const [animating, setAnimating] = useState(false);

  const handleSend = async () => {
    const text = input.trim();
    if (!text) return;
    setInput("");
    if (!session) {
      setMessages((m) => [
        ...m,
        { text, isUser: true },
        {
          text: "This is the chat screen. Live replies stay off until you sign in.",
          isUser: false,
        },
      ]);
      return;
    }
    setMessages((m) => [...m, { text, isUser: true }]);
    setAnimating(true);
    await sendPrompt(text);
  };

  useEffect(() => {
    if (status === "Loaded") {
      const words = response
        .split(" ")
        .filter((w) => w.trim() !== "" && w !== "undefined");
      if (words.length === 0) {
        setAnimating(false);
        return;
      }

      let idx = 0;
      // Initialize with the first word
      setMessages((m) => [...m, { text: words[0], isUser: false }]);
      idx = 1;

      if (words.length === 1) {
        setAnimating(false);
        return;
      }

      const iv = setInterval(() => {
        if (idx >= words.length) {
          clearInterval(iv);
          setAnimating(false);
        } else {
          setMessages((m) => {
            const prev = m.slice(0, -1);
            const last = m[m.length - 1];
            const updated = last.text + " " + words[idx];
            return [...prev, { ...last, text: updated }];
          });
          idx++;
        }
      }, 80);
    }
    if (status === "Error") {
      setAnimating(false);
      setMessages((m) => [
        ...m,
        { text: "Live chat is not available right now.", isUser: false },
      ]);
    }
  }, [status, response]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <ChatPageHeader />
      <ChatPageChatBody messages={messages} animating={animating} />
      <ChatPageInput
        input={input}
        setInput={setInput}
        onSend={handleSend}
        disabled={animating || status === "Loading"}
      />
    </div>
  );
};

export default ChatPage;
