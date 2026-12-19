# Changelog

All notable changes to NOBARO (Desktop) are documented here. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.1.0] - 2026-12-19

### Added

- **Desktop settings section in Settings:** "Run at startup", "Run at startup in tray", and "Close to tray" checkboxes (desktop build only).
- **System tray:** tray icon with Show/Quit menu. Left-click shows the window. Close-to-tray hides to tray.
- **Autostart:** optional launch at login, with optional start minimized to tray.
- **About dialog improvements:** developer and studio credits, latest-version link, issue-report link.
- Professional repository documentation (README, CONTRIBUTING, ARCHITECTURE, CHANGELOG, ROADMAP, SECURITY, SUPPORT, CODE_OF_CONDUCT, LICENSE) and GitHub issue and PR templates.

### Changed

- In-app logo (Asset 22) now reacts to the selected theme color. The taskbar icon uses the static logo.
- Removed the redundant logomark from the About dialog. Kept the horizontal wordmark.
- Replaced em dashes with plain hyphens in the About dialog.
- Version bump to 2.1.0.

### Fixed

- Settings checkboxes were not visible in the desktop build because the invoke import was missing.
- Mutual exclusivity between "Run at startup" and "Run at startup in tray".

## [2.0.0] - 2026-12-17

### Added

- **Rust + Tauri v2 desktop port** of the NOBARO web app with an exact 1:1 UI.
- Windows MSI and NSIS installers, plus a portable `.exe`.
- New SVG logo assets (Asset 22 for in-app, Asset 19 for mobile icon).
- Theme-reactive logo in tray and app. The taskbar icon stays static.
- Seven-language UI (English, Farsi, German, Korean, Chinese, Japanese, Arabic).

### Changed

- Migrated from the Python/tkinter desktop app to Rust/Tauri.
- Logo assets updated across web and mobile.

## LifeNote and earlier history

See the Python repository's [CHANGELOG](https://github.com/mh3nj/nobaro/blob/main/CHANGELOG.md) for the LifeNote and v1 history.
