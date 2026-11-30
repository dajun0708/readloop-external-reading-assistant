# ReadLoop Delivery Checklist

## Scope Decision

- [x] Target the college activity only.
- [x] Exclude national software-innovation packaging from this delivery cycle.

## Status

- [x] Recover renamed workspace through a compatibility junction.
- [x] Initialize local Git repository.
- [x] Commit the initial product specification.
- [x] Install Node.js, npm, and npx on D drive.
- [ ] Build and verify the complete P0 learning loop.

## Phase 1: Foundation

- [x] Task 1: Initialize the quality-gated application shell.
- [x] Task 2: Implement domain models and local persistence.

## Checkpoint: Foundation

- [x] Development server starts.
- [x] Tests pass.
- [x] Production build succeeds.

## Phase 2: Core Learning Loop

- [x] Task 3: Add sample articles, article library, and import flows.
- [x] Task 4: Build the mobile-first reader.
- [x] Task 5: Add word lookup and vocabulary capture.
- [x] Task 6: Build vocabulary management.
- [x] Task 7: Implement review scheduling and review session.

## Checkpoint: Core Loop

- [x] Complete import-to-review flow works in a browser.
- [x] Reload preserves the complete learning state.
- [x] Tests and build pass.

## Phase 3: Product Experience

- [x] Task 8: Build the home dashboard and calendar.
- [x] Task 9: Add settings, privacy, and data controls.
- [x] Task 10: Add optional AI context and sentence analysis.

## Checkpoint: Product Experience

- [x] All primary pages are complete and responsive.
- [x] AI-unconfigured mode remains fully usable.
- [x] Tests and build pass.

## Phase 4: Submission Readiness

- [x] Task 11: Accessibility, responsive, and performance pass.
- [x] Task 12: Complete documentation and submission package.

## Final Gate

- [x] `npm test -- --run` passes.
- [x] `npm run build` passes.
- [x] Browser console has no critical errors.
- [x] Mobile widths of 320 and 768 pixels are verified.
- [x] No secrets, personal identity, or school identity are present.
- [x] README installation steps match the implemented application.
- [x] Demo video script matches the implemented flow.

## Follow-up Fixes After User Review

- [x] Add a visible reading-theme background change.
- [x] Label the percentage as reading progress instead of leaving an unexplained number.
- [x] Add article difficulty labels based on sentence length and long-word ratio.
- [x] Add a high-frequency offline ECDICT dictionary with lazy loading and inflection fallback.
- [x] Add sentence selection mode with AI translation and structure analysis.
- [x] Document ECDICT attribution and its MIT license.
- [x] Add real Word `.docx` import with explicit TXT/Markdown/DOCX file guidance.
- [x] Clarify unsupported legacy `.doc` and PDF behavior.

