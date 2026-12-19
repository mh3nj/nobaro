<p align="center">
  <img src="docs/banner/banner.webp" alt="NOBARO banner"/>
</p>

<h1 align="center">NOBARO (Desktop)</h1>

<p align="center">
  <em>Your Digital Soul, a peaceful offline note engine.</em>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT"/></a>
  <a href="https://www.rust-lang.org/"><img src="https://img.shields.io/badge/Rust-1.80+-orange.svg" alt="Rust"/></a>
  <a href="https://tauri.app/"><img src="https://img.shields.io/badge/Tauri-v2-blue.svg" alt="Tauri v2"/></a>
  <a href="https://github.com/mh3nj/nobaro-mobile"><img src="https://img.shields.io/badge/Mobile-Flutter-02569B.svg" alt="Flutter mobile app"/></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg" alt="PRs Welcome"/></a>
</p>

---

> ## A note from the author
>
> NOBARO was inspired by [github.com/mh3nj/lifenote](https://github.com/mh3nj/lifenote). It began as a PureBasic project, moved to pure Python, and is now being rebuilt as a Rust + Tauri v2 desktop app with a Flutter mobile companion.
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

- **Search.** Full-text grep across every note.
- **Stats and analytics.** Overview, mood graphs, calendars, word frequency, monthly views, annual review export.
- **Templates.** Save and reuse note templates.
- **Screensaver.** A QBasic-style animated screensaver.
- **Encryption.** XOR-based encrypted export (`.lne`) with password protection.
- **Media attachments.** Attach images, audio, video, or any file to a note.
- **Backups.** Automatic timestamped backups of all your data.
- **Themes.** QBasic Classic, Green Phosphor, Amber Phosphor, Midnight, Paper.
- **Cozy reading mode.** Distraction-free full-screen reader.
- **Bilingual UI.** 7 languages (English, Farsi, German, Korean, Chinese, Japanese, Arabic) with RTL support.
- **Autosave.** Configurable interval-based saving.
- **Desktop settings.** Run at startup, run at startup in tray, close to tray.
- **System tray.** Tray icon with Show/Quit menu; left-click shows the window.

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
