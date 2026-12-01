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

## Note

This is an interactive film player, not a pre-rendered MP4. Record the browser tab (or use OBS) if you need a file for YouTube / Shorts upload.
