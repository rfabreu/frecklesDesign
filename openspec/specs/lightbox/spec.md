# lightbox Specification

## Purpose
Defines the interactive full-screen artwork viewer modal (`react-modal`) in `src/components/Gallery.js`, including open/close lifecycle, button/keyboard/touch navigation, metadata presentation, and modal accessibility behavior.

## Requirements

### Requirement: Lightbox modal lifecycle and configuration
The lightbox MUST use `react-modal` configured with `Modal.setAppElement('#root')` when `#root` exists in the DOM, `contentLabel="Artwork Lightbox"`, and `ariaHideApp={false}`. Clicking a gallery thumbnail MUST open the modal (`role="dialog"`) at that artwork's index within `visibleArtworks`. Activating the close button (`aria-label="Close full artwork view"`), pressing `Escape`, or triggering `onRequestClose` (including overlay click) MUST close the modal by setting `selectedIndex` to `null`.

#### Scenario: Opening and closing the lightbox via buttons
- **WHEN** the user activates a thumbnail button and then activates the `Close full artwork view` button
- **THEN** a `dialog` opens at that artwork's index and closes (`role="dialog"` removed) on close activation

#### Scenario: Closing the lightbox with Escape
- **WHEN** the lightbox is open and the user presses the `Escape` key
- **THEN** the lightbox closes and `role="dialog"` is no longer in the document

### Requirement: Lightbox artwork view and metadata caption
When open, the lightbox MUST display a polite live counter (`aria-live="polite"`) formatted as `<selectedIndex + 1> / <visibleArtworks.length>`, the artwork image (`src={currentArt.imageUrl}`, `alt={currentArt.alt}`), an `<h2>` title, a status badge (`Available for Acquisition` or `Private Collection / Sold`), and `<medium> • <dimensions>`.

#### Scenario: Displaying counter and artwork details
- **WHEN** the first artwork of the unfiltered `All Works` view (N artworks) is opened
- **THEN** the counter displays `1 / N` alongside the artwork's image, `<h2>` title, status badge, medium, and dimensions

### Requirement: Button, click, keyboard, and swipe navigation
While the lightbox is open, the user MUST be able to cycle forward and backward across `visibleArtworks` (wrapping modulo `visibleArtworks.length`) via the `Next artwork` and `Previous artwork` buttons, clicking `.lightbox-img-wrapper` (advances next), pressing `ArrowRight` or `ArrowLeft` on `window`, or swiping horizontally past `45px` (`minSwipeDistance = 45`) on `.lightbox-container`.

#### Scenario: Wrapping navigation via buttons and arrow keys
- **WHEN** the lightbox is open on the first artwork and the user presses `ArrowLeft` or clicks `Previous artwork`
- **THEN** the lightbox wraps around to the last artwork in `visibleArtworks`

#### Scenario: Touch swipe navigation
- **WHEN** the user swipes horizontally on `.lightbox-container` with `touchStart - touchEnd` exceeding `45px` (left swipe) or less than `-45px` (right swipe)
- **THEN** the lightbox advances to the next artwork on left swipe or returns to the previous artwork on right swipe

### Requirement: Lightbox control semantics and focus styling
The close, previous, and next controls MUST be native `<button type="button">` elements with explicit `aria-label` attributes (`Close full artwork view`, `Previous artwork`, `Next artwork`). The `.lightbox-modal` element sets `outline: none`, and lightbox controls use browser-default focus outlines.

#### Scenario: Accessible names on modal controls
- **WHEN** the lightbox is open
- **THEN** screen readers and queries find `<button type="button">` controls named `Close full artwork view`, `Previous artwork`, and `Next artwork` inside the `Artwork Lightbox` dialog

### Requirement: Default modal focus handling without background hiding or scroll lock
Focus handling MUST be `react-modal`'s default: focus moves into the dialog on open, Tab is trapped inside it, and focus returns to the triggering thumbnail on close. Because of `ariaHideApp={false}`, the page behind the dialog is NOT `aria-hidden`, and body scroll is NOT locked (no CSS rule targets `ReactModal__Body--open`).

#### Scenario: Background stays exposed while the lightbox is open
- **WHEN** the lightbox is open
- **THEN** focus is inside the dialog, `#root` has no `aria-hidden` attribute, and the page behind the dialog can still scroll
