# Gallery Specification Delta

## Purpose

Defines accessibility semantics, status filtering behavior, and keyboard focus indicators for the portfolio artwork gallery and its filter bar.

## ADDED Requirements

### Requirement: Filter bar exposes toggle button group semantics with counts
The gallery status filter bar SHALL render as a `role="group"` container containing native `<button type="button">` controls (`All Works`, `Available for Acquisition`, `Private Collection`), each exposing its active state via `aria-pressed` (`"true"` or `"false"`) and retaining its live artwork count, without using `role="tablist"` or `role="tab"`.

#### Scenario: Filter buttons expose group role, aria-pressed, and counts
- **WHEN** the gallery renders in its default state
- **THEN** a `role="group"` filter bar is present, no `tablist` or `tab` roles exist, `All Works (<total>)` has `aria-pressed="true"`, and `Available for Acquisition (<available>)` and `Private Collection (<sold>)` have `aria-pressed="false"`

#### Scenario: Selecting a filter updates aria-pressed and displayed artworks
- **WHEN** a user activates `Available for Acquisition (<available>)`
- **THEN** that button updates to `aria-pressed="true"`, the other filter buttons have `aria-pressed="false"`, and only available artworks are shown

### Requirement: Gallery controls have accessible names and visible focus styles
Every interactive gallery control (filter buttons, thumbnail buttons, and card inquiry links) MUST expose a non-empty accessible name and render a visible `:focus-visible` indicator when focused by keyboard.

#### Scenario: Gallery thumbnails and inquiry links expose accessible names and focus indicators
- **WHEN** a user tabs through the filter buttons, thumbnail buttons, and card inquiry links
- **THEN** each control reports a distinct accessible name (`View <title> in full screen`, `Inquire about <title>`, or filter label with count) and matches an explicit `:focus-visible` outline rule
