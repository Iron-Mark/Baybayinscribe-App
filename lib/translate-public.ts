"use server";

import { headers } from "next/headers";
import { auth } from "@/app/lib/auth";
import { chatActorKey } from "./ai/chat-limit";
import {
  translatePhrase,
  TRANSLATE_UNAVAILABLE_MESSAGE,
  type TranslateDirection,
  type TranslateReply,
} from "./ai/translate-phrase";

export async function translateForScript(
  text: string,
  direction: TranslateDirection
): Promise<TranslateReply> {
  const headerList = await headers();
  let session: { user?: { id?: string; banned?: boolean | null } } | null = null;
  try {
    session = await auth.api.getSession({ headers: headerList });
  } catch {
    session = null;
  }
  if (session?.user?.banned) {
    return { ok: false, text: TRANSLATE_UNAVAILABLE_MESSAGE };
  }
  return translatePhrase(text, direction, {
    apiKey: process.env.PANDEV_API_KEY,
    apiBase: process.env.PANDEV_API_BASE,
    actorKey: chatActorKey(headerList, session?.user?.id),
  });
}
