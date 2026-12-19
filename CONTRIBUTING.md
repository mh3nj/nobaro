# Contributing to NOBARO (Desktop)

First off — thank you for taking the time to contribute. ❤️

NOBARO is a small, passion-driven project. Whether you're fixing a typo, reporting a bug, proposing a feature, or writing code, every contribution matters.

---

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How Can I Contribute?](#how-can-i-contribute)
  - [Reporting Bugs](#reporting-bugs)
  - [Suggesting Features](#suggesting-features)
  - [Writing Code](#writing-code)
- [Development Setup](#development-setup)
- [Code Style](#code-style)
- [Project Structure](#project-structure)
- [Testing](#testing)
- [Pull Request Process](#pull-request-process)
- [Commit Guidelines](#commit-guidelines)
- [Release Process](#release-process)

---

## Code of Conduct

This project and everyone participating in it is governed by our [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code. Please report unacceptable behavior to the maintainers.

---

## How Can I Contribute?

### Reporting Bugs

Before creating a bug report:

1. **Search existing issues** — your bug may already be reported (and possibly fixed).
2. **Check the latest release** — the bug may already be resolved on `main`.
3. **Reproduce the bug** — try to find the smallest, most reliable way to trigger it.

Then open an issue using our [Bug Report template](.github/ISSUE_TEMPLATE/bug_report.yml). A great bug report includes:

- Your **OS** and **Rust/Node versions** (or whether you're using the prebuilt installer)
- The **steps to reproduce**
- What you **expected** to happen vs. what **actually** happened
- Any **error messages**, console output, or screenshots
- Whether the problem happens on a fresh data folder or an existing one

> ⚠️ **Please do not include personal diary data in bug reports.** If a note is involved, reproduce with a dummy note.

### Suggesting Features

Open a [Feature Request](.github/ISSUE_TEMPLATE/feature_request.yml) and tell us:

- **What** you want to happen
- **Why** — the problem it solves for you
- **How** it could fit NOBARO's philosophy (offline, private, simple, retro-souled)

Big ideas are welcome — but please be ready to discuss design before we write code.

### Writing Code

Unsure where to start? Look for issues labelled `good first issue` or `help wanted`. If you want to work on something, **comment on the issue first** so we don't duplicate effort.

---

## Development Setup

```bash
# Requires Rust (rustc + cargo) and Node.js 18+
# https://rustup.rs  and  https://nodejs.org

git clone https://github.com/mh3nj/nobaro.git
cd nobaro

# Install frontend dependencies
npm install

# Run in dev mode (hot reload for the UI; Rust rebuilds on change)
npm run tauri dev
```

---

## Code Style

Match the existing code. When in doubt, follow these rules:

- **Rust**: `rustfmt` formatting; clippy-clean when possible
- **TypeScript/React**: follow the existing component style; keep components small
- **Naming**: `snake_case` for Rust functions/variables, `camelCase` for TS
- **Strings**: all user-visible strings go in `src/assets/lang.ts` (7 languages). Never hardcode UI text in components.
- **Theme**: never hardcode colors or fonts in a component — use the `theme` prop / `THEMES`.
- **Keep it simple.** NOBARO's soul is a blue screen and a cursor — not a dependency tree.

---

## Project Structure

```
src/            React/TypeScript frontend (Vite)
src-tauri/      Rust backend (Tauri v2)
public/         Static assets (logo.svg)
docs/           Banner, screenshots
```

New features should be self-contained: a component in `src/components/` plus, if needed, a Tauri command in `src-tauri/src/lib.rs`.

---

## Testing

NOBARO doesn't have a formal test suite yet — **help us build one!** Until then:

1. Typecheck the frontend:

   ```bash
   npx tsc --noEmit
   ```

2. Build the frontend:

   ```bash
   npm run build
   ```

3. Smoke-test the app:

   ```bash
   npm run tauri dev
   ```

4. Exercise the feature you touched: create data, save, reload, and confirm nothing crashes.

---

## Pull Request Process

1. **Fork** the repo and create your branch from `main`:

   ```bash
   git checkout -b fix/describe-the-fix
   ```

2. **Commit** your changes with a clear message (see [Commit Guidelines](#commit-guidelines)).
3. **Test** — run the typecheck, build, and a manual smoke test.
4. **Push** and open a PR against `main`, using the [Pull Request template](.github/PULL_REQUEST_TEMPLATE.md).
5. A maintainer will review. Be patient — it's a small project run by real humans.

### PR Checklist

- [ ] My code follows the project's code style
- [ ] I added a `CHANGELOG.md` entry (under "Unreleased")
- [ ] I tested the change manually (`npm run tauri dev`)
- [ ] User-visible strings are in `src/assets/lang.ts` (all 7 languages)
- [ ] No hardcoded colors/fonts — the theme system is used
- [ ] I updated the README if the change affects usage

---

## Commit Guidelines

- Write concise, descriptive commit messages: *what* changed and *why*
- One logical change per commit
- Use the present tense ("Add", "Fix", not "Added", "Fixed")
- Example: `Fix streak counter resetting after midnight`

---

## Release Process

Maintainers only:

1. Bump `APP_VERSION` in `src/core/constants.ts`, `src-tauri/tauri.conf.json` and `src-tauri/Cargo.toml`, and add a `CHANGELOG.md` entry
2. Build: `npm run build && npx tauri build`
3. Write a `RELEASE_NOTES.md` for the tag
4. Upload the MSI / NSIS installer and `.exe` to GitHub Releases

---

## Thank You

NOBARO is built in the open, for the love of it. Every issue filed, every PR merged, every kind word — it all matters.

`10 PRINT "you matter"`
`20 GOTO 10`