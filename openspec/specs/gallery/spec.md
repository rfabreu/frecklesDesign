# gallery Specification

## Purpose
Defines the artwork gallery section, acquisition-status filter tabs with counts, responsive multi-column card layout, image rendering, and keyboard-accessible thumbnail controls in `src/components/Gallery.js`.

## Requirements

### Requirement: Gallery landmark and filter tablist
The gallery MUST render `<section className="img-gallery" aria-label="Artwork Gallery">` containing a `role="tablist"` bar (`aria-label="Filter artworks by acquisition status"`) with three native `<button type="button" role="tab">` tabs showing live counts: `All Works (<total>)`, `Available for Acquisition (<availableCount>)`, and `Private Collection (<soldCount>)`.

#### Scenario: Filter tabs display accurate live counts
- **WHEN** the gallery renders from `src/data/artworks.json`
- **THEN** the `All Works`, `Available for Acquisition`, and `Private Collection` tabs display total, unsold, and sold counts respectively

### Requirement: Status tab filtering and lightbox reset
The `All Works` tab MUST be active by default (`aria-selected="true"`). Clicking any status tab MUST set `aria-selected="true"` on the selected tab, filter visible artworks (`all`, `!art.sold`, or `art.sold`), and clear any open lightbox selection (`selectedIndex` set to `null`).

#### Scenario: Filtering artworks by acquisition status
- **WHEN** the visitor clicks `Available for Acquisition`, `Private Collection`, or `All Works`
- **THEN** only matching artworks render as `<article>` cards and any active lightbox selection resets to `null`

### Requirement: Responsive multi-column grid and artwork cards
Visible artworks MUST be partitioned sequentially into pairs (`columns`) inside an `MDBRow`, with each pair rendered in an `MDBCol` configured with `lg={4}` and `md={colIndex % 3 === 0 ? 12 : undefined}`. Each `<article className="gallery-item mb-5">` MUST display a corner `.card-badge` (`Available` or `Private Collection`), an `<h3>` title, and `<p>` metadata (`<medium> - <dimensions>`) with `<strong className="sold">(SOLD)</strong>` when `art.sold` is `true`.

#### Scenario: Card badge and sold metadata
- **WHEN** an artwork has `sold: true`
- **THEN** its card renders the `Private Collection` badge and `(SOLD)` next to its medium and dimensions

#### Scenario: Column pairing layout
- **WHEN** artworks are rendered in the gallery grid
- **THEN** every consecutive pair of visible artworks is grouped in one `MDBCol` column container

### Requirement: Thumbnail image rendering and loading strategy
Each gallery thumbnail MUST render an `<img>` with `id="thumb-alt-<art.id>"`, `src={art.imageUrl}` (using the URL verbatim from `src/data/artworks.json`), and `alt={art.alt}`. Only the first item in the first column (`colIndex === 0 && itemIndex === 0`) MUST use `loading="eager"`; all other thumbnails MUST use `loading="lazy"`.

#### Scenario: Eager first image and lazy subsequent images
- **WHEN** the gallery renders multiple artworks
- **THEN** only the first artwork thumbnail has `loading="eager"` and all remaining thumbnails have `loading="lazy"`

### Requirement: Keyboard-accessible thumbnail buttons with visible focus
Each thumbnail image MUST be wrapped inside a native `<button type="button" className="gallery-thumb-btn">` with `aria-label="View <title> in full screen"` and `aria-describedby="thumb-alt-<art.id>"` referencing the inner `<img>` so the button exposes `art.alt` as its accessible description. On `:focus-visible`, the button MUST apply a `3px solid #38bdf8` outline (`outline-offset: -3px`) and `brightness(75%)` filter to the inner image.

#### Scenario: Thumbnail button exposes accessible name and description
- **WHEN** the gallery renders an artwork thumbnail
- **THEN** the `<button type="button">` has accessible name `View <title> in full screen`, an accessible description matching `art.alt`, and opens the lightbox when activated

#### Scenario: Keyboard focus visibility on thumbnail
- **WHEN** a user navigates to a thumbnail button via keyboard focus (`:focus-visible`)
- **THEN** the button suppresses its default browser outline and highlights the wrapped image with a visible `#38bdf8` outline
