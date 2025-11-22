# Dual-End Sync Demo

A Node.js + Express + WebSocket demo that links a Control Panel (Mac) and a Display (iPad). The display shows a looping idle video, can play selected videos, and supports scrolling text overlays. Everything runs with `npm install && npm start`.

## Getting started
1. Install Node.js 18+.
2. Install dependencies (also generates sample videos via `ffmpeg-static`):
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
4. Open the Control Panel on your Mac: `http://localhost:3000/control`
5. Open the Display page on your iPad over LAN: `http://<your-mac-ip>:3000/display`

> Tip: ensure the Mac firewall allows incoming connections. Find your LAN IP with `ipconfig getifaddr en0` (macOS) and replace `<your-mac-ip>` above.

## Features
- **Static assets**: `/control` and `/display` pages served from Express.
- **Video API**: `GET /api/videos` lists all `.mp4` files in the `videos/` folder.
- **WebSocket channel**: JSON messages
  - `{type:"playVideo", video:"xxx.mp4"}`
  - `{type:"showText", text:"..."}`
- **Display state machine**: `idle` → `showingText` → `idle`, with `playVideo` overriding any text scroll and returning to idle after playback.
- **Idle loop**: auto-generated `videos/idle.mp4` (black loop) and `videos/sample.mp4` (color bars) if missing.
- **Text overlay**: smooth upward scroll, supports multiline and mixed languages, becomes scrollable after the animation to review all text.
- **Control UI**: video list (refreshable), text box for long messages, and live WebSocket connection status.

## Folder structure
- `server.js` – Express server, API routes, WebSocket hub.
- `public/control/index.html` – Control Panel UI.
- `public/display/index.html` – Display UI with idle/command videos and text overlay.
- `videos/` – Video assets (auto-created). Add your own `.mp4` files here.
- `scripts/initAssets.js` – Runs on `npm install` to ensure idle/sample videos exist using `ffmpeg-static`.

## LAN access notes
- Both devices must be on the same Wi‑Fi/LAN.
- Use the Mac’s LAN IP when opening on iPad (e.g., `http://192.168.0.10:3000/display`).
- If you change the port, set `PORT=4000 npm start` and adjust URLs accordingly.

