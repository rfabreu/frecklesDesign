# artwork-inquiry Specification

## Purpose
Defines how visitors initiate acquisition and commission inquiries via mailto links on available gallery cards, inside the lightbox modal, and in the Connect & Commissions section, without displaying numeric prices.

## Requirements

### Requirement: Pre-populated artwork mailto URL construction
For an available artwork, `createInquiryUrl(art)` in `src/components/Gallery.js` MUST build a `mailto:carla@frecklesdesign.ca` URL with URL-encoded `subject` (`Inquiry: <title> (Freckles Design)`) and `body` naming `<title>`, `<dimensions>`, and `<medium>` and requesting pricing, framing, and delivery options.

#### Scenario: Generating an inquiry link for an available painting
- **WHEN** `createInquiryUrl` is evaluated for an available painting
- **THEN** the `href` starts with `mailto:carla@frecklesdesign.ca?subject=` and encodes the painting's title, dimensions, and medium in the `body` query parameter

### Requirement: Available artwork inquiry CTAs on cards and in lightbox
When `art.sold` is `false`, the gallery card MUST render an `<a>` link (`aria-label="Inquire about <title>"`, visible text `Inquire`) pointing to `createInquiryUrl(art)`, and the lightbox MUST render an `<a>` link (`Inquire to Acquire This Piece`) pointing to `createInquiryUrl(currentArt)`. No numeric price SHALL be displayed anywhere in the UI.

#### Scenario: Available artwork shows card and lightbox inquiry links
- **WHEN** an artwork with `sold: false` is rendered in the gallery and opened in the lightbox
- **THEN** its card shows the `Inquire` link and the lightbox displays `Inquire to Acquire This Piece`, both targeting `createInquiryUrl`

### Requirement: Sold artwork card omission and lightbox commission CTA
When `art.sold` is `true`, the gallery card MUST NOT render an inline `Inquire` link, and the lightbox MUST render an `<a>` link (`Inquire About a Custom Commission`) pointing to `mailto:carla@frecklesdesign.ca?subject=Commission%20Inquiry%20(Freckles%20Design)` instead of an acquisition link.

#### Scenario: Sold artwork offers commission inquiry only in lightbox
- **WHEN** an artwork with `sold: true` is rendered in the gallery and opened in the lightbox
- **THEN** its card omits the `Inquire` link and its lightbox renders `Inquire About a Custom Commission` with the commission mailto `href`

### Requirement: Connect and Commissions general email CTA
The `Follow` section (`src/components/Follow.js`) MUST render a primary `mailto:carla@frecklesdesign.ca?subject=Art%20Inquiry%20(Freckles%20Design)` link with `aria-label="Email Carla Antunes"` displaying `carla@frecklesdesign.ca`.

#### Scenario: General inquiry link in Connect section
- **WHEN** the page renders the Connect & Commissions region
- **THEN** a link with accessible name `Email Carla Antunes` points to `mailto:carla@frecklesdesign.ca?subject=Art%20Inquiry%20(Freckles%20Design)`
