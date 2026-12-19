# Contributing to NOBARO (Desktop)

Thanks for considering a contribution to NOBARO. This is a small, passion-driven project. Whether you fix a typo, report a bug, propose a feature, or write code, every contribution matters.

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

## Code of Conduct

This project and everyone participating in it is governed by our [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code. Please report unacceptable behavior to the maintainers.

## How Can I Contribute?

### Reporting Bugs

Before creating a bug report:

1. **Search existing issues.** Your bug may already be reported, and possibly fixed.
2. **Check the latest release.** The bug may already be resolved on `main`.
3. **Reproduce the bug.** Find the smallest, most reliable way to trigger it.

Then open an issue using our [Bug Report template](.github/ISSUE_TEMPLATE/bug_report.yml). A good bug report includes:

- Your **OS** and **Rust/Node versions**, or whether you are using the prebuilt installer
- The **steps to reproduce**
- What you **expected** to happen and what **actually** happened
- Any **error messages**, console output, or screenshots
- Whether the problem happens on a fresh data folder or an existing one

> **Do not include personal diary data in bug reports.** If a note is involved, reproduce the problem with a dummy note.

### Suggesting Features

Open a [Feature Request](.github/ISSUE_TEMPLATE/feature_request.yml) and tell us:

- **What** you want to happen
- **Why:** the problem it solves for you
- **How** it could fit NOBARO's philosophy (offline, private, simple, retro-souled)

Big ideas are welcome, but be ready to discuss design before we write code.

### Writing Code

Unsure where to start? Look for issues labelled `good first issue` or `help wanted`. If you want to work on something, comment on the issue first so we do not duplicate effort.

## Development Setup

```bash
# Requires Rust (rustc + cargo) and Node.js 18+
# https://rustup.rs and https://nodejs.org
git clone https://github.com/mh3nj/nobaro.git
cd nobaro

# Install frontend dependencies
npm install

# Run in dev mode (hot reload for the UI; Rust rebuilds on change)
npm run tauri dev
