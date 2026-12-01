# ads

Cinematic browser ad for [Playbook](https://play-book.org/) — **Everybody Wants The Outcome**.

A ~2 minute YouTube cut. Captions carry the narration. Score is generative via Tone.js. Market visuals via Three.js. Brand tokens, logo, and trade-alert emails mirrored from the live Playbook product.

## Run

```bash
npm install
npm run dev
```

Open the local URL, click **Play** (browser audio requires a click).

## Build

```bash
npm run build
npm run preview
```

## Stack

- [Three.js](https://threejs.org/) — candlestick world
- [Tone.js](https://tonejs.github.io/) — cinematic score + UI cues
- Vite

## Export video

1. Open the app in **Chrome or Edge**
2. Click **Record & Download**
3. Keep the tab visible for ~2 minutes
4. A file downloads: `playbook-everybody-wants-the-outcome.webm` (1920×1080)

YouTube accepts WebM directly. Convert to MP4 in HandBrake/ffmpeg only if a platform requires it.

```bash
ffmpeg -i playbook-everybody-wants-the-outcome.webm -c:v libx264 -pix_fmt yuv420p -c:a aac playbook-ad.mp4
```
