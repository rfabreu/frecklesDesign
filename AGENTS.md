# AGENTS.md

## Project Overview

Freckles Design (`https://frecklesdesign.ca`, repo `rfabreu/frecklesDesign`) is a React 18 / Create React App portfolio website for Portuguese-Canadian contemporary artist **Carla Antunes**, deployed via GitHub Actions to GitHub Pages.

## Spec-Driven Workflow (OpenSpec)

This repository uses OpenSpec (`openspec/`) for spec-driven development:

- **Main specs**: `openspec/specs/<capability>/spec.md` describes current shipped behavior across `artwork-catalog`, `gallery`, `lightbox`, `artwork-inquiry`, `seo-discovery`, `site-shell`, and `delivery-pipeline`.
- **Project config & rules**: `openspec/config.yaml` defines project context and artifact rules.
- **Workflow**: `propose` → `apply` → `archive` using the skills in `.agents/skills/` (`openspec-propose`, `openspec-apply-change`, `openspec-archive-change`, plus `openspec-explore`, `openspec-update-change`, and `openspec-sync-specs`).
- **Sequencing & domain constraints**:
  - Changes touching `src/components/Gallery.js` MUST be implemented one at a time (sequenced), not in parallel.
  - Artworks are price on request: JSON-LD `Offer` objects carry only `availability` and `url` (never `price`, `priceCurrency`, or `price: 0`).
  - Cloudinary masters are 800px wide: use a single transformation segment `f_auto,q_auto,c_limit,w_N` with `N <= 800`; never upscale.
  - Accessibility is required (keyboard operability, visible focus, accessible names, and automated tests).
  - Artist content (bio, portrait, pricing, hi-res photos) comes only from the artist; never invent or ship placeholder content.

## Generated Files (Never Hand-Edit)

`src/data/artworks.json` is the single source of truth for artwork facts. Never hand-edit generated output:

- `npm run generate` (`scripts/generate-artwork-files.js`) generates each entry's `alt` field in `src/data/artworks.json` as well as `public/index.html` (JSON-LD), `public/sitemap.xml`, `public/llms.txt`, and `public/llms-full.txt` from `src/data/artworks.json` and `scripts/templates/`.
- Always edit `src/data/artworks.json` or `scripts/templates/*`, then run `npm run generate` and commit the regenerated files together.

## Git Flow & Governance

- Branch from `develop` using `feature/*`, `fix/*`, or `chore/*`, and open a PR into `develop`.
- Release by opening a PR from `develop` into `main`.
- Never commit directly to `main` or `gh-pages`.
- `main` and `develop` are branch-protected (required `verify` status check, `enforce_admins: true`).
- Merges happen only after Rafael (repo owner) explicitly approves.

## Verification Gate

Every change MUST pass all of the following checks before review/merge:

```bash
npm test -- --watchAll=false
CI=true npm run build
for f in CNAME sitemap.xml robots.txt llms.txt llms-full.txt; do test -f "build/$f" || exit 1; done
npm run generate:check
npx --yes @fission-ai/openspec@2.1.0 validate --all --strict
```

OpenSpec 2.1.0 needs Node >= 22.20. Use the pinned `npx` form above (what CI runs), or install it globally with `npm i -g @fission-ai/openspec@2.1.0` and run `openspec validate --all --strict`.
