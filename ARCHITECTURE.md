# Architecture

NOBARO Desktop and NOBARO Mobile are separate applications with independent
codebases and local storage. They share a product identity, but do not
synchronize automatically or provide a shared import format.

## Desktop

NOBARO Desktop 2.0.0 uses a React and TypeScript frontend built with Vite and
packaged in a native Tauri v2 application. The Rust layer provides native
window, tray, and startup behavior.

The frontend stores application state as JSON-serialized values in WebView
`localStorage`. The storage keys in `src/core/storage.ts` are versioned
identifiers; they are not the application release version. Notes, player
settings, achievements, letters, templates, and custom ASCII art are managed
through this local storage layer.

JSON backups and exports are generated on request. The desktop HotSync tools
export and merge desktop `.nobaro-pack.json` files; they do not establish a
connection to the mobile app or synchronize devices.

## Mobile

NOBARO Mobile is a separate Flutter application targeting Android. Its
repositories use local files under the app's documents directory. Notes are
stored as individual JSON files in `Nobaro/Database`; the app also manages
local media, backups, and exports.

## Data compatibility

Both applications use JSON in parts of their local storage, but their storage
layouts and note schemas differ. For example, desktop notes can include rich
HTML, linked-note IDs, and embedded media data, while mobile notes use their
own formatting and media-path fields. JSON files and desktop HotSync packages
are not interchangeable mobile backups. There is no automatic sync or
cross-app import workflow.

## Desktop encrypted exports

The desktop `.lne` export uses a password-derived XOR cipher. Its current
format contains a format identifier, a password hash, and the encoded
ciphertext:

```text
NOBARO_ENCRYPTED_V1
<password hash>
<base64-encoded XOR ciphertext>
```

This is obfuscation, not strong encryption. Do not rely on it to protect
sensitive information from a determined attacker.
