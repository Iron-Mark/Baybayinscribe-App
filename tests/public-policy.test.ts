import assert from "node:assert/strict";
import test from "node:test";
import { privacyPolicyContent, termsOfServiceContent } from "../components/auth/TermsServicesContent";

test("public terms and privacy describe the app without an account", () => {
  const text = [...termsOfServiceContent.sections, ...privacyPolicyContent.sections]
    .map((section) => `${section.title} ${section.content}`)
    .join("\n");
  assert.match(text, /does not require an account/);
  assert.match(text, /gilasbaybayinscribe@gmail.com/);
  assert.match(text, /Delete my Account/);
  assert.match(text, /on your device/);
  assert.doesNotMatch(text, /Facebook/i);
  assert.doesNotMatch(text, /multi-factor/i);
  assert.doesNotMatch(text, /date of birth/i);
  assert.doesNotMatch(text, /\bdemo\b/i);
});
