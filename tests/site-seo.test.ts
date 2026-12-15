import assert from "node:assert/strict";
import test from "node:test";
import { isGuestPage } from "../lib/auth/guest-routes";
import {
  PUBLIC_SITE_ORIGIN,
  baybayinAnswers,
  crawlerDisallow,
  indexablePages,
  lessonMetadata,
  llmsTxt,
  quizMetadata,
  resolveSiteOrigin,
} from "../lib/site-seo";

test("production canonical stays on the public BaybayInscribe origin", () => {
  assert.equal(
    resolveSiteOrigin({ nodeEnv: "production", siteUrl: "http://localhost:3000" }),
    PUBLIC_SITE_ORIGIN
  );
  assert.equal(
    resolveSiteOrigin({ nodeEnv: "development", siteUrl: "http://localhost:3000" }),
    "http://localhost:3000"
  );
  assert.equal(
    resolveSiteOrigin({
      nodeEnv: "production",
      vercelEnv: "preview",
      vercelUrl: "baybayinscribe-preview.vercel.app",
      siteUrl: "http://localhost:3000",
    }),
    "https://baybayinscribe-preview.vercel.app"
  );
});

function pathsIncludesWords() {
  return indexablePages()
    .map((page) => page.path)
    .includes("/lesson/sample-baybayin-introduction/sample-file-words/view");
}

test("citable Baybayin answers match the lessons", () => {
  const text = baybayinAnswers.map((item) => item.answer).join(" ");
  assert.match(text, /ᜊᜆ/);
  assert.match(text, /ᜀ/);
  assert.match(text, /ᜁ/);
  assert.match(text, /ᜂ/);
  assert.match(text, /anga, not ang/);
  assert.match(text, /ᜅ/);
  assert.match(text, /ᜍ/);
  assert.equal(pathsIncludesWords(), true);
  assert.match(text, /these lessons do not use it/);
  assert.doesNotMatch(text, /krus-kudlit is the only/);
  assert.equal(llmsTxt().includes("ᜊᜆ"), true);
  assert.equal(llmsTxt().includes(PUBLIC_SITE_ORIGIN), true);
  assert.equal(llmsTxt().includes("school project"), true);
});

test("the sitemap lists public learning pages and leaves private routes out", () => {
  const paths = indexablePages().map((page) => page.path);
  assert.equal(paths.includes("/"), true);
  assert.equal(paths.includes("/learn"), true);
  assert.equal(paths.includes("/transliterator"), true);
  assert.equal(paths.includes("/faq"), true);
  assert.equal(paths.includes("/lesson/sample-baybayin-introduction/sample-file-basics/view"), true);
  assert.equal(paths.includes("/quiz/sample-baybayin-basics/view"), true);
  for (const path of paths) {
    assert.equal(path.startsWith("/auth") || path.startsWith("/admin") || path.startsWith("/api") || path.startsWith("/quiz/take"), false);
    const openWithoutLogin = isGuestPage(path) || path === "/tos" || path === "/privacypolicy" || path === "/datadeletion";
    assert.equal(openWithoutLogin, true, path);
  }
  assert.deepEqual(crawlerDisallow, ["/admin", "/auth", "/api", "/quiz/take"]);
});

test("unknown lesson and quiz ids stay out of the index", () => {
  assert.deepEqual(lessonMetadata("not-a-lesson").robots, { index: false, follow: false });
  assert.deepEqual(quizMetadata("not-a-quiz").robots, { index: false, follow: false });
  const lesson = lessonMetadata("sample-baybayin-introduction");
  assert.equal(lesson.alternates && "canonical" in lesson.alternates ? lesson.alternates.canonical : "", "/lesson/sample-baybayin-introduction");
  const modulePage = lessonMetadata("sample-baybayin-introduction", "sample-file-basics");
  assert.equal(
    modulePage.alternates && "canonical" in modulePage.alternates ? modulePage.alternates.canonical : "",
    "/lesson/sample-baybayin-introduction/sample-file-basics/view"
  );
});
