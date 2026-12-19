# Changelog

This file records notable changes to NOBARO Desktop. Entries follow
[Keep a Changelog](https://keepachangelog.com/en/1.0.0/) and
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2026-12-17

### Added

- Rust and Tauri v2 desktop application.
- Windows MSI and NSIS installers, plus a portable executable.
- Updated logo assets for desktop and mobile.
- System tray controls, including Show and Quit actions.
- Optional startup behavior and close-to-tray settings.
- An About section with project links and release information.
- Seven-language interface: English, Farsi, German, Korean, Chinese, Japanese,
  and Arabic.

### Changed

- Replaced the Python desktop implementation with the Rust and Tauri v2 app.
- Updated the desktop interface and branding for the NOBARO 2.0 release.
- The in-app logo responds to the selected theme.

### Fixed

- Corrected desktop settings behavior for startup and tray options.

## Earlier history

The original LifeNote project was written in PureBasic. NOBARO's first desktop
version was written in Python and is preserved on the
[`v1-python-backup` branch](https://github.com/mh3nj/nobaro/tree/v1-python-backup).
The original LifeNote repository is at
[github.com/mh3nj/LifeNote](https://github.com/mh3nj/LifeNote).
