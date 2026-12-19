<p align="center">
  <img src="docs/banner/banner.webp" alt="NOBARO banner"/>
</p>

<h1 align="center">NOBARO (Desktop)</h1>

<p align="center">
  <em>Your Digital Soul — a peaceful, offline note engine.</em>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License: MIT"/></a>
  <a href="https://www.rust-lang.org/"><img src="https://img.shields.io/badge/Rust-1.80+-orange.svg" alt="Rust"/></a>
  <a href="https://tauri.app/"><img src="https://img.shields.io/badge/Tauri-v2-blue.svg" alt="Tauri v2"/></a>
  <a href="https://github.com/mh3nj/nobaro-mobile"><img src="https://img.shields.io/badge/Mobile-Flutter-02569B.svg" alt="Flutter mobile app"/></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg" alt="PRs Welcome"/></a>
</p>

---

> ## 📖 A note from the author
>
> **NOBARO was inspired by [github.com/mh3nj/lifenote](https://github.com/mh3nj/lifenote)** — it was written from **PureBasic to pure Python**, and is now being rebuilt as a **Rust + Tauri v2** desktop app with a **Flutter mobile companion**.
>
> This project's **mobile Flutter version** lives at **[github.com/mh3nj/nobaro-mobile](https://github.com/mh3nj/nobaro-mobile)**.
>
> **This is a full rebrand and a full redesign.** Same soul, brand-new body.

---

## 📑 Table of Contents

- [💙 What is NOBARO?](#-what-is-nobaro)
- [✨ Features](#-features)
- [🚀 Quick Start](#-quick-start)
  - [Option 1 — Windows installer (recommended)](#option-1--windows-installer-recommended)
  - [Option 2 — From source](#option-2--from-source)
- [🔒 Privacy & Data](#-privacy--data)
- [🏗️ Architecture](#️-architecture)
- [🛠️ Building from Source](#️-building-from-source)
- [📱 Mobile Companion](#-mobile-companion)
- [🗺️ Roadmap](#️-roadmap)
- [🤝 Contributing](#-contributing)
- [🙏 Credits](#-credits)
- [📄 License](#-license)

---

## 💙 What is NOBARO?

NOBARO is a note engine for people who want their thoughts to live **on their own machine**. No cloud. No accounts. No ads. No algorithm telling you what to write.

It's a **Rust + Tauri v2** desktop app with a **Flutter mobile companion**. You write notes, tag them with moods, and the app quietly keeps track of streaks, XP, and the patterns of your life over time.

> Why "NOBARO"? It sounds like **"no bar"** — no barriers, no subscriptions, no nonsense. The tagline *"Your Digital Soul"* is a joke we're only half-serious about.

---

## ✨ Features

**Writing**
- 📝 **Unlimited notes per day** — write as many as a day actually needs
- 😊 **Mood tracking** — tag every note with a mood (`:D` `:)` `:|` `:(` `;(`)
- 🎨 **ASCII art gallery** — browse built-in art, search by name, and create, edit, delete and inject your own

**Motivation**
- ⚡ **XP & levels** — earn XP for writing; level up through 11 ranks from BEGINNER to TRANSCENDENT
- 🏆 **Achievements** — unlockable badges for streaks, media, long notes, and more
- 🔥 **Streaks** — daily writing streaks with XP bonuses

**Memory**
- 🔒 **Sealed letters** — write a letter to your future self and lock it until a chosen date
- ✉️ **Unsent letters** — write the letters you'll never send
- 📅 **"This day last year"** — NOBARO quietly reminds you what you were feeling one year ago
- 🕳️ **Gap detection** — it notices the days you missed and invites you to fill them in

**Tools**
- 🔍 **Search** — full-text grep across every note
- 📊 **Stats & analytics** — overview, mood graphs, calendars, word frequency, monthly views, annual review export
- 🧩 **Templates** — save and reuse note templates
- 🖥️ **Screensaver** — a QBasic-style animated screensaver
- 🔐 **Encryption** — XOR-based encrypted export (`.lne`) with password protection
- 📎 **Media attachments** — attach images, audio, video, or any file to a note
- 💾 **Backups** — automatic timestamped backups of all your data
- 🎨 **Themes** — QBasic Classic, Green Phosphor, Amber Phosphor, Midnight, Paper
- 📖 **Cozy reading mode** — distraction-free full-screen reader
- 🌐 **Bilingual UI** — 7 languages (English, Farsi, German, Korean, Chinese, Japanese, Arabic) with RTL support
- ⏱️ **Autosave** — configurable interval-based saving
- 🖥️ **Desktop settings** — run at startup, run at startup in tray, close to tray
- 🪟 **System tray** — tray icon with Show/Quit menu; left-click to show

---

## 🚀 Quick Start

### Option 1 — Windows installer (recommended)

Download the latest `Nobaro_X.Y.Z_x64-setup.exe` (NSIS) or `.msi` from the **[Releases](https://github.com/mh3nj/nobaro/releases)** page and run it. No Rust or Node required.

### Option 2 — From source

```bash
# Requires Rust (rustc + cargo) and Node.js 18+
git clone https://github.com/mh3nj/nobaro.git
cd nobaro

npm install
npm run tauri dev
```

That's it. Your notes live in the app data folder as plain JSON — easy to read, easy to back up, easy to keep forever.

---

## 🔒 Privacy & Data

NOBARO is **offline-first by design**:

- No internet connection, ever (the only exception: opening a media attachment with your system default app)
- No accounts, no telemetry, no tracking
- All data is plain JSON on *your* disk
- Automatic timestamped backups
- Optional password + XOR encryption for exported archives (`.lne`)

**You own your words. Always.**

---

## 🏗️ Architecture

See [ARCHITECTURE.md](ARCHITECTURE.md).

---

## 🛠️ Building from Source

```bash
npm install
npm run build          # build the frontend
npx tauri build        # build MSI + NSIS installer + .exe
```

Outputs land in `src-tauri/target/release/bundle/`.

---

## 📱 Mobile Companion

Take your soul with you. The Flutter version of NOBARO lives at:

👉 **[github.com/mh3nj/nobaro-mobile](https://github.com/mh3nj/nobaro-mobile)**

It shares the same data model and JSON storage format, so your notes stay portable.

---

## 🗺️ Roadmap

See [ROADMAP.md](ROADMAP.md).

---

## 🤝 Contributing

Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).

---

## 🙏 Credits

- **Developed by** — [github.com/mh3nj](https://github.com/mh3nj) · [mh3n.com](https://mh3n.com)
- **Logo designed by** — [parsegan.com](https://parsegan.com)
- **Sponsored by** — [dahgan.com](https://dahgan.com)

---

## 📄 License

MIT. See [LICENSE](LICENSE).

You can use, modify, and distribute this software freely. Attribution is appreciated but not required.

---

<p align="center">
  <code>10 PRINT "you matter"</code><br/>
  <code>20 GOTO 10</code>
</p>