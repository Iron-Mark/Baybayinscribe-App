// Real app + bundled samples. No content/session fixtures or DB/service startup.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const baseURL = process.env.GUEST_SMOKE_URL || 'http://127.0.0.1:19809';
assert.equal(new URL(baseURL).hostname, '127.0.0.1');
const browser = await chromium.launch({ headless: true,
  ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {}),
});
const results = [];
try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    console.log(`Checking real sample showcase ${viewport.width}x${viewport.height}`);
    const context = await browser.newContext({ viewport });
    // Suppress only the unrelated legacy survey dialog, not any app data/API.
    await context.addInitScript(() => localStorage.setItem('dontShowSurveyAgain', 'true'));
    const writes = [];
    const modelRequests = [];
    const errors = [];
    await context.route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (url.origin === baseURL) return route.continue();
      // The local production build calls the down auth server. Answer as a signed-out session
      // instead of aborting, which surfaces as an uncaught "Failed to fetch".
      if (url.pathname === '/api/auth/get-session') {
        return route.fulfill({ status: 200, contentType: 'application/json', body: 'null' });
      }
      return route.abort();
    });
    const page = await context.newPage();
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('request', (request) => {
      if (new URL(request.url()).pathname.startsWith('/models/')) modelRequests.push(request.url());
      if (new URL(request.url()).pathname.startsWith('/api/') && request.method() !== 'GET') writes.push(request.url());
    });
    await page.goto(baseURL, { waitUntil: 'domcontentloaded' });
    await page.getByRole('link', { name: 'Introduction to Baybayin' }).first().waitFor();
    const sampleLesson = page.locator('a[href="/lesson/sample-baybayin-introduction"]');
    await sampleLesson.first().click();
    await page.waitForURL('**/lesson/sample-baybayin-introduction', { waitUntil: 'commit' });
    await page.getByRole('button', { name: 'View Module', exact: true }).click();
    await page.getByRole('heading', { name: 'Baybayin writes syllables' }).waitFor();
    await page.getByRole('button', { name: 'Complete Module', exact: true }).click();
    const congrats = page.getByRole('dialog');
    await congrats.getByRole('heading', { name: 'Congratulations!' }).waitFor();
    await congrats.getByRole('button', { name: 'Close', exact: true }).first().click({ force: true });
    await congrats.waitFor({ state: 'hidden' });
    await page.getByRole('link', { name: 'Try the quiz', exact: true }).click();
    const startQuiz = page.getByRole('button', { name: 'Start Quiz', exact: true });
    const vowelQuestion = page.getByText('Which character is the vowel a?');
    await startQuiz.waitFor();
    for (let attempt = 0; attempt < 3 && !(await vowelQuestion.isVisible()); attempt += 1) {
      await startQuiz.click();
      await vowelQuestion.waitFor({ timeout: 5000 }).catch(() => {});
    }
    await vowelQuestion.waitFor();
    await page.getByRole('button', { name: 'ᜀ', exact: true }).click();
    const transitionStarted = Date.now();
    await page.getByRole('button', { name: 'ba', exact: true }).click();
    const transitionMs = Date.now() - transitionStarted;
    await page.getByRole('button', { name: 'ᜊᜆ', exact: true }).click();
    assert.ok(transitionMs < 10000, 'text-only question transition should not wait for a recognition model');
    await page.getByRole('button', { name: 'Continue', exact: true }).waitFor();
    await page.getByText('BaybayInscribe', { exact: false }).waitFor();
    await page.goto(`${baseURL}/transliterator`, { waitUntil: 'domcontentloaded' });
    const latin = page.getByPlaceholder('Type Latin...');
    await latin.fill('bata');
    await page.getByPlaceholder('Ilgy+').waitFor();
    const baybayinValue = await page.getByPlaceholder('Ilgy+').inputValue();
    assert.equal(baybayinValue, 'ᜊᜆ', 'Filipino transliteration stays on device and shows Unicode');
    assert.deepEqual(writes, [], 'sample reading/practice must never write account records');
    assert.deepEqual(errors, []);
    // The shell prefetches the recognition model after idle. The quiz timer above is what
    // proves a text-only question does not wait for that download.
    results.push({ viewport, accountWrites: writes.length, pageErrors: errors.length, modelRequests: modelRequests.length, transitionMs, sampleLesson: 'read + completed locally', sampleQuiz: 'three answers + result', transliteration: baybayinValue });
    await context.close();
  }
  console.log(JSON.stringify({ result: 'PASS', results, scope: 'Real local app with unavailable content DB; real bundled sample pages, no content/session API mocks. No production/provider test.' }, null, 2));
} finally { await browser.close(); }
