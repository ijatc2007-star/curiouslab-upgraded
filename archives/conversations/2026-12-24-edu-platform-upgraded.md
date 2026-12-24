# Session Summary — `curiouslab-upgraded`

- **Date:** 2026-12-24
- **Repository:** `ijatc2007-star/curiouslab-upgraded` (private)

## Goals
Build a clean, original, offline-ready educational platform with upgraded interactive content and package it as a standalone Windows `.exe` launcher with a GitHub Release.

## Key Changes
- `www/index.html` & `www/styles.css` — Arabic RTL responsive UI, dark/light theme toggle, search, grade filter (5–12).
- `www/data.js` — Original lessons (13), quiz bank (8), and vocabulary cards (8) across 8 subjects.
- `www/sims.js` — 4 interactive Canvas labs (Projectile Motion, Ohm's Law, Bohr Atom Model, Quadratic Function Grapher).
- `www/app.js` — SPA router, `localStorage` persistence (progress, favorites, notes, quiz scores), TTS pronunciation.
- `www/manifest.webmanifest` — Valid PWA manifest.
- `launcher/EduPlatformUpgraded.cs` & `launcher/build.ps1` — Zero-dependency `.NET Framework 4.x` (`csc.exe`) local loopback server & Edge `--app` launcher.

## Build Instructions
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\launcher\build.ps1
```

## Verification
- `manifest.webmanifest`: valid JSON.
- `EduPlatformUpgraded.exe --self-test`: exit code `0` (all 6 static assets served with HTTP `200`).

## Release Assets
- **`EduPlatformUpgraded.exe`** (tag `v1.0.0`, `12,288` bytes)
  - SHA-256: `7b589d90438282642cb298d868aaee848f6420b49fefaf48c7d0dffaf1158a88`
  - Release URL: https://github.com/ijatc2007-star/curiouslab-upgraded/releases/tag/v1.0.0
  - Direct Download: https://github.com/ijatc2007-star/curiouslab-upgraded/releases/download/v1.0.0/EduPlatformUpgraded.exe
