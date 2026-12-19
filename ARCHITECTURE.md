# Architecture

NOBARO is two separate applications that share a concept and a data format, not a monolith.

I made this choice deliberately. A note-taking app used on a phone has different constraints than one used on a desktop. Rather than compromise both, I built each from scratch for its environment.

---

## Desktop (Rust + Tauri v2)

```
nobaro/ (v3)
├── src/                    # React/TypeScript frontend (Vite)
│   ├── App.tsx             # Application shell
│   ├── components/         # UI components and modals
│   ├── core/               # Constants, types, pure logic
│   ├── assets/             # Language strings, sounds, themes
│   └── ...
├── src-tauri/              # Rust backend
│   ├── src/lib.rs          # Tauri commands, tray, autostart, settings
│   ├── Cargo.toml          # Rust dependencies
│   ├── tauri.conf.json     # Tauri configuration
│   ├── capabilities/       # Permission capabilities
│   └── icons/              # App icons (generated from logo.svg)
├── public/                 # Static assets (logo.svg)
└── docs/                   # Documentation, screenshots
```

The desktop app is a Tauri v2 application: a React/TypeScript frontend rendered in a native webview, with a Rust backend handling window management, system tray, autostart, and persistent settings.

### Why Tauri

A small binary, a native feel, and a real system tray. The frontend stays web tech (React) so the UI is fast to iterate on, while Rust handles the OS-level parts that a browser cannot.

---

## Mobile (Flutter)

The Flutter companion lives in its **own repository**:

👉 **[github.com/mh3nj/nobaro-mobile](https://github.com/mh3nj/nobaro-mobile)**

It is a standard Flutter project targeting Android (and more), sharing the same data model and JSON storage format so notes stay portable between desktop and mobile. It also serves as the project's professional GitHub repo template.

---

## Data Format

Both apps store data as plain JSON files in a `data/` directory:

| File | Contents |
|------|----------|
| `notes/*.json` | Individual notes with content, mood, timestamps, media refs |
| `player.json` | Player state: XP, level, streak, settings, last open |
| `achievements.json` | Unlocked achievements and progress |
| `letters.json` | Sealed/future-dated letters |
| `backup/` | Timestamped snapshot of the above |

### Why JSON, not SQLite

- Human-readable. You can open a note file in any text editor.
- Git-friendly. Diff and version your notes.
- No schema migrations. Add a field and old files still work.
- The data volume is small. A lifetime of notes fits in a few megabytes.

The tradeoff is that querying requires loading files into memory. For a personal note app, that's fine.

---

## Encryption

Export uses a simple XOR cipher with a user-provided passphrase. The `.lne` format is:

```
NOBARO_ENCRYPTED_V1
<base64-encoded XOR-ciphered JSON>
```

This is not military-grade. It's enough to keep casual eyes out. If you need real encryption, use a tool like GnuPG on the exported file.

---

## Why Two Apps?

One codebase serving desktop and mobile usually means compromises. I'd rather have:

- A desktop app that feels like a desktop app (keyboard-driven, resizable windows, system tray)
- A mobile app that feels like a mobile app (touch-first, swipe gestures, adaptive layouts)

Sharing the data format means notes are portable. That's the only coupling I need.