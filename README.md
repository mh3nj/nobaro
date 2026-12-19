<p align="center">
  <img src="public/logo_512.png" alt="NOBARO logo" width="160"/>
</p>

<h1 align="center">NOBARO (Desktop)</h1>

<p align="center">
  <em>Your Digital Soul, a peaceful offline note engine.</em>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT"/></a>
  <a href="https://www.rust-lang.org/"><img src="https://img.shields.io/badge/Rust-1.90%2B-orange.svg" alt="Rust"/></a>
  <a href="https://tauri.app/"><img src="https://img.shields.io/badge/Tauri-v2-blue.svg" alt="Tauri v2"/></a>
  <a href="https://github.com/mh3nj/nobaro/releases"><img src="https://img.shields.io/badge/Release-v2.0.0-blue.svg" alt="Release v2.0.0"/></a>
  <a href="https://github.com/mh3nj/nobaro-mobile"><img src="https://img.shields.io/badge/Mobile-Flutter-02569B.svg" alt="Flutter mobile app"/></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg" alt="PRs Welcome"/></a>
</p>

---

> ## A note from the author
>
> NOBARO began as LifeNote, a PureBasic journaling project. The first NOBARO
> desktop release was written in Python. Version 2.0.0 is a Rust and Tauri v2
> desktop app, with a separate Flutter mobile app.
>
> The mobile app lives at [github.com/mh3nj/nobaro-mobile](https://github.com/mh3nj/nobaro-mobile).

---

## Table of Contents

- [What is NOBARO?](#what-is-nobaro)
- [Features](#features)
- [Screenshots](#screenshots)
- [Quick Start](#quick-start)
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

NOBARO is a note engine that keeps your writing on your own machine. No cloud, no accounts, no ads, no feed telling you what to write.

It is a Rust and Tauri v2 desktop app. You write notes, tag them with moods, and the app tracks streaks, XP, and the long patterns of your life over time. A separate Flutter app is maintained for Android.

The name sounds like "no bar": no barriers, no subscriptions. The tagline is only half a joke.

## Features

**Writing**

- Unlimited notes per day.
- Rich text editor with bold, italic, underline, strikethrough, highlight, headings, fonts, colors, alignment, and RTL support.
- Mood tags for every note, plus a 60-day mood bar.
- ASCII art gallery with search, create, edit, delete, and one-click injection into a note.
- Writing prompts, checklists, timestamps, and a command bar with keyboard shortcuts.

**Motivation**

- XP and levels across 11 ranks, from BEGINNER to TRANSCENDENT.
- Achievements for streaks, media attachments, long notes, burned notes, and more.
- Daily streaks with XP bonuses at 3, 7, 14, 30, 60, and 100 days.

**Memory**

- Sealed letters that stay locked until a date you choose.
- Unsent letters for the things you will never send.
- "This day last year" reminders.
- Gap detection that points out missed days and invites you to fill them.

**Tools**

- Search saved journal entries by text or tag.
- Stats and analytics: overview, mood graphs, calendars, word frequency, monthly views, and annual review export.
- Year in Pixels, note-to-note links, a Pahlavi calendar, and a focus timer.
- Reusable note templates.
- QBasic-style animated screensaver.
- Cassette-style voice recording, alongside attached images, audio, video, and files.
- XOR-based encrypted export (`.lne`) with a password.
- Manually generated, date-stamped JSON backups.
- 39 themes, including five retro themes and light/dark variants.
- Interface in English, Farsi, German, Korean, Chinese, Japanese, and Arabic, with RTL support for Farsi and Arabic.
- Distraction-free reading mode and configurable autosave.
- Desktop settings: run at startup, run at startup in tray, and close to tray.
- System tray with Show and Quit, plus left-click to restore the window.
- Six configurable pixel pets with adjustable size and movement speed.
- Desktop-side HotSync package export/import and theme bundle export. The
  mobile app cannot import these packages, and there is no automatic device
  synchronization.

## Screenshots

<table>
  <tr>
    <td align="center">
      <img src="docs/screenshots/desktop-editor.webp" alt="Main editor" width="400" loading="lazy" />
      <br /><strong>Main editor</strong><br />
      Rich text, moods, and a quiet writing surface.
    </td>
    <td align="center">
      <img src="docs/screenshots/desktop-ascii-gallery.webp" alt="ASCII art gallery" width="400" loading="lazy" />
      <br /><strong>ASCII art gallery</strong><br />
      Browse, search, create, and inject ASCII art.
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/screenshots/desktop-stats.webp" alt="Stats and analytics" width="400" loading="lazy" />
      <br /><strong>Stats and analytics</strong><br />
      Overview, mood graphs, calendars, and word frequency.
    </td>
    <td align="center">
      <img src="docs/screenshots/desktop-achievements.webp" alt="Achievements" width="400" loading="lazy" />
      <br /><strong>Achievements</strong><br />
      Badges for streaks, media, and long notes.
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/screenshots/desktop-year-in-pixels.webp" alt="Year in pixels" width="400" loading="lazy" />
      <br /><strong>Year in pixels</strong><br />
      A full year of moods on one grid.
    </td>
    <td align="center">
      <img src="docs/screenshots/desktop-calendar-view.webp" alt="Calendar view" width="400" loading="lazy" />
      <br /><strong>Calendar view</strong><br />
      See which days you wrote and which you missed.
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/screenshots/desktop-themes.webp" alt="Themes" width="400" loading="lazy" />
      <br /><strong>Themes</strong><br />
      39 retro and custom themes, with light and dark variants.
    </td>
    <td align="center">
      <img src="docs/screenshots/desktop-templates.webp" alt="Templates" width="400" loading="lazy" />
      <br /><strong>Templates</strong><br />
      Save reusable note structures.
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/screenshots/desktop-pets.webp" alt="Pixel pet" width="400" loading="lazy" />
      <br /><strong>Pixel pet</strong><br />
      A small companion that lives with your notes.
    </td>
    <td align="center">
      <img src="docs/screenshots/desktop-word-frequency.webp" alt="Word frequency" width="400" loading="lazy" />
      <br /><strong>Word frequency</strong><br />
      The words you reach for most often.
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/screenshots/desktop-settings.webp" alt="Settings" width="400" loading="lazy" />
      <br /><strong>Settings</strong><br />
      Themes, language, autosave, and desktop behavior.
    </td>
    <td align="center">
      <img src="docs/screenshots/desktop-about.webp" alt="About dialog" width="400" loading="lazy" />
      <br /><strong>About</strong><br />
      Version, credits, and project links.
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/screenshots/desktop-languages.webp" alt="Languages" width="400" loading="lazy" />
      <br /><strong>Languages</strong><br />
      Seven interface languages, including RTL support for Farsi and Arabic.
    </td>
    <td align="center">
      <img src="docs/screenshots/desktop-menu-1.webp" alt="Menu" width="400" loading="lazy" />
      <br /><strong>Menu</strong><br />
      File menu bar.
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="docs/screenshots/desktop-menu-2.webp" alt="Menu" width="400" loading="lazy" />
      <br /><strong>Menu</strong><br />
      View menu bar.
    </td>
    <td align="center">
      <img src="docs/screenshots/desktop-menu-3.webp" alt="Menu" width="400" loading="lazy" />
      <br /><strong>Menu</strong><br />
      Tools menu bar.
    </td>
  </tr>
</table>

## Quick Start

### Windows installer

Check the [Releases](https://github.com/mh3nj/nobaro/releases) page for a
Windows installer. If no installer is available, follow the
[build-from-source instructions](#building-from-source).

### From source

```bash
# Requires Rust and Node.js 18+
git clone https://github.com/mh3nj/nobaro.git
cd nobaro
npm install
npm run tauri dev
```

Application state is stored locally in the desktop WebView. Use the JSON
backup option to create a portable backup file.

## Privacy and Data

NOBARO is offline first. Journaling does not require an account or cloud
service. Desktop app state is stored locally in the WebView, and the app can
generate JSON backups and exports on request. Exported archives can be
protected with a password and XOR encryption (`.lne`); this is not strong
encryption and should not be used to protect sensitive information from a
determined attacker.

## Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md).

## Building from Source

```bash
npm install
npm run build
npx tauri build
```

Outputs are written to `src-tauri/target/release/bundle/`.

## Mobile Companion

The Android app is maintained separately at
[github.com/mh3nj/nobaro-mobile](https://github.com/mh3nj/nobaro-mobile).
Desktop HotSync handles desktop packages only; the mobile app cannot import
them, and there is no automatic device synchronization.

## Roadmap

See [ROADMAP.md](ROADMAP.md).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

- Developed by [mh3nj](https://github.com/mh3nj) and [mh3n.com](https://mh3n.com).
- Logo by [parsegan.com](https://parsegan.com).
- Sponsored by [dahgan.com](https://dahgan.com).

## License

MIT. See [LICENSE](LICENSE).

```
10 PRINT "you matter"
20 GOTO 10
```
