# Implementation Plan: ReadLoop College MVP

## Overview

Build a mobile-first, local-first reading coach that turns real English articles into a repeatable learning loop: import, read, inspect a word in context, save it, review it, and observe progress. The scope is frozen on 2026-11-30 to the college activity only, with a delivery deadline of 2026-12-06. National software-innovation packaging and Android delivery are intentionally out of scope.

## Architecture Decisions

- Use React, TypeScript, Vite, Vitest, and Testing Library. React keeps interactive reading and review states testable, while Vite provides a fast browser-based delivery.
- Use a repository abstraction over browser storage. Start with `localStorage` for the time-boxed MVP; keep the interface replaceable if data volume later requires IndexedDB.
- Build mobile-first and responsive. Desktop is an expanded layout, not the primary design target.
- Keep AI optional. Context explanation and long-sentence analysis must fail safely and never block reading, vocabulary, or review.
- Store API keys only in session memory or an untracked local configuration. Never put secrets in source, docs, screenshots, or Git history.
- Use pure business services for review scheduling, mastery transitions, article difficulty, and progress calculations so they can be unit tested.
- Do not add login, backend services, cloud sync, or arbitrary web scraping before the core loop is stable.
- Do not add Android packaging, competition team recruitment, anonymous regional submissions, or national-contest documentation in this delivery cycle.

## Task List

### Phase 1: Foundation

#### Task 1: Initialize the quality-gated application shell

**Description:** Create the Vite React TypeScript project with test, lint, and build scripts, plus a minimal accessible application shell.

**Acceptance criteria:**
- [ ] `npm run dev` starts the application.
- [ ] `npm run build` succeeds.
- [ ] `npm test -- --run` runs the test suite.
- [ ] The page has a semantic heading, main landmark, and mobile viewport.

**Verification:**
- [ ] Install commands complete without unresolved dependency errors.
- [ ] Production build succeeds.
- [ ] Smoke test renders the shell.

**Dependencies:** None

**Files likely touched:**
- `package.json`
- `index.html`
- `vite.config.ts`
- `src/main.tsx`
- `src/App.tsx`

**Estimated scope:** Medium

#### Task 2: Implement domain models and local persistence

**Description:** Define article, word, review, session, settings, and daily-record types. Implement storage with schema versioning and defensive parsing.

**Acceptance criteria:**
- [ ] Corrupt or missing local data falls back to safe defaults without breaking startup.
- [ ] Articles, words, settings, and reading progress round-trip through storage.
- [ ] Storage uses one repository contract so it can later be replaced by IndexedDB or SQLite.

**Verification:**
- [ ] Unit tests cover persistence round-trip and malformed JSON.
- [ ] TypeScript build passes.

**Dependencies:** Task 1

**Files likely touched:**
- `src/domain/types.ts`
- `src/services/storage.ts`
- `src/services/storage.test.ts`

**Estimated scope:** Medium

### Checkpoint: Foundation

- [ ] Application starts and builds.
- [ ] Local persistence tests pass.
- [ ] No secrets or generated build output are tracked.

### Phase 2: Core Learning Loop

#### Task 3: Add sample articles, article library, and import flows

**Description:** Provide two licensed sample articles, an article library, paste import, and text/Markdown file import.

**Acceptance criteria:**
- [ ] First-time users can open a sample without setup.
- [ ] Paste import validates a title and non-empty body.
- [ ] `.txt` and `.md` files can be imported.
- [ ] Duplicate articles are rejected with a clear message.

**Verification:**
- [ ] Unit tests cover validation and duplicate detection.
- [ ] Browser check imports and opens an article.

**Dependencies:** Task 2

**Files likely touched:**
- `src/data/sampleArticles.ts`
- `src/services/articleService.ts`
- `src/services/articleService.test.ts`
- `src/pages/LibraryPage.tsx`
- `src/components/ImportDialog.tsx`

**Estimated scope:** Medium

#### Task 4: Build the mobile-first reader

**Description:** Render tokenized English text with adjustable font size, line height, theme, progress persistence, and word selection.

**Acceptance criteria:**
- [ ] Users can adjust font size, line height, and theme.
- [ ] Reading settings persist across reloads.
- [ ] Reading position persists across reloads.
- [ ] Selecting a word opens the correct token and context.
- [ ] Layout works at 320 px and desktop widths.

**Verification:**
- [ ] Component tests cover settings and progress callbacks.
- [ ] Browser check verifies selection and persistence.

**Dependencies:** Task 3

**Files likely touched:**
- `src/pages/ReaderPage.tsx`
- `src/components/ReaderToolbar.tsx`
- `src/services/progressService.ts`
- `src/services/progressService.test.ts`
- `src/styles/reader.css`

**Estimated scope:** Medium

#### Task 5: Add word lookup and vocabulary capture

**Description:** Show a fallback dictionary entry for common demo words, preserve the original sentence, and let users add words to their vocabulary book.

**Acceptance criteria:**
- [ ] Word card shows term, phonetic value when available, meaning, and original sentence.
- [ ] Adding a word stores article and context metadata.
- [ ] Re-adding the same word updates rather than duplicates its entry.
- [ ] Missing dictionary data shows a useful empty state.

**Verification:**
- [ ] Unit tests cover normalization and duplicate updates.
- [ ] Browser check saves and reopens a word.

**Dependencies:** Tasks 2 and 4

**Files likely touched:**
- `src/data/demoLexicon.ts`
- `src/components/WordCard.tsx`
- `src/services/vocabularyService.ts`
- `src/services/vocabularyService.test.ts`

**Estimated scope:** Medium

#### Task 6: Build vocabulary management

**Description:** Add search, mastery filters, mastery updates, source display, and confirmed deletion.

**Acceptance criteria:**
- [ ] Search and mastery filters combine correctly.
- [ ] Mastery can be set to unknown, fuzzy, or known.
- [ ] Delete requires confirmation and updates persisted state.
- [ ] Empty and filtered-empty states provide a next action.

**Verification:**
- [ ] Unit tests cover filtering and mastery transitions.
- [ ] Component tests cover destructive confirmation.

**Dependencies:** Task 5

**Files likely touched:**
- `src/pages/VocabularyPage.tsx`
- `src/components/MasterySelect.tsx`
- `src/components/ConfirmDialog.tsx`
- `src/styles/vocabulary.css`

**Estimated scope:** Medium

#### Task 7: Implement review scheduling and review session

**Description:** Create a deterministic spaced-review service and a one-word-at-a-time review flow.

**Acceptance criteria:**
- [ ] Unknown schedules the next review in 1 day, fuzzy in 3 days, and known in 7 days.
- [ ] Repeated known results may grow to 14 and 30 days.
- [ ] Due filtering uses local calendar days and does not include future words.
- [ ] Review completion updates mastery, due date, and daily learning record.

**Verification:**
- [ ] Unit tests cover all intervals and local-date boundaries.
- [ ] Browser check completes a review session and reloads without data loss.

**Dependencies:** Tasks 2 and 6

**Files likely touched:**
- `src/services/reviewService.ts`
- `src/services/reviewService.test.ts`
- `src/pages/ReviewPage.tsx`
- `src/components/ReviewCard.tsx`

**Estimated scope:** Medium

### Checkpoint: Core Loop

- [ ] Import, read, save, review, and relaunch all work.
- [ ] Tests and build pass.
- [ ] Commit the complete vertical loop.

### Phase 3: Product Experience

#### Task 8: Build the home dashboard and calendar

**Description:** Surface continuation, due reviews, weekly activity, and a compact check-in calendar.

**Acceptance criteria:**
- [ ] Empty state offers sample reading and import actions.
- [ ] Dashboard reflects live progress and due counts.
- [ ] Calendar exposes activity dates without relying on color alone.
- [ ] Mobile navigation remains usable by touch and keyboard.

**Verification:**
- [ ] Unit tests cover streak and aggregate calculations.
- [ ] Browser checks at 320 px, 768 px, and desktop.

**Dependencies:** Task 7

**Files likely touched:**
- `src/pages/HomePage.tsx`
- `src/components/ActivityCalendar.tsx`
- `src/services/statsService.ts`
- `src/services/statsService.test.ts`
- `src/styles/home.css`

**Estimated scope:** Medium

#### Task 9: Add settings, privacy, and data controls

**Description:** Provide reading preferences, optional AI configuration, data export, and destructive reset with confirmation.

**Acceptance criteria:**
- [ ] API keys are not persisted in tracked storage.
- [ ] Privacy copy states what can leave the device.
- [ ] Learning data can be exported as JSON.
- [ ] Reset requires explicit confirmation.

**Verification:**
- [ ] Unit tests cover export serialization.
- [ ] Search confirms no hard-coded secrets.

**Dependencies:** Task 8

**Files likely touched:**
- `src/pages/SettingsPage.tsx`
- `src/services/exportService.ts`
- `src/services/exportService.test.ts`
- `src/styles/settings.css`

**Estimated scope:** Medium

#### Task 10: Add optional AI context and sentence analysis

**Description:** Implement an OpenAI-compatible request service for word-in-context explanation and sentence structure analysis, with abort, timeout, and fallback UI.

**Acceptance criteria:**
- [ ] No request is made until the user explicitly asks.
- [ ] Requests contain only the selected word or sentence and necessary minimal context.
- [ ] Timeout or failure leaves base functionality intact.
- [ ] The UI labels AI output and avoids presenting it as authoritative.

**Verification:**
- [ ] Unit tests cover request payload construction and failure mapping.
- [ ] Browser check passes with AI unconfigured.

**Dependencies:** Task 9

**Files likely touched:**
- `src/services/aiService.ts`
- `src/services/aiService.test.ts`
- `src/components/AiExplanation.tsx`
- `src/pages/ReaderPage.tsx`

**Estimated scope:** Medium

### Checkpoint: Product Experience

- [ ] Home, library, reader, vocabulary, review, and settings form one coherent product.
- [ ] AI-unconfigured mode is fully usable.
- [ ] Tests and production build pass.

### Phase 4: Submission Readiness

#### Task 11: Accessibility, responsive, and performance pass

**Description:** Audit keyboard behavior, focus management, contrast, touch targets, semantic structure, loading/error states, and bundle size.

**Acceptance criteria:**
- [ ] All interactive controls are reachable and operable by keyboard.
- [ ] Dialogs manage focus and can close with Escape.
- [ ] Layout works from 320 px through desktop.
- [ ] No critical console errors or obvious layout shifts appear.

**Verification:**
- [ ] Run tests and build.
- [ ] Perform browser checks at required widths.

**Dependencies:** Task 10

**Files likely touched:**
- `src/styles/*.css`
- Shared dialog and navigation components
- `tests/a11y.test.tsx`

**Estimated scope:** Medium

#### Task 12: Complete documentation and college submission package

**Description:** Update README to match the implementation, add the college demo script, AI usage declaration, third-party notices, license, and submission checks.

**Acceptance criteria:**
- [ ] README enables a clean machine to install, run, and verify the project.
- [ ] Demo script shows the complete learning loop in under three minutes.
- [ ] All third-party resources and AI use are disclosed.
- [ ] Submission checker detects missing sections, secrets, and ignored artifacts.

**Verification:**
- [ ] Follow README from a clean install.
- [ ] Run `npm run check:submission`.
- [ ] Confirm no secret or identity leakage in staged files.

**Dependencies:** Task 11

**Files likely touched:**
- `README.md`
- `docs/DEMO_SCRIPT.md`
- `docs/AI_USAGE.md`
- `docs/THIRD_PARTY_NOTICES.md`
- `LICENSE`
- `scripts/check-submission.mjs`

**Estimated scope:** Medium

### Checkpoint: Complete

- [ ] All P0 acceptance criteria are met.
- [ ] Tests and build pass on a clean install.
- [ ] Complete loop is verified in a real browser.
- [ ] Documentation and submission assets are ready.

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| College deadline is close | High | Finish vertical P0 loop before optional national-competition features. |
| Node.js user PATH not visible in already-open terminals | Medium | Use full runtime path in automation; restart shell after environment changes. |
| Project sits under a deep package-data path | Medium | Keep the junction for the current session; move to a normal project directory after the college submission if safe. |
| AI service adds latency or failure | Medium | Keep AI optional and defer it until the local loop is stable. |
| Browser storage limits | Medium | Keep sample data small; isolate storage behind a replaceable repository. |
| Scope creep beyond the college activity | High | Reject Android packaging, team recruitment, and national-contest materials during this cycle. |
| Overbuilding before the deadline | High | Finish the P0 vertical loop first; add AI only after all required flows pass. |

## Open Questions

- Confirm the college submission portal and whether the repository must be public.
- Confirm the college demo-video length and preferred upload location.

