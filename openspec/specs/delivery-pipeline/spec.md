# delivery-pipeline Specification

## Purpose
Defines the continuous integration (`verify`), GitHub Pages deployment, required build artifact checks, and GitHub branch protection rules configured in `.github/workflows/` and repository settings.

## Requirements

### Requirement: CI verify workflow triggers and execution environment
`.github/workflows/ci.yaml` MUST run on `pull_request` targeting `develop` or `main` and on `push` to `develop`, with `contents: read` permission and ref-scoped `concurrency` (`cancel-in-progress: true`). Its `verify` job MUST run on `ubuntu-latest` with Node.js 20 and npm caching.

#### Scenario: PR targeting develop triggers verify workflow
- **WHEN** a pull request is opened or updated targeting `develop` or `main`
- **THEN** GitHub Actions schedules the `verify` job on `ubuntu-latest` under Node.js 20, cancelling superseded runs for the same ref

### Requirement: CI verify checks and OpenSpec validation
The `verify` job in `.github/workflows/ci.yaml` MUST execute `npm ci`, `npm test -- --watchAll=false`, `npm run build` (with `CI=true` default in GitHub Actions so ESLint warnings fail the build, and `prebuild` regenerating artwork artifacts), verify that `build/` contains `CNAME`, `sitemap.xml`, `robots.txt`, `llms.txt`, and `llms-full.txt`, and run `npx --yes @fission-ai/openspec@2.1.0 validate --all --strict`.

#### Scenario: Missing required asset or invalid spec fails verify
- **WHEN** unit tests fail, an ESLint warning occurs during build, any of the five required files is absent from `build/`, or `openspec validate --all --strict` fails
- **THEN** the `verify` job exits non-zero and blocks merging

### Requirement: Production build and GitHub Pages deployment
`.github/workflows/buildDeploy.yaml` MUST trigger on `push` to `main` with `contents: write` permission and `cancel-in-progress: false` on group `deploy-pages`. Its `build-and-deploy` job MUST run `npm ci`, `npm test -- --watchAll=false`, `npm run build`, verify `build/` contains `CNAME`, `sitemap.xml`, `robots.txt`, `llms.txt`, and `llms-full.txt`, and publish `build/` to `gh-pages` via `JamesIves/github-pages-deploy-action@v4` with `clean: true`.

#### Scenario: Merge to main deploys site to gh-pages
- **WHEN** a commit is pushed to `main` (via release PR from `develop`) and all test, build, and `build/` asset checks pass
- **THEN** GitHub Actions publishes the `build/` output cleanly to the `gh-pages` branch

### Requirement: Branch protection and git flow enforcement
The `main` and `develop` branches MUST be protected with the required `verify` status check (`strict: false`), `enforce_admins: true`, and force pushes and branch deletions disabled. No approving reviews are required, and `gh-pages` is unprotected.

#### Scenario: Protected branch rejects unverified merge
- **WHEN** a PR targets `develop` or `main` without a passing `verify` check
- **THEN** GitHub branch protection blocks the merge, including for repository administrators

### Requirement: Git flow policy
By project policy (not a configured GitHub rule), feature/fix/chore branches MUST merge into `develop` via PRs, `develop` MUST release into `main` via a PR, nobody commits directly to `main` or `gh-pages`, and merges happen only after the repo owner explicitly approves. Direct pushes to `main`/`develop` are blocked in practice only because they cannot carry a passing `verify` check.

#### Scenario: Releasing to production
- **WHEN** changes merged into `develop` are ready for production
- **THEN** a PR from `develop` into `main` is opened, passes `verify`, and is merged only after the repo owner approves
