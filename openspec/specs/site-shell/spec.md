# site-shell Specification

## Purpose
Defines the top-level page composition, fixed brand header, Connect & Commissions region, footer with accessible social links, and responsive mobile layout in `src/App.js`, `Header.js`, `Follow.js`, `Footer.js`, and `App.css`.

## Requirements

### Requirement: Page landmark composition
`App` (`src/App.js`) MUST render a single `<main>` container styled as a full-height vertical flex column (`min-height: 100vh`) inside a black (`black !important`) `body`, rendering `Header`, `Gallery`, `Follow`, and `Footer` in vertical order.

#### Scenario: Main page structure renders all shell sections
- **WHEN** `<App />` renders
- **THEN** `<main>` contains the `<header>` element (brand title and tagline), the `Artwork Gallery` region, the `Connect with Carla Antunes` region, and the `<footer>`

### Requirement: Fixed brand header and tagline
`Header` (`src/components/Header.js`) MUST render a fixed `<header className="App header">` (`80px` desktop height, `z-index: 9999`) containing a single `<h1>` (`CARLA ANTUNES / Freckles Design`) in `Cormorant Garamond` and a `<p className="brand-tagline">` reading `Contemporary Acrylic Paintings • Portuguese Heritage`.

#### Scenario: Header displays artist h1 and tagline
- **WHEN** the application renders
- **THEN** a level-1 heading displays `CARLA ANTUNES / Freckles Design` and the tagline displays `Contemporary Acrylic Paintings • Portuguese Heritage`

### Requirement: Connect and Commissions section links
`Follow` (`src/components/Follow.js`) MUST render `<section className="connect-section" aria-label="Connect with Carla Antunes">` with `<h2>Connect & Commissions</h2>`, subtitle, and three action links: `Email Carla Antunes`, `Follow @_freckles_design on Instagram` (`_blank`, `noopener noreferrer`), and `View Carla Antunes on Linktree` (`_blank`, `noopener noreferrer`).

#### Scenario: Connect region exposes accessible contact and social links
- **WHEN** the Connect region is queried by role
- **THEN** region `Connect with Carla Antunes` contains accessible links `Email Carla Antunes`, `Follow @_freckles_design on Instagram`, and `View Carla Antunes on Linktree`

### Requirement: Footer social links with accessible names
`Footer` (`src/components/Footer.js`) MUST render a `<footer>` containing three social icon links (`target="_blank"`, `rel="noopener noreferrer"`, decorative icons with `aria-hidden="true"`): `Carla Antunes on Instagram` (`https://www.instagram.com/carlacaetano.antunes/`), `Carla Antunes on LinkedIn` (`https://www.linkedin.com/in/carlacaetano/`), and `Carla Antunes on Behance` (`https://www.behance.net/eutenhosardas`).

#### Scenario: Footer social links carry accessible names
- **WHEN** the footer renders
- **THEN** links named `Carla Antunes on Instagram`, `Carla Antunes on LinkedIn`, and `Carla Antunes on Behance` point to their respective external URLs

### Requirement: Footer copyright and developer attribution
`Footer` (`src/components/Footer.js`) MUST render a dynamic current-year copyright notice (`© <year> Freckles Design`, a line break, then `All rights reserved`) and an attribution link `Developed by: OrangeCat Labs` (`https://orangecatlabs.ca`, `target="_blank"`, `rel="noopener noreferrer"`).

#### Scenario: Footer displays copyright and OrangeCat Labs link
- **WHEN** the footer renders
- **THEN** the current year copyright text and the `Developed by: OrangeCat Labs` link are present

### Requirement: Responsive layout below 767px
Below `max-width: 767px`, `src/App.css` MUST adapt typography and spacing (`.header` height `75px`, compact filter pills, `55vh` max lightbox stage/image height, `36px` lightbox nav buttons), stack `.connect-actions` vertically with full-width `.connect-pill` links, and stack `footer` vertically with centered alignment.

#### Scenario: Mobile styles adjust layout below 767px
- **WHEN** viewport width is `767px` or narrower
- **THEN** the `@media only screen and (max-width: 767px)` rules apply stacked column flex layout to `.connect-actions` and `footer` and constrain lightbox stage height to `55vh`
