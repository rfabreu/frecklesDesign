## MODIFIED Requirements

### Requirement: Lightbox modal lifecycle and configuration
The lightbox MUST be a modal dialog with the accessible name `Artwork Lightbox`. Activating a gallery thumbnail MUST open it on that artwork within the currently filtered set. Activating the close button (`Close full artwork view`), pressing `Escape`, or clicking the overlay MUST close it.

#### Scenario: Opening and closing the lightbox via buttons
- **WHEN** the user activates a thumbnail button and then activates the `Close full artwork view` button
- **THEN** a `dialog` opens at that artwork's index and closes (`role="dialog"` removed) on close activation

#### Scenario: Closing the lightbox with Escape
- **WHEN** the lightbox is open and the user presses the `Escape` key
- **THEN** the lightbox closes and `role="dialog"` is no longer in the document

#### Scenario: Escape pressed while focus is inside the dialog
- **WHEN** focus is inside the open lightbox and the user presses `Escape`
- **THEN** the lightbox closes once and focus returns to a gallery thumbnail

### Requirement: Lightbox control semantics and focus styling
The close, previous, and next controls MUST be native buttons with the accessible names `Close full artwork view`, `Previous artwork`, and `Next artwork`. Every lightbox control, including the inquiry and commission call-to-action links, MUST show a visible, high-contrast focus indicator when focused by keyboard.

#### Scenario: Accessible names on modal controls
- **WHEN** the lightbox is open
- **THEN** screen readers and queries find `<button type="button">` controls named `Close full artwork view`, `Previous artwork`, and `Next artwork` inside the `Artwork Lightbox` dialog

#### Scenario: Keyboard focus is visible on every lightbox control
- **WHEN** a keyboard user tabs through the open lightbox
- **THEN** the close, previous, next and call-to-action controls each show a visible focus outline that the site's button styles do not suppress

## REMOVED Requirements

### Requirement: Button, click, keyboard, and swipe navigation
**Reason**: Clicking the image no longer advances, swipe now checks vertical movement, and modified arrow keys are ignored.
**Migration**: Replaced by the ADDED requirements "Lightbox navigation via buttons, arrow keys and horizontal swipe" and "Clicking the lightbox image does not change artworks".

### Requirement: Default modal focus handling without background hiding or scroll lock
**Reason**: The page behind the lightbox is now hidden from assistive technology, body scroll is locked, and focus returns to the thumbnail of the artwork last viewed rather than the one that opened the lightbox.
**Migration**: Replaced by the ADDED requirements for background isolation, body scroll lock, focus trapping and focus return.

## ADDED Requirements

### Requirement: Lightbox navigation via buttons, arrow keys and horizontal swipe
While the lightbox is open, the user MUST be able to move to the next and previous artwork in the filtered set, wrapping at both ends, using the `Next artwork` / `Previous artwork` buttons and the unmodified `ArrowRight` / `ArrowLeft` keys. Arrow keys combined with Alt, Ctrl or Meta MUST NOT change the artwork, so browser shortcuts keep working.

#### Scenario: Wrapping navigation via buttons and arrow keys
- **WHEN** the lightbox is open on the first artwork and the user presses `ArrowLeft` or clicks `Previous artwork`
- **THEN** the lightbox wraps around to the last artwork in the filtered set

#### Scenario: Modified arrow keys are ignored
- **WHEN** the user presses `ArrowLeft` or `ArrowRight` together with Alt, Ctrl or Meta
- **THEN** the displayed artwork does not change

### Requirement: Touch swipe changes artwork only on a clear horizontal swipe
A single-finger swipe MUST change the artwork only when it moves farther horizontally than vertically and more than 45px horizontally, including swipes that start at the left screen edge (x = 0). Vertical or diagonal movement, short swipes, multi-touch gestures and cancelled touches MUST NOT change the artwork.

#### Scenario: Horizontal swipe navigates
- **WHEN** a single-finger swipe moves more than 45px horizontally and farther horizontally than vertically, including one starting at x = 0
- **THEN** a left swipe shows the next artwork and a right swipe shows the previous one

#### Scenario: Vertical, short, multi-touch and cancelled gestures are ignored
- **WHEN** a gesture is mostly vertical or diagonal, moves 45px or less horizontally, uses more than one finger, or is cancelled
- **THEN** the displayed artwork does not change

### Requirement: Clicking the lightbox image does not change artworks
Clicking or tapping the enlarged artwork image or the area around it MUST NOT change the displayed artwork.

#### Scenario: Clicking the enlarged artwork keeps the current artwork open
- **WHEN** a visitor clicks the image or its surrounding area inside the open lightbox
- **THEN** the counter and the displayed artwork stay the same

### Requirement: Page behind the lightbox is hidden from assistive technology
While the lightbox is open, the rest of the page MUST be hidden from assistive technology (`aria-hidden="true"` on the application root) and the dialog MUST be marked modal. Closing the lightbox MUST restore the page.

#### Scenario: App root is hidden on open and restored on close
- **WHEN** a visitor opens the lightbox and then closes it
- **THEN** the application root has `aria-hidden="true"` while the dialog is open, and no `aria-hidden` after it closes

### Requirement: Body scroll is locked while the lightbox is open
The page behind the lightbox MUST NOT scroll while the lightbox is open, and scrolling MUST be restored after it closes, whichever way it is closed (Escape, close button or overlay).

#### Scenario: Scroll lock applies on open and lifts on every close path
- **WHEN** the lightbox is opened and then closed via Escape, the close button, or the overlay
- **THEN** the page cannot scroll while it is open and can scroll again after each kind of close

### Requirement: Lightbox content remains reachable on short and narrow viewports
On short or narrow viewports (for example 360x560 and 560x360), the lightbox MUST scroll inside itself so the title, details and call-to-action can always be reached, without horizontal overflow or distorted navigation buttons.

#### Scenario: Caption and call-to-action are reachable on a short viewport
- **WHEN** the lightbox is shown at 360x560 or 560x360
- **THEN** scrolling inside the lightbox brings the full caption and call-to-action into view, with no horizontal overflow and circular navigation buttons

### Requirement: Focus is trapped in the lightbox and returns to the last viewed thumbnail
While open, `Tab` and `Shift+Tab` MUST cycle only through the lightbox's controls. On close, focus MUST return to the gallery thumbnail of the artwork that was displayed last, even if the visitor navigated away from the artwork that opened the lightbox.

#### Scenario: Focus trap wraps around
- **WHEN** the lightbox is open and the user presses `Tab` past the last control or `Shift+Tab` before the first
- **THEN** focus wraps to the other end of the lightbox's controls and never reaches the page behind

#### Scenario: Focus follows navigation to the viewed artwork's thumbnail
- **WHEN** a visitor opens artwork A, navigates to artwork B, and closes the lightbox
- **THEN** focus moves to artwork B's thumbnail button
