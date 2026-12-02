# Shift — Commute Companion

A proactive commute companion for University of Birmingham (Edgbaston) students:
getting to campus reliably, and making the greener way the easy way.

Design and engineering rules: [docs/DESIGN_SPEC.md](docs/DESIGN_SPEC.md).

You need **Node.js 20.19 or newer** (`node -v` to check) and Git.

## 1. Get the code

First time:

```bash
git clone https://github.com/Zayan-26/shift-commute-app.git
cd shift-commute-app
npm install
```

Already cloned? Get the latest changes:

```bash
git pull origin main && npm install
```

## 2. Run it locally

On your laptop:

```bash
npm run dev
```

Open the `Local` address it prints (usually http://localhost:5173).

On your phone over Wi-Fi (phone and laptop on the same network):

```bash
npm run dev -- --host
```

Open the `Network` address it prints (for example `http://192.168.1.20:5173`) in your
phone’s browser. If it doesn’t load, allow Node through your laptop’s firewall. Installing
to the home screen and offline mode need HTTPS, so use a deployed link for those.

Check a production build before sharing:

```bash
npm run build && npm run preview
```

## 3. Deploy

### Vercel or Netlify (one click)

Import the GitHub repository at [vercel.com/new](https://vercel.com/new) or
[app.netlify.com/start](https://app.netlify.com/start) and use these settings:

| Setting          | Value           |
| ---------------- | --------------- |
| Framework        | Vite            |
| Build command    | `npm run build` |
| Output directory | `dist`          |

Vercel also reads them from `vercel.json`. Every push to `main` redeploys automatically.

### Docker

```bash
docker build -t shift-app . && docker run -p 8080:80 shift-app
```

Then open http://localhost:8080. The image builds with Node 20 and serves the result with
nginx (`nginx.conf`).

## Install on your phone

Open the deployed link on your phone, then:

- **iPhone (Safari):** Share → Add to Home Screen.
- **Android (Chrome):** menu → Install app.

Shift then opens full screen like a native app. Tap **Controls** (bottom right) to fire
alerts and edge states.

## Prototype controls

On a desktop browser (768px and wider) the app shows in a phone frame next to the
**Live Data & Trigger Console**. The toolbar toggles:

- **Mobile Fullscreen**: the app without the phone frame.
- **Annotation Mode**: numbered pins on the screen, matched to
  Finding → Design choice → Principle cards.
- **Deck Export View**: all 10 annotated screens for slides (printable), and a clean
  four-screen row for the poster. Esc exits.
- **Usability Test Mode**: guided tasks, timers, tap counts, the SUS questionnaire and
  CSV/JSON export.

State is saved in the browser. **Reset app state** in the console returns the app to its
first-launch state. Usability results are kept separately on that device until you
export or clear them.
