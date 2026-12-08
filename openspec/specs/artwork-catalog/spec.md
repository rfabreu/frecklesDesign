# artwork-catalog Specification

## Purpose
Defines the single source of truth for Carla Antunes artwork metadata (`src/data/artworks.json`), its validation rules, and the plain-Node generator that produces derived `alt` text and public discovery files.

## Requirements

### Requirement: Catalog JSON structure and recognized fields
`scripts/generate-artwork-files.js` MUST validate that `src/data/artworks.json` is a non-empty JSON array of objects containing only the recognized fields `id`, `title`, `caption`, `medium`, `dimensions`, `sold`, `imageUrl`, `alt`, and `description`, rejecting unknown keys.

#### Scenario: Valid catalog structure passes check
- **WHEN** `validate(artworks)` inspects the current catalog using only recognized fields
- **THEN** it returns an empty error array

#### Scenario: Unknown field is rejected
- **WHEN** a catalog entry includes an unrecognized field such as `price`
- **THEN** `validate` returns an `unknown field` error and `renderAll` throws `Invalid artwork data`

### Requirement: Catalog field types and value constraints
Hand-edited string fields (`id`, `title`, `caption`, `medium`, `dimensions`, `imageUrl`, `description`) MUST be single-line non-empty strings. `id` MUST match `/^[a-z0-9-]+$/` and be unique, `dimensions` MUST match `/^(\d+)in x (\d+)in$/`, `medium` MUST exist in `MEDIA`, `sold` MUST be boolean, `imageUrl` MUST start with `https://`, and `alt` MUST be a string when present.

#### Scenario: Malformed values fail validation
- **WHEN** an entry has a duplicate `id`, multi-line text, unknown `medium`, non-boolean `sold`, malformed `dimensions`, or non-HTTPS `imageUrl`
- **THEN** `validate` reports all matching constraint errors and `renderAll` refuses to generate outputs

### Requirement: Derived alternative text generation
For each artwork entry, `deriveAlt(art)` MUST generate `alt` as `<caption>. <technique>, dimensions = <width>in X <height>in. <status>`, where `<technique>` is `MEDIA[art.medium].technique` (`Acrylic technique`) and `<status>` is `Private Collection / Sold.` if `sold` is `true` or `Available for sale.` if `false`.

#### Scenario: Available artwork alt text
- **WHEN** `deriveAlt` processes an artwork with `sold: false` and `dimensions: "24in x 30in"`
- **THEN** the returned string ends with `Acrylic technique, dimensions = 24in X 30in. Available for sale.`

#### Scenario: Sold artwork alt text
- **WHEN** `deriveAlt` processes an artwork with `sold: true` and `dimensions: "30in x 48in"`
- **THEN** the returned string ends with `Acrylic technique, dimensions = 30in X 48in. Private Collection / Sold.`

### Requirement: Deterministic multi-file generation from templates
Running `npm run generate` MUST validate `src/data/artworks.json` and render five files from `scripts/templates/`: `src/data/artworks.json` (canonical key order, derived `alt`, 2-space indent, trailing LF), `public/index.html`, `public/sitemap.xml`, `public/llms.txt`, and `public/llms-full.txt`. Each `{{KEY}}` token MUST be replaced once in a single pass.

#### Scenario: Updating catalog writes only changed artifacts
- **WHEN** an artwork's `caption`, `dimensions`, or `sold` status changes and `npm run generate` runs
- **THEN** the generator recomputes `alt` and overwrites only target files whose rendered contents differ from disk

#### Scenario: Placeholder-like artwork text is copied literally
- **WHEN** an artwork field contains literal `{{ARTWORK_COUNT}}` text
- **THEN** single-pass template substitution preserves `{{ARTWORK_COUNT}}` verbatim in the generated output

### Requirement: Output escaping and metric conversion
The generator MUST escape `<` as `\u003c` inside JSON-LD string literals (`jsonString`), escape `&`, `<`, `>`, `"`, and `'` in XML sitemap output (`escapeXml`), and convert inch dimensions to centimeters rounded to one decimal place (`inchesToCm`) for `public/llms-full.txt`.

#### Scenario: Escaping unsafe markup characters
- **WHEN** `jsonString('</script>')` or `escapeXml('Tom & Jerry <"Lisboa\'s">')` is called
- **THEN** `jsonString` returns the JSON string `"\u003c/script>"` (a single backslash) and `escapeXml` returns `Tom &amp; Jerry &lt;&quot;Lisboa&apos;s&quot;&gt;`

#### Scenario: Converting inch dimensions to centimeters
- **WHEN** `inchesToCm` converts `36` and `48`
- **THEN** it produces `91.4cm` and `121.9cm` respectively

### Requirement: Staleness detection and lifecycle hooks
Running `npm run generate:check` MUST validate `src/data/artworks.json` without writing files and exit with code 1 if any of the five generated files is missing or stale. `prestart` and `prebuild` MUST run `npm run generate`, and `src/generatedFiles.test.js` MUST fail on stale or hand-edited generated files.

#### Scenario: Hand-edited generated file fails check and tests
- **WHEN** `public/index.html` or `alt` in `src/data/artworks.json` is edited without running `npm run generate`
- **THEN** `npm run generate:check` exits with code 1 listing the stale file and `npm test -- --watchAll=false` fails
