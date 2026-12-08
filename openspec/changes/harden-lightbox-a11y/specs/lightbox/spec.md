# Lightbox Specification Delta

## Purpose

Defines accessibility, scroll management, gesture handling, keyboard navigation, and focus lifecycle guarantees for the full-screen artwork lightbox modal.

## ADDED Requirements

### Requirement: Assistive technologies are isolated from background page content while lightbox is open
The lightbox modal MUST NOT set `ariaHideApp={false}` and MUST configure `appElement` so the application root (or `<main>` fallback when `#root` is absent) receives `aria-hidden="true"` while the lightbox is open and has `aria-hidden` removed when the lightbox closes.

#### Scenario: App root is hidden on open and restored on close
- **WHEN** a visitor opens the lightbox from a gallery thumbnail
- **THEN** the application root has `aria-hidden="true"` while the dialog remains exposed to assistive technologies, and removing the dialog restores the root without `aria-hidden`

### Requirement: Lightbox content remains reachable on short and narrow viewports
`.lightbox-modal` MUST support internal vertical scrolling (`max-height: 100%`, `overflow-y: auto`, `overscroll-behavior: contain`) with non-shrinking layout regions and responsive stage height constraints (`@media (max-height: 500px)` and mobile breakpoints) so the artwork title, metadata, and inquiry CTA remain reachable without clipping and navigation buttons retain their aspect ratio.

#### Scenario: Caption and CTA remain reachable by scrolling inside the modal on short viewports
- **WHEN** the lightbox is viewed on a short or narrow viewport such as `360x560` or `560x360`
- **THEN** `.lightbox-modal` scrolls vertically inside the viewport so the full caption and inquiry/commission CTA can be scrolled into view without horizontal overflow or squished navigation buttons

### Requirement: Background body scroll is locked while the lightbox is open
Opening the lightbox MUST lock `document.body` scrolling via `.ReactModal__Body--open` (`overflow: hidden`) and MUST restore scrolling upon closing via Escape, the close button, or clicking the modal overlay.

#### Scenario: Body scroll lock is applied when open and removed on every close path
- **WHEN** the lightbox is opened and subsequently closed via Escape, the close button, or the overlay backdrop
- **THEN** `document.body` receives `ReactModal__Body--open` while open and has `ReactModal__Body--open` removed immediately upon closing in all three cases

### Requirement: Touch swipe navigation tracks horizontal and vertical displacement
Touch swipe handling in the lightbox MUST track both `clientX` and `clientY` for single-finger gestures without falsy-zero bugs so touches starting at `clientX === 0` work, while vertical, mostly-vertical, 45-degree diagonal, short horizontal (`<= 45px`), multi-touch, or cancelled gestures never change the artwork.

#### Scenario: Horizontal swipe navigates while vertical and edge cases are ignored
- **WHEN** a single-finger swipe moves horizontally farther than vertically and past `45px` (including starting at `x = 0`)
- **THEN** the lightbox advances or goes back in the swipe direction, whereas vertical, diagonal (`|dx| <= |dy|`), short, multi-touch, or cancelled gestures leave the displayed artwork unchanged

### Requirement: Clicking the lightbox image does not change artworks
Clicking or tapping the enlarged artwork image or its wrapper container MUST NOT advance to the next artwork; navigation occurs exclusively through the Previous/Next buttons, Left/Right arrow keys, and horizontal swipe gestures.

#### Scenario: Clicking the enlarged artwork image keeps the current artwork open
- **WHEN** a visitor clicks the image or image wrapper inside the open lightbox
- **THEN** the lightbox counter and displayed artwork remain unchanged

### Requirement: Focus returns to the thumbnail of the currently viewed artwork on close
When the lightbox closes, focus MUST return to the gallery thumbnail button corresponding to the artwork that was most recently viewed in the lightbox, even if the user navigated to a different artwork before closing.

#### Scenario: Focus follows navigation to the viewed artwork's thumbnail
- **WHEN** a visitor opens artwork A, navigates to artwork B via Next/Previous or Arrow keys, and closes the lightbox
- **THEN** focus moves to artwork B's thumbnail button once the dialog closes

### Requirement: Lightbox supports keyboard navigation, focus trapping, visible focus styles, and accessible control names
While open, the lightbox MUST navigate on unmodified `ArrowLeft`/`ArrowRight` keys, close on `Escape`, trap `Tab`/`Shift+Tab` focus within the dialog, give every control a non-empty accessible name, and preserve high-contrast `:focus-visible` indicators on all controls including `.btn.btn-inquire` and `.btn.btn-commission`.

#### Scenario: Keyboard navigation, focus trap wrap-around, and accessible controls work together
- **WHEN** the lightbox is open and a user presses `ArrowRight`, `ArrowLeft`, `Tab`, `Shift+Tab`, and `Escape`
- **THEN** arrow keys navigate artworks (wrapping around), `Tab`/`Shift+Tab` cycle focus exclusively within the dialog's controls, every control has an accessible name and `:focus-visible` style, and `Escape` closes the modal
