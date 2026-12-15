import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import test from 'node:test';
import { transformSync } from 'esbuild';
import { isGuestPage } from '../lib/auth/guest-routes';

test('guest page allowlist includes showcase flows and the chat screen, and excludes accounts and admin', () => {
  for (const path of ['/', '/learn', '/faq', '/transliterator', '/ai/sketch', '/ai/vision', '/ai/chat', '/lesson/all', '/lesson/example', '/lesson/example/module/view', '/quiz', '/quiz/all', '/quiz/example/view', '/quiz/take/example']) {
    assert.equal(isGuestPage(path), true, path);
  }
  for (const path of ['/admin', '/admin/users', '/auth/register/terms', '/api/quiz/save', '/lesson/example/edit', '/quiz/example/edit', '/transliterator-secret']) {
    assert.equal(isGuestPage(path), false, path);
  }
});

test('real middleware permits anonymous showcase/model assets but retains private and registration redirects', async () => {
  async function run(path: string, cookie = false, status = 'complete') {
    const holder = { exports: {} as { middleware: (request: unknown) => Promise<Response> } };
    let checks = 0;
    runInNewContext(transformSync(readFileSync('middleware.ts', 'utf8'), { loader: 'ts', format: 'cjs' }).code, {
      module: holder, URL, console: { log() {}, error() {} },
      fetch: async () => { checks++; return Response.json({ status, step: 'userinfo' }); },
      require: (name: string) => {
        if (name === 'better-auth/cookies') return { getSessionCookie: () => cookie ? 'synthetic' : null };
        if (name === 'next/server') return { NextResponse: { next: () => new Response(null, { status: 204 }), redirect: Response.redirect } };
        if (name === '@/lib/auth/guest-routes') return { isGuestPage };
        throw new Error(`Unexpected middleware import ${name}`);
      },
    });
    const url = new URL(path, 'https://app.invalid');
    return { response: await holder.exports.middleware({ url: url.href, nextUrl: url, headers: new Headers() }), checks };
  }
  for (const path of ['/', '/learn', '/faq', '/transliterator', '/ai/sketch', '/ai/vision', '/ai/chat', '/lesson/all', '/quiz/take/example', '/models/model.json', '/models/group1-shard1of3.bin', '/landing/demo.mp4', '/robots.txt', '/sitemap.xml', '/llms.txt']) {
    const result = await run(path);
    assert.equal(result.response.status, 204, path);
    assert.equal(result.checks, 0);
  }
  for (const path of ['/admin/users']) {
    assert.match((await run(path)).response.headers.get('location') ?? '', /\/auth\/login$/);
  }
  const missing = await run('/this-page-does-not-exist');
  assert.equal(missing.response.status, 204);
  assert.equal(missing.response.headers.get('location'), null);
  assert.match((await run('/lesson/all', true, 'incomplete')).response.headers.get('location') ?? '', /\/auth\/register\/userinfo\?/);
  const signedIn = await run('/lesson/all', true);
  assert.equal(signedIn.response.status, 204);
  assert.equal(signedIn.checks, 1);
});

import { resetChatCache } from '../lib/ai/chat-cache';
import * as chatCache from '../lib/ai/chat-cache';
import * as chatGuard from '../lib/ai/chat-guard';
import { resetChatLimits } from '../lib/ai/chat-limit';
import * as chatLimit from '../lib/ai/chat-limit';
import * as lessonAnswers from '../lib/ai/lesson-answers';

type Actor = { user: { id: string; role: string; banned?: boolean } } | null;
type PublicChatReply = { ok: true; text: string } | { ok: false; text: string };
function loadAI(actor: Actor, sessionError = false) {
  let providerCalls = 0;
  const holder = { exports: {} as {
    generateQuiz: (count: number, topic: string, difficulty: string) => Promise<unknown>;
    promptGemini: (prompt: string) => Promise<PublicChatReply>;
  } };
  runInNewContext(transformSync(readFileSync('lib/genai.ts', 'utf8'), { loader: 'ts', format: 'cjs' }).code, {
    module: holder, process: { env: { GOOGLE_GENAI_API_KEY: 'synthetic-only', PANDEV_API_KEY: 'synthetic-pandev-key' } }, console: { log() {}, error() {} },
    require: (name: string) => {
      if (name === 'next/headers') return { headers: async () => new Headers() };
      if (name === '@/app/lib/auth') return { auth: { api: { getSession: async () => {
          if (sessionError) throw new Error('DATABASE_URL is required for database access.');
          return actor;
        } } } };
      if (name === './ai/rate-limit') return { assertAIRateLimit: () => undefined };
      if (name === './ai/chat-guard') return chatGuard;
      if (name === './ai/chat-cache') return chatCache;
      if (name === './ai/chat-limit') return chatLimit;
      if (name === './ai/lesson-answers') return lessonAnswers;
      if (name === './ai/provider') return {
        extractJsonText: (raw: string) => raw,
        generateTextWithFallback: async () => { providerCalls++; return '{"quiz":{}}'; },
        generateWithPanDev: async () => { providerCalls++; return '||kudlit||'; },
        isTransientAIError: (error: { name?: string }) => error?.name === 'TimeoutError' || error?.name === 'AbortError',
      };
      throw new Error(`Unexpected AI dependency ${name}`);
    },
  });
  return { api: holder.exports, providerCalls: () => providerCalls };
}

test('public chat can ask about Baybayin without a session, and still blocks abuse before PanDev', async () => {
  resetChatCache();
  resetChatLimits();
  const guest = loadAI(null);
  const weather = await guest.api.promptGemini('what is the weather in manila');
  assert.equal(weather.ok, false);
  if (!weather.ok) assert.match(weather.text, /Ask a Baybayin question/);
  await assert.rejects(guest.api.generateQuiz(1, 'synthetic', 'Easy'), /Administrator/);
  assert.equal(guest.providerCalls(), 0);
  const taught = await guest.api.promptGemini('How do you write bata?');
  assert.equal(taught.ok, true);
  if (taught.ok) assert.match(taught.text, /ᜊᜆ/);
  assert.equal(guest.providerCalls(), 0);
  const kudlit = await guest.api.promptGemini('kudlit');
  assert.equal(kudlit.ok, true);
  if (kudlit.ok) assert.equal(kudlit.text, '||kudlit||');
  assert.equal(guest.providerCalls(), 1);
  const offline = loadAI(null, true);
  const sulat = await offline.api.promptGemini('sulat');
  assert.equal(sulat.ok, true);
  if (sulat.ok) assert.equal(sulat.text, '||kudlit||');
  assert.equal(offline.providerCalls(), 1);

  const banned = loadAI({ user: { id: 'banned', role: 'admin', banned: true } });
  const bannedReply = await banned.api.promptGemini('kudlit');
  assert.equal(bannedReply.ok, false);
  if (!bannedReply.ok) assert.match(bannedReply.text, /Sign in/);
  await assert.rejects(banned.api.generateQuiz(1, 'synthetic', 'Easy'), /Administrator/);
  assert.equal(banned.providerCalls(), 0);

  const learner = loadAI({ user: { id: 'learner', role: 'user' } });
  await assert.rejects(learner.api.generateQuiz(1, 'synthetic', 'Easy'), /Administrator/);
  assert.equal(learner.providerCalls(), 0);
  const syllable = await learner.api.promptGemini('baybayin syllable');
  assert.equal(syllable.ok, true);
  if (syllable.ok) assert.equal(syllable.text, '||kudlit||');
  assert.equal(learner.providerCalls(), 1);
  const administrator = loadAI({ user: { id: 'admin', role: 'admin' } });
  await administrator.api.generateQuiz(1, 'synthetic', 'Easy');
  assert.equal(administrator.providerCalls(), 1);
});
