# Tasks

## 1. Rebase and Accessibility Hardening

- [x] 1.1 Rebase `fix/lightbox-a11y-and-ux` onto `origin/develop` cleanly alongside the artwork data generator
- [x] 1.2 Ensure `Modal` hides `#root` (with safe `<main>`/host fallback) from assistive tech while open and restores `aria-hidden` on close
- [x] 1.3 Harden gallery filter bar as a `role="group"` button group with `aria-pressed` and live artwork counts

## 2. Lightbox Layout, Scroll Lock, Gestures, and Focus Lifecycle

- [x] 2.1 Ensure `.lightbox-modal` scrolls vertically on short/narrow viewports (`360x560`, `560x360`, `@media (max-height: 500px)`) without clipping captions/CTA or squishing nav buttons
- [x] 2.2 Lock `document.body` scroll via `.ReactModal__Body--open` while open and restore on Escape, close button, and overlay dismissal
- [x] 2.3 Harden X/Y touch swipe navigation (including `x=0`, multi-touch guard, `onTouchCancel`) and keep image clicks non-navigating
- [x] 2.4 Return focus on `onAfterClose` to the thumbnail button of the artwork currently displayed
- [x] 2.5 Ensure keyboard arrows (without hijacking modified shortcuts), Escape, focus trapping, accessible control names, and explicit `:focus-visible` styles (overriding Bootstrap `.btn:focus-visible`)

## 3. Tests and OpenSpec Documentation

- [x] 3.1 Add and update `src/App.test.js` assertions covering outcomes 1–8 without modifying JSON-LD width/height assertions
- [x] 3.2 Author `openspec/changes/harden-lightbox-a11y/` (`proposal.md`, `specs/gallery/spec.md`, `specs/lightbox/spec.md`, `tasks.md`)

## 4. Review fixes

- [x] 4.1 Assert each modified arrow key (Alt, Ctrl, Meta; left and right) separately, so ignored keys can't cancel each other out
- [x] 4.2 Test Escape pressed inside the dialog (the path browsers use), including focus return
- [x] 4.3 Rewrite the delta specs as MODIFIED/REMOVED/ADDED against the baseline `gallery` and `lightbox` specs

## 5. Verification Gate

- [x] 5.1 Run `npm ci` and `npm test -- --watchAll=false` with all tests passing and zero snapshots
- [x] 5.2 Run `CI=true npm run build`, verify `build/{CNAME,sitemap.xml,robots.txt,llms.txt,llms-full.txt}`, confirm `npm run generate:check` exits 0, and confirm clean `git status`
- [x] 5.3 Exercise the built app in a live browser (done in the Claude adversarial review: Chromium against `npx serve -s build`, at 1280x800, 360x560 and 560x360), verifying open/close, keyboard arrows/Escape/Tab focus trap, focus styles, focus return, body scroll lock, and `360x560` / `560x360` viewports
