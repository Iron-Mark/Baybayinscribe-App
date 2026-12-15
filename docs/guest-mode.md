# Public app mode

BaybayInscribe is usable without an account. There are no guest accounts, no
anonymous server writes, and no authentication bypass flag.

Public app: https://baybayinscribe.vercel.app

Production deploys from the Iron-Mark fork (`Baybayinscribe-App` master). The
UMak remote stays closed for this work. Accounts, mail, admin editing, and
store builds stay closed until the owner opens them.

## Available without signing in

- Landing (`/`), course (`/learn`), FAQ, legal pages, and the shared course row.
- Lesson lists, lesson pages, and lesson modules. Modules are not locked by
  account progress. Finished modules are remembered in the browser through
  `lib/device-progress.ts` and do not upload to a server.
- Quiz lists, quiz overviews, and quiz takes. Public quizzes are Easy, 60
  seconds, and three lives. MCQs auto-advance and have no Submit button. Finished
  attempts and missed-question reviews stay in the same browser store. They never
  call answer-submission or history APIs, and they do not invent a user ID.
- Transliteration, sketch, and camera scanning with the bundled on-device model.
  Camera permission is still required for live scanning. Public sample photos
  offer only ba and bi.
- Baybayin chat. Matching lesson and FAQ questions are answered from the
  lessons. Other allowed Baybayin questions can be answered by the configured
  public chat path. Off-topic and blocked questions never reach a model.

Recognition warmup is shared while in flight. Sketch and scanner show a
nonblocking notice so navigation and drawing stay available. Analysis waits for
readiness and offers retry when initialization fails.

The login page offers **Continue without an account**, which opens `/learn`.
GuestNotice is not mounted on the public pages. The sidebar does not open a
guest profile. Signed-in users keep the existing account paths; those paths stay
closed for ordinary public visitors.

## Necessary boundaries

Profiles, personal history, administrative editing/generation, and all server
mutations still require a verified identity and role. Hidden lessons and private
quizzes are not made public. Public quiz answer keys remain part of the existing
client-side gameplay design.

Quiz generation requires administrator access. Do not name the model provider in
public copy, conversation, or commit messages.

When the database is empty or unavailable, the app serves the included lessons
and quizzes. Public titles are the lesson and quiz names. Internal IDs stay
prefixed with `sample-` so they never fall through to private content.

English translation uses the existing server translation path after a local
glossary lookup. Unknown English phrases are not invented.

## Access design

- `lib/auth/guest-routes.ts` lists the public pages. API checks stay independent
  of middleware. Signed-in page access still follows normal registration/admin
  handling.
- Selected content GET handlers opt into `allowGuest: true`. Anonymous access
  returns a null session, not a fabricated user. Mutations, owner/admin options,
  banned sessions, and auth lookup errors fail closed.
- Lesson GET ignores caller-supplied progress identity. Authenticated detail
  reads remain owner/admin checked.
- Public reads keep visibility and module-parent checks.
- The bundled model uses absolute `/models/model.json` and public model assets.

## Teaching rules

Tagalog Baybayin only. A consonant already includes a. Kudlit above is i/e;
kudlit below is u/o. Nga is one character, ᜅ. ᜇ is da and ᜍ is the later ra.
Lessons do not teach the cancelling mark, and they do not drop the inherent a to
spell a final consonant. A standalone vowel after a consonant stays its own
character, so babae is ᜊᜊᜁ.

## Local verification

With Node 24, run `npm run test:security`, `npm run lint`, and
`npm run typecheck`, then `npm run build` when a full check is needed.

Content checks:

```bash
npx tsx --test tests/showcase-content.test.ts tests/lesson-answers.test.ts tests/baybayify-unicode.test.ts tests/guest-mode.test.ts
```

Webpack (`npx next dev` without `--turbopack`) is required for chat and lesson
module checks. Turbopack still crashes pages that load `react-markdown`.

Do not push public-app work to the UMak origin. Publish only with an explicit
request, and only to the showcase remote's `master`.
