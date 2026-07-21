# QRCode Pro

A professional, fully client-side QR Code generator with multiple content types, custom styles, 2D/3D preview, and Docker support for self-hosted deployments.

> **100% client-side** — no data is ever sent to any server. Everything runs in the browser.

---

## Features

- **6 QR content types**: Text/URL, WiFi, E-Mail, Contact (vCard), SMS, Calendar (iCal)
- **Custom dot styles**: Square, Rounded, Dots
- **2D and 3D preview** — interactive 3D card with mouse-tracking tilt
- **3D QR Code Generation**: Export directly to STL or 3MF formats for 3D printing.
- **Bambu Studio Ready**: 3MF files are generated with full color palette metadata (Bambu Lab A1 / PLA Basic) and perfectly scaled for multi-color slicing.
- **Advanced 3D Modeling**: Configurable base thickness, borders, keychain holes, NFC/RFID slots, magnet slots, and custom embossed/debossed text.
- **Colors & transparency**: full color picker, transparent background support for 2D PNGs
- **Logo overlay**: upload any image, control size with a slider
- **Error correction levels**: L / M / Q / H
- **Export formats**: PNG (512px to 4096px), SVG (vector), STL (3D geometry), 3MF (3D multi-color), Copy to clipboard
- **History**: save, restore and delete QR configurations (stored in localStorage)
- **Bilingual**: English and Portuguese (auto-detected from browser, persisted)
- **Self-hosted ready**: Docker + nginx, also works as a static site (open `index.html`)

---

## Running with Docker (ZimaOS / any server)

```bash
# Build and start
docker compose up -d --build

# Access at:
http://<your-server-ip>:3210
```

The container uses nginx to serve the built static files. Port `3210` maps to internal port `80`.

To change the port, edit `docker-compose.yml`:
```yaml
ports:
  - "YOUR_PORT:80"
```

---

## Running locally (without Docker)

If you just want to use it without a server:

```bash
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

Alternatively, after building:

```bash
npm run build
```

You can open `dist/index.html` directly in your browser — no server needed, as the app is fully client-side.

---

## Building for production

```bash
npm run build
```

The output goes to `dist/`. Copy this folder to any static hosting (nginx, Apache, Caddy, etc.).

---

## Tech stack

- [React](https://react.dev) 19 + TypeScript
- [Vite](https://vitejs.dev) 6
- [Tailwind CSS](https://tailwindcss.com) v4
- [qrcode](https://www.npmjs.com/package/qrcode) — QR generation engine
- [three](https://threejs.org/) — 3D model processing
- [bambu-3mf](https://www.npmjs.com/package/bambu-3mf) — Advanced 3MF package for Bambu Studio
- nginx (for Docker serving)

---

## QR Content Formats

| Type | Protocol |
|------|----------|
| URL / Text | plain string |
| WiFi | `WIFI:S:...;T:WPA;P:...;;` |
| E-Mail | `mailto:...?subject=...&body=...` |
| Contact | vCard 3.0 |
| SMS | `smsto:phone:message` |
| Calendar | iCal / VCALENDAR 2.0 |

---

## License

MIT
