const TTL_MS = 60 * 60 * 1000;
const MAX_ENTRIES = 200;
const MAX_ANSWER_CHARS = 4000;

const entries = new Map<string, { value: string; expires: number }>();

export function readChatCache(key: string, now = Date.now()): string | undefined {
  const hit = entries.get(key);
  if (!hit) return undefined;
  if (hit.expires <= now) {
    entries.delete(key);
    return undefined;
  }
  return hit.value;
}

export function writeChatCache(key: string, value: string, now = Date.now()): void {
  const answer = value.trim();
  if (!answer || answer.length > MAX_ANSWER_CHARS) return;
  if (entries.size >= MAX_ENTRIES) {
    const oldest = entries.keys().next().value;
    if (oldest) entries.delete(oldest);
  }
  entries.set(key, { value: answer, expires: now + TTL_MS });
}

export function resetChatCache(): void {
  entries.clear();
}
