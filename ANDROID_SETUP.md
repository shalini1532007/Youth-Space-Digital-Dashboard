# Running Youth Space Digital Dashboard on Android

This project is already configured to fit mobile screens (`viewport-fit=cover`, Android safe-area padding, `overflow-x: hidden`, touch-friendly bottom quick navigation) and supports Android in two ways:

---

## Option A: Installable Android App (PWA — Built In, Zero App Store Needed)

The application includes a Web App Manifest (`/manifest.webmanifest`), Android home-screen icons (`/icons/icon-192.png`, `/icons/icon-512.png`), and a network-first Service Worker (`/sw.js`).

1. Deploy the Next.js + PostgreSQL app to any HTTPS host (Vercel, Render, Railway, or Fly.io).
2. Open the site in **Google Chrome on Android**.
3. Tap the **"Install"** banner (or Chrome menu `⋮` → **Add to Home screen** → **Install**).
4. **Youth Space** installs onto the Android home screen with its own app icon, full-screen standalone window, and quick shortcuts (`Share an Idea`, `Vote on Ideas`, `Digital Noticeboard`).

---

## Option B: Package as an Android `.apk` with Capacitor (Pre-Configured)

`capacitor.config.json` and `capacitor-web/index.html` are already included in the repository:
- Default `server.url` in `capacitor.config.json` is `http://10.0.2.2:3000` (connects Android Emulator directly to `npm run start` running on your PC).
- For a real Android phone or Play Store release, change `server.url` in `capacitor.config.json` to your live HTTPS server URL (and set `cleartext: false` and `allowMixedContent: false`).

### Steps to Generate the Android Project
```powershell
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
npx cap open android
```
Then build or run the APK directly inside Android Studio.
