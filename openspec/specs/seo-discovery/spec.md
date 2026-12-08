# seo-discovery Specification

## Purpose
Defines search engine, social preview, structured data (Schema.org JSON-LD), crawler, LLM discovery (`llms.txt` / `llms-full.txt`), and custom domain (`CNAME`) assets served from `public/`.

## Requirements

### Requirement: HTML head metadata, canonical link, and social previews
`public/index.html` (generated from `scripts/templates/index.html`) MUST include title `Carla Antunes | Freckles Design`, `description`, `author`, `keywords`, geo tags (`CA-ON`, `Toronto`), canonical `https://frecklesdesign.ca/`, alternate `llms.txt` link, Cloudinary/Google Fonts resource hints, and Open Graph plus Twitter `summary_large_image` tags.

#### Scenario: Head tags expose canonical, LLM alternate, and social metadata
- **WHEN** `public/index.html` is inspected
- **THEN** it includes `<link rel="canonical" href="https://frecklesdesign.ca/" />`, `<link rel="alternate" type="text/plain" href="https://frecklesdesign.ca/llms.txt" title="LLM Context" />`, and Open Graph and Twitter preview metadata

### Requirement: Schema.org JSON-LD graph structure
`public/index.html` MUST embed a JSON-LD `@graph` containing `WebSite` (`#website`, `inLanguage: ["en", "pt"]`), `Person` (`#artist`, Carla Antunes with `sameAs` social URLs and Portugal/Canada nationality), and `ItemList` (`#artworks`) whose `numberOfItems` and `itemListElement` count match `src/data/artworks.json`.

#### Scenario: Graph contains WebSite, Person, and ItemList nodes
- **WHEN** the inline JSON-LD script in `public/index.html` is parsed
- **THEN** `@graph` contains `WebSite`, `Person`, and `ItemList` with `numberOfItems` equal to the catalog length

### Requirement: VisualArtwork JSON-LD items and price-on-request Offers
Each `ListItem` in `ItemList` MUST contain a `VisualArtwork` (`#artwork-<id>`, `name`, `artMedium`, `artform: "Painting"`, inch `width`/`height`, `image`, `description: art.alt`, `creator`) whose `offers` `Offer` carries ONLY `availability` (`https://schema.org/InStock` or `https://schema.org/SoldOut`) and `url` (`https://frecklesdesign.ca/`).

#### Scenario: VisualArtwork Offer omits price fields
- **WHEN** each `VisualArtwork` entry in `public/index.html` is inspected
- **THEN** `offers['@type']` is `Offer`, `offers.availability` matches `sold`, `offers.url` is `https://frecklesdesign.ca/`, and `price`, `priceCurrency`, and `priceSpecification` are absent

### Requirement: Image sitemap generation
`public/sitemap.xml` (generated from `scripts/templates/sitemap.xml`) MUST declare `sitemap/0.9` and `sitemap-image/1.1` namespaces for `https://frecklesdesign.ca/` and include one `<image:image>` entry per catalog item with XML-escaped `<image:loc>`, `<image:title>` (`<title> - Original <medium> by Carla Antunes`), and `<image:caption>` (`<caption>. <technique>, <dimensions>.`), preserving `<lastmod>` from the template.

#### Scenario: Sitemap lists every artwork image entry
- **WHEN** `public/sitemap.xml` is generated from `src/data/artworks.json`
- **THEN** it contains one `<image:image>` block per artwork with escaped location, title, and caption fields

### Requirement: Robots crawler policy
`public/robots.txt` MUST allow `/` for `*`, `Googlebot`, `Bingbot`, and named AI/LLM crawlers (`GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `ClaudeBot`, `Claude-Web`, `PerplexityBot`, `Google-Extended`, `Applebot-Extended`, `Amazonbot`, `cohere-ai`), and MUST specify `Sitemap: https://frecklesdesign.ca/sitemap.xml` and `LLMs-Txt: https://frecklesdesign.ca/llms.txt`.

#### Scenario: Robots allows standard and LLM crawlers
- **WHEN** `public/robots.txt` is fetched
- **THEN** all listed user-agents have `Allow: /` and both `Sitemap` and `LLMs-Txt` directives point to `https://frecklesdesign.ca/`

### Requirement: Summary LLM manifest (llms.txt)
`public/llms.txt` MUST be generated from `scripts/templates/llms.txt` and `src/data/artworks.json`, providing artist overview, static themes prose, inquiry links, a link to `llms-full.txt`, and a generated portfolio bullet list (`Title | dimensions | medium | Available/SOLD`).

#### Scenario: Portfolio bullets update with catalog
- **WHEN** `npm run generate` runs after changing an artwork's status or dimensions
- **THEN** `public/llms.txt` updates the matching bullet line under `## Artwork Portfolio (Selection)`

### Requirement: Complete LLM catalog (llms-full.txt)
`public/llms-full.txt` MUST be generated from `scripts/templates/llms-full.txt` and `src/data/artworks.json`, providing artist biography, social links, purchasing notes, and numbered catalog entries with `ID`, `Title`, `Medium`, `Dimensions` (inches and cm), `Status` (`Available for purchase` or `SOLD (Private Collection)`), `Image URL`, and `Description & Symbolism`.

#### Scenario: Full catalog entries include metric dimensions and status
- **WHEN** `npm run generate` renders `public/llms-full.txt`
- **THEN** each numbered entry includes both inch and centimeter dimensions and its current availability status

### Requirement: Custom domain CNAME preservation
`public/CNAME` MUST contain `frecklesdesign.ca` so Create React App copies it into `build/CNAME` for GitHub Pages custom domain routing.

#### Scenario: CNAME specifies custom domain
- **WHEN** `public/CNAME` is read or copied by a production build
- **THEN** its content is `frecklesdesign.ca`
