# Changelog

This file records notable changes to NOBARO Desktop. Entries follow
[Keep a Changelog](https://keepachangelog.com/en/1.0.0/) and
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2026-12-19

### Added

- Rust and Tauri v2 desktop application, replacing the Python desktop implementation.
- Windows MSI and NSIS installers, plus a portable executable.
- Seven-language interface: English, Farsi, German, Korean, Chinese, Japanese,
  and Arabic.
- 39 themes, including five retro themes and light/dark variants.
- Pixel pets, a focus timer, Year in Pixels, Pahlavi calendar support, and links
  between notes.
- Cassette-style voice recording and manual HotSync package export/import for
  notes, letters, and templates.
- System tray controls, startup options, and close-to-tray behavior.
- Updated desktop branding and project information in the About section.

### Changed

- Major desktop release: the Rust/Tauri application succeeds the Python v1
  implementation while retaining the journaling foundation and core writing
  features.
- Updated the interface and release metadata to NOBARO 2.0.0.

## Earlier history

The original LifeNote project was written in PureBasic. NOBARO's first desktop
version was written in Python and is preserved on the
[`v1-python-backup` branch](https://github.com/mh3nj/nobaro/tree/v1-python-backup).
The original LifeNote repository is at
[github.com/mh3nj/LifeNote](https://github.com/mh3nj/LifeNote).
