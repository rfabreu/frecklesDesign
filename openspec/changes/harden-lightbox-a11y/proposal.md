# Proposal

## Why

The retroactive review of merged PRs (#4–#12) tracked in issue #15 identified critical and high-severity accessibility and usability gaps in the gallery filter bar and full-screen artwork lightbox:

- `ariaHideApp={false}` left the underlying page exposed to assistive technologies while the modal dialog was open.
- The filter bar declared `role="tablist"` and `role="tab"` without implementing roving-tabindex or arrow-key tablist semantics.
- `.lightbox-modal` used a fixed `max-height: 95vh` without vertical scrolling, clipping the caption and inquiry CTA on short viewports (such as landscape phones or `360x560` / `560x360` screens), while narrow flex layouts could deform navigation buttons.
- Page scrolling behind the open modal was not locked on `document.body`.
- Touch swipe handling only tracked horizontal coordinates, causing vertical/diagonal scrolls to change artwork and ignoring touches starting at `clientX === 0` due to a falsy `!touchStart` check.
- Clicking the lightbox image unexpectedly advanced to the next piece instead of reserving navigation for explicit buttons, keyboard arrows, and horizontal swipes.
- Closing the lightbox returned focus inconsistently rather than focusing the thumbnail of the artwork currently displayed.
- Bootstrap's `.btn:focus-visible` rule stripped background colors and outlines from `.btn-inquire` and `.btn-commission`, and filter/lightbox buttons lacked explicit high-contrast `:focus-visible` indicators.

## What Changes

- Remove `ariaHideApp={false}` and configure `react-modal`'s `appElement` (targeting `#root` with a safe fallback to `<main>` / parent host) so the page behind the open modal receives `aria-hidden="true"` and is restored on close.
- Convert the gallery status filter bar from `role="tablist"` / `role="tab"` to a `role="group"` button group using `aria-pressed` while preserving artwork counts on each filter button.
- Make `.lightbox-modal` vertically scrollable (`max-height: 100%`, `overflow-y: auto`, `overscroll-behavior: contain`), prevent flex child shrinking, keep nav buttons circular with `flex-shrink: 0`, and reduce image stage height on mobile and short viewports (`@media (max-height: 500px)`).
- Lock `document.body` scroll via `.ReactModal__Body--open { overflow: hidden; }` while the modal is open and restore it across Escape, close button, and overlay dismissal.
- Track both X and Y touch coordinates in a ref so only single-finger, predominantly horizontal swipes past the 45px threshold navigate, preserving `clientX === 0` starts and ignoring multi-touch/cancelled touches.
- Remove click-to-advance from `.lightbox-img-wrapper` and remove its `cursor: pointer`.
- Track the currently viewed artwork ID and return focus on `onAfterClose` to that artwork's thumbnail button.
- Ensure Left/Right arrow navigation (ignoring modified browser shortcuts), Escape dismissal, modal focus trapping, accessible names across all gallery and lightbox controls, and explicit high-contrast `:focus-visible` styles.
- Expand unit/integration tests in `src/App.test.js` covering all eight outcomes without altering JSON-LD width/height assertions.

## Out of Scope

- Replacing the `mdb-react-ui-kit` pair-chunked column grid with CSS Grid (tracked separately in issue #15).
- Editing artwork catalog text/descriptions or modifying `scripts/generate-artwork-files.js` and generated public files (`public/index.html`, `public/sitemap.xml`, `public/llms*.txt`, or `art.alt`).
- Changing the `mailto:` inquiry URL structure or recipient behavior.

## Capabilities

### New Capabilities

<!-- None -->

### Modified Capabilities

- `gallery`: the filter bar becomes a toggle-button group (`aria-pressed`) with accessible names and visible focus on all gallery controls.
- `lightbox`: background hidden from assistive technology, body scroll lock, scrollable content on short viewports, swipe that ignores vertical movement, no click-to-advance, modified arrow keys ignored, focus trap and focus return to the last viewed thumbnail, visible focus on all controls.

## Impact

- `src/components/Gallery.js`: `appElement` resolution, `role="group"` + `aria-pressed` filter bar, `onAfterClose` thumbnail focus restoration, X/Y touch ref swipe handling, click-to-advance removal, keyboard shortcut guard.
- `src/App.css`: `.ReactModal__Body--open` body scroll lock, `.lightbox-modal` scrolling and flex layout hardening, short/narrow viewport rules, and high-contrast `:focus-visible` styles on all controls.
- `src/App.test.js`: Integration and CSS invariant tests covering outcomes 1–8.
