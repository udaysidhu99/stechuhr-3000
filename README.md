# Stechuhr 3000

A retro Classic Mac OS-styled time tracker for logging hourly work, calculating gross payout, and exporting payday-ready reports. Built with Tauri, React, and TypeScript.

## Features

- **Manual time entry** — log by start/end time (auto-computed hours, overnight-shift aware) or raw hours, with a task description per entry
- **Month-view calendar** — retro-styled, with a marker on every day you've logged hours, synced with the main log view
- **Configurable pay periods** — weekly, biweekly, monthly, or custom-length cycles, each with its own start-date anchor, used for payday exports
- **Hourly rate → gross payout** — set your rate and currency once; totals and payout are calculated live
- **Export** — CSV and/or plain text, for the current pay period or any custom date range, with a choosable set of columns (date, time, hours, description) that's remembered as your default
- **Configurable date format** — American (MM/DD/YYYY), British (DD/MM/YYYY), or German (DD.MM.YYYY)
- **JSON backup & restore** — back up everything (entries + settings) to a file, restore from one later
- **Classic Mac OS look** — beveled "Platinum" UI, pinstripe title bars, and a bundled retro pixel font (Silkscreen, SIL OFL licensed)
- **Native macOS menu bar** — Add Entry (⌘N), Settings (⌘,), Export (⌘E), plus a sound-effects toggle, with standard Edit/Window menus
- **Retro chime sounds** — a short chime on successful save/export, an alert tone on destructive confirmations; togglable from Settings or the menu bar
- **Fully local** — SQLite storage on your machine, no account, no cloud
- **Destructive-action safeguards** — in-app confirmation dialogs (not native OS popups) before deleting an entry, clearing all data, or restoring a backup

Packaged as a native macOS app today; a Windows build is planned (the codebase is already set up for it, it just needs to be built on Windows).

## Installation (macOS)

1. Download the latest `Stechuhr 3000.dmg` from the [Releases](../../releases) page.
2. Open the `.dmg` and drag **Stechuhr 3000** into your **Applications** folder.
3. Because this build isn't signed with an Apple Developer certificate, **macOS Gatekeeper will block it the first time you open it.** To allow it:

   - **Easiest:** In **Applications**, right-click (or Control-click) **Stechuhr 3000** → **Open** → click **Open** again in the dialog that appears. You only need to do this once.
   - **If that doesn't show an Open option:** double-click the app as normal, let it get blocked, then go to  **System Settings → Privacy & Security**, scroll down to the security section, and click **Open Anyway** next to the message about Stechuhr 3000 — then confirm with your password or Touch ID.

   This is standard for any app distributed outside the Mac App Store without a paid Apple Developer certificate — it's a one-time step.

## Development

Prerequisites: [Node.js](https://nodejs.org/), [Rust](https://rustup.rs/), and Xcode Command Line Tools (`xcode-select --install`).

```bash
npm install
npm run tauri dev
```

Run tests:

```bash
npm run test
```

Build a release `.app`/`.dmg`:

```bash
npm run tauri build
```

## Tech Stack

- [Tauri v2](https://tauri.app/) (Rust backend)
- React + TypeScript + Vite
- SQLite via `tauri-plugin-sql`
- Vitest for unit tests
