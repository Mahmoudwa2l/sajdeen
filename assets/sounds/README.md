# Athan Sound Files

Place your Athan audio clips here. Requirements:

- **Format**: `.wav` (recommended) or `.mp3`
- **Duration**: ≤ 30 seconds (iOS limit), recommended 10-15 seconds
- **Files needed**:
  - `azan_default.wav` — Default Athan sound
  - `azan_makkah.wav` — Makkah Athan
  - `azan_madinah.wav` — Madinah Athan
  - `azan_alaqsa.wav` — Al-Aqsa Athan (Premium)
  - `azan_mishary.wav` — Mishary Athan (Premium)
  - `azan_nasser.wav` — Al-Qatami Athan (Premium)

## Android Setup
After adding files here, copy them to:
```
android/app/src/main/res/raw/
```
(filename without extension, e.g. `azan_makkah.wav` → `azan_makkah`)

## iOS Setup
Files are registered via `app.json` plugin config and bundled automatically.
