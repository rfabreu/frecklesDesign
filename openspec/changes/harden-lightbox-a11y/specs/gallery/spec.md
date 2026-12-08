## REMOVED Requirements

### Requirement: Gallery landmark and filter tablist
**Reason**: The filter bar claimed tab semantics without tab keyboard behavior. It is now a toggle-button group.
**Migration**: Replaced by the ADDED requirement "Filter bar is a toggle-button group with counts".

### Requirement: Status tab filtering and lightbox reset
**Reason**: The selected filter is now exposed with `aria-pressed` instead of `aria-selected`.
**Migration**: Replaced by the ADDED requirement "Status filtering and lightbox reset".

## ADDED Requirements

### Requirement: Filter bar is a toggle-button group with counts
The gallery MUST be a labelled region (`Artwork Gallery`) containing a labelled group of three toggle buttons, `All Works (<total>)`, `Available for Acquisition (<available>)` and `Private Collection (<sold>)`, each exposing its state with `aria-pressed`. The bar MUST NOT use tab or tablist roles.

#### Scenario: Default state of the filter bar
- **WHEN** the gallery renders
- **THEN** a group with the three filter buttons is present, no `tablist` or `tab` roles exist, and only `All Works (<total>)` has `aria-pressed="true"`

### Requirement: Status filtering and lightbox reset
Activating a filter button MUST make it the only pressed button, show only the matching artworks (all, unsold, or sold), and clear any lightbox selection.

#### Scenario: Selecting a filter
- **WHEN** a user activates `Available for Acquisition (<available>)`
- **THEN** that button has `aria-pressed="true"`, the other two have `aria-pressed="false"`, and only available artworks are shown

### Requirement: Gallery controls have accessible names and visible focus styles
Every interactive gallery control (filter buttons, thumbnail buttons and card inquiry links) MUST have a non-empty accessible name and show a visible focus indicator when focused by keyboard.

#### Scenario: Tabbing through gallery controls
- **WHEN** a keyboard user tabs through the filter buttons, thumbnail buttons and card inquiry links
- **THEN** each control has a distinct accessible name and a visible focus outline
