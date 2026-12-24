# المنصة التعليمية المطوّرة (`curiouslab-upgraded`)

A clean, original, offline-ready Arabic RTL educational platform for grades 5–12 with structured lessons, interactive HTML5 Canvas labs, instant quizzes, scientific vocabulary with TTS, and a standalone Windows desktop launcher.

## Features
- **Arabic RTL UI** with dark/light theme toggle, global search, and grade filter (5–12)
- **8 Subjects:** Math, General Science, Physics, Chemistry, Biology, Arabic, English, Social Studies
- **13 Structured Lessons** with key points, formulas, worked examples, completion tracking, favorites, and local study notes (`localStorage`)
- **4 Interactive HTML5 Canvas Labs:**
  1. Projectile Motion Simulator
  2. Ohm's Law Circuit Simulator
  3. Bohr Atom Model Explorer (elements 1–20)
  4. Quadratic Function Grapher
- **Instant Quizzes** with explanations and score tracking
- **Scientific Vocabulary & TTS** via browser `speechSynthesis`
- **100% Offline** — zero external CDNs, registration, or activation server required

## Build the Windows Launcher
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\launcher\build.ps1
```

## Run
Place `EduPlatformUpgraded.exe` inside the `curiouslab-upgraded` folder (or pass `--root <path-to-www>`). Double-click to open in a standalone Edge app window with a system-tray menu.

## Release
- **Latest Release:** https://github.com/ijatc2007-star/curiouslab-upgraded/releases/tag/v1.0.0
- **Direct Download:** https://github.com/ijatc2007-star/curiouslab-upgraded/releases/download/v1.0.0/EduPlatformUpgraded.exe
- **SHA-256:** `7b589d90438282642cb298d868aaee848f6420b49fefaf48c7d0dffaf1158a88`

## Session Summary
- [2026-12-24 Upgraded Platform Build Summary](archives/conversations/2026-12-24-edu-platform-upgraded.md)
