<p align="center">
  <img src="public/logo_512.png" alt="NOBARO logo" width="160"/>
</p>

<h1 align="center">NOBARO (Desktop)</h1>

<p align="center">
  <em>Your Digital Soul, a peaceful offline note engine.</em>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT"/></a>
  <a href="https://www.rust-lang.org/"><img src="https://img.shields.io/badge/Rust-1.80%2B-orange.svg" alt="Rust"/></a>
  <a href="https://tauri.app/"><img src="https://img.shields.io/badge/Tauri-v2-blue.svg" alt="Tauri v2"/></a>
  <a href="https://github.com/mh3nj/nobaro-mobile"><img src="https://img.shields.io/badge/Mobile-Flutter-02569B.svg" alt="Flutter mobile app"/></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg" alt="PRs Welcome"/></a>
</p>

---

> ## A note from the author
>
> NOBARO was inspired by [github.com/mh3nj/lifenote](https://github.com/mh3nj/lifenote). It began as a PureBasic project, moved to a Python desktop app (v1), and is now a Rust + Tauri v2 desktop app (v2) with a Flutter mobile companion.
>
> The mobile Flutter version lives at [github.com/mh3nj/nobaro-mobile](https://github.com/mh3nj/nobaro-mobile).
>
> This is a full rebrand and a full redesign. Same soul, new body.

---

## Table of Contents

- [What is NOBARO?](#what-is-nobaro)
- [Features](#features)
- [Quick Start](#quick-start)
  - [Option 1: Windows installer (recommended)](#option-1-windows-installer-recommended)
  - [Option 2: From source](#option-2-from-source)
- [Privacy and Data](#privacy-and-data)
- [Architecture](#architecture)
- [Building from Source](#building-from-source)
- [Mobile Companion](#mobile-companion)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [Credits](#credits)
- [License](#license)

---

## What is NOBARO?

NOBARO is a note engine for people who want their thoughts to live **on their own machine**. No cloud. No accounts. No ads. No algorithm telling you what to write.

It is a **Rust + Tauri v2** desktop app with a **Flutter mobile companion**. You write notes, tag them with moods, and the app keeps track of streaks, XP, and the patterns of your life over time.

> Why "NOBARO"? It sounds like **"no bar"**: no barriers, no subscriptions, no nonsense. The tagline *"Your Digital Soul"* is a joke we are only half-serious about.

## Features

**Writing**

- **Unlimited notes per day.** Write as many as a day needs.
- **Mood tracking.** Tag every note with a mood (`:D` `:)` `:|` `:(` `;(`).
- **ASCII art gallery.** Browse built-in art, search by name, and create, edit, delete or inject your own.
- **XP and levels.** Earn XP for writing and level up through 11 ranks from BEGINNER to TRANSCENDENT.
- **Achievements.** Unlockable badges for streaks, media, long notes, and more.
- **Streaks.** Daily writing streaks with XP bonuses.

**Memory**

- **Sealed letters.** Write a letter to your future self and lock it until a chosen date.
- **Unsent letters.** Write the letters you will never send.
- **This day last year.** NOBARO reminds you what you were feeling one year ago.
- **Gap detection.** It notices the days you missed and invites you to fill them in.

**Tools**

- **Search.** Full-text search across every note.
- **Stats and analytics.** Overview, mood graphs, calendars, word frequency, monthly views, annual review export.
- **Templates.** Save and reuse note templates.
- **Screensaver.** A QBasic-style animated screensaver.
- **Encryption.** XOR-based encrypted export (`.lne`) with password protection.
- **Media attachments.** Attach images, audio, video, or any file to a note.
- **Backups.** Automatic timestamped backups of all your data.
- **Themes.** QBasic Classic, Green Phosphor, Amber Phosphor, Midnight, Paper.
- **Cozy reading mode.** A distraction-free full-screen reader.
- **Multiple languages.** English, Farsi, German, Korean, Chinese, Japanese, Arabic, with RTL support.
- **Autosave.** Configurable interval-based saving.
- **Desktop settings.** Run at startup, run at startup in tray, close to tray.
- **System tray.** Tray icon with Show/Quit menu. Left-click shows the window.

## Quick Start

### Option 1: Windows installer (recommended)

Download the latest `Nobaro_X.Y.Z_x64-setup.exe` (NSIS) or `.msi` from the **[Releases](https://github.com/mh3nj/nobaro/releases)** page and run it. No Rust or Node required.

### Option 2: From source

```bash
# Requires Rust (rustc + cargo) and Node.js 18+
git clone https://github.com/mh3nj/nobaro.git
cd nobaro
npm install
npm run tauri dev
```

Your notes live in the app data folder as plain JSON. They are easy to read, back up, and keep forever.

## Privacy and Data

NOBARO is **offline-first by design**:

- No internet connection, ever. The only exception is opening a media attachment with your system default app.
- No accounts, no telemetry, no tracking.
- All data is plain JSON on your disk.
- Automatic timestamped backups.
- Optional password and XOR encryption for exported archives (`.lne`).

**You own your words. Always.**

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md).

## Building from Source

```bash
npm install
npm run build          # build the frontend
npx tauri build        # build MSI + NSIS installer + .exe
```

Outputs land in `src-tauri/target/release/bundle/`.

## Mobile Companion

Take your soul with you. The Flutter version of NOBARO lives at:

**[github.com/mh3nj/nobaro-mobile](https://github.com/mh3nj/nobaro-mobile)**

It shares the same data model and JSON storage format, so notes stay portable.

## Screenshots

<table>
  <tr>
    <td align="center">
      <img src="docs/screenshots/desktop-editor.webp" alt="Desktop main editor" width="400" />
      <br />
      <strong>Main editor</strong>
      <br />
      Write unlimited notes per day with rich text and mood tags.
    </td>
    <td align="center">
      <img src="docs/screenshots/desktop-ascii-gallery.webp" alt="ASCII art gallery" width="400" />
      <br />
      <strong>ASCII art gallery</strong>
      <br />
      Browse, search, create, and inject ASCII art into any note.
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/screenshots/desktop-stats.webp" alt="Stats and mood graph" width="400" />
      <br />
      <strong>Stats and mood graph</strong>
      <br />
      See your mood patterns, streaks, and word frequency over time.
    </td>
    <td align="center">
      <img src="docs/screenshots/desktop-themes.webp" alt="Theme comparison" width="400" />
      <br />
      <strong>Themes</strong>
      <br />
      Five themes from QBasic Classic to Midnight.
    </td>
  </tr>
</table>

## Roadmap

See [ROADMAP.md](ROADMAP.md).

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

- **Developed by:** [github.com/mh3nj](https://github.com/mh3nj), [mh3n.com](https://mh3n.com)
- **Logo designed by:** [parsegan.com](https://parsegan.com)
- **Sponsored by:** [dahgan.com](https://dahgan.com)

## License

MIT. See [LICENSE](LICENSE). You can use, modify, and distribute this software freely. Attribution is appreciated but not required.

```
10 PRINT "you matter"
20 GOTO 10
```
