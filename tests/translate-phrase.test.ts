import assert from "node:assert/strict";
import test from "node:test";
import { PANDEV_MODEL } from "../lib/ai/provider";
import {
  resetTranslatePhraseState,
  translatePhrase,
} from "../lib/ai/translate-phrase";
import baybayifyWord, { latinToBaybayinUnicode } from "../lib/baybayify";

function jsonResponse(content: string, status = 200): Response {
  return new Response(
    JSON.stringify({
      choices: [{ message: { content, reasoning_content: "ignore" } }],
    }),
    { status, headers: { "Content-Type": "application/json" } }
  );
}

test("english phrase becomes Tagalog through PanDev, then Baybayin, and a repeat is cached", async () => {
  resetTranslatePhraseState();
  let calls = 0;
  let body: { model?: string; chat_template_kwargs?: { enable_thinking?: boolean }; messages?: { content: string }[] } = {};
  const fetchImpl: typeof fetch = async (_input, init) => {
    calls += 1;
    body = JSON.parse(String(init?.body));
    return jsonResponse("bata");
  };
  const first = await translatePhrase("window", "en-tl", {
    apiKey: "synthetic-key",
    fetchImpl,
    actorKey: "guest:translate-test",
  });
  const second = await translatePhrase(" window ", "en-tl", {
    apiKey: "synthetic-key",
    fetchImpl,
    actorKey: "guest:translate-test",
  });
  assert.equal(first.ok && first.text, "bata");
  assert.equal(second.ok && second.text, "bata");
  assert.equal(calls, 1);
  assert.equal(body.model, PANDEV_MODEL);
  assert.equal(body.chat_template_kwargs?.enable_thinking, false);
  assert.match(body.messages?.[0].content ?? "", /Translate the English into Tagalog/);
  assert.match(body.messages?.[0].content ?? "", /window/);
  assert.equal(latinToBaybayinUnicode(baybayifyWord("bata")), "ᜊᜆ");
});

test("a slur or a missing key never calls the model", async () => {
  resetTranslatePhraseState();
  let calls = 0;
  const fetchImpl: typeof fetch = async () => {
    calls += 1;
    return jsonResponse("nope");
  };
  const slur = await translatePhrase("gago", "en-tl", {
    apiKey: "synthetic-key",
    fetchImpl,
    actorKey: "guest:translate-slur",
  });
  const missing = await translatePhrase("window", "en-tl", {
    apiKey: "",
    fetchImpl,
    actorKey: "guest:translate-missing",
  });
  assert.equal(slur.ok, false);
  if (!slur.ok) assert.match(slur.text, /can't be sent/);
  assert.equal(missing.ok, false);
  if (!missing.ok) assert.match(missing.text, /not available right now/);
  assert.equal(calls, 0);
});

test("a fifth translation hits the model budget", async () => {
  resetTranslatePhraseState();
  const fetchImpl: typeof fetch = async () => jsonResponse("bahay");
  for (const word of ["window", "water", "sun", "moon"]) {
    const result = await translatePhrase(word, "en-tl", {
      apiKey: "synthetic-key",
      fetchImpl,
      actorKey: "guest:translate-budget",
    });
    assert.equal(result.ok, true);
  }
  const blocked = await translatePhrase("star", "en-tl", {
    apiKey: "synthetic-key",
    fetchImpl,
    actorKey: "guest:translate-budget",
  });
  assert.equal(blocked.ok, false);
  if (!blocked.ok) assert.match(blocked.text, /Too many AI requests/);
});
