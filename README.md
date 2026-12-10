# Transaction Demo Studio

A mobile-first transaction simulation website with Send Money, Buy Goods, Pay Bill, and Pochi la Biashara flows. Transaction previews are simulations only; no payment is sent or verified.

## Run locally

Open `index.html` in a browser for the transaction preview. For the offline app shell, service-worker caching, and browser notifications, use HTTPS or run `python -m http.server 8000` and visit `http://localhost:8000`.

The Messages shortcut opens a local demo inbox. On first launch, it adds sample conversations to this device's IndexedDB; they remain there across page reloads. Sample text updates from the app templates are synchronized on reload unless that message was manually edited in the inbox. Some sample sender labels resemble familiar services, but every sample is explicitly marked as local demo content and does not come from or contact those services. **Save demo messages automatically** is on by default. When a transaction is completed, its confirmation-popup text is stored in the conversation for the fictional sender name configured in Messages settings. Each message is visibly labelled as a demo; it is not SMS, does not touch the phone's SMS inbox, and is never transmitted. You can turn off automatic transaction-message saving, or edit and delete local demo records from the in-app inbox. Settings use browser storage.

Enable notifications from the Messages settings. Browsers and Android require explicit notification permission. In a regular browser, notifications need HTTPS or localhost; when packaged for Android, the Capacitor Local Notifications plugin creates native notifications in its own demo channel. Tapping a notification opens its local conversation.

## Deploy to Vercel

Keep the static site files and `assets/` directory at the deployed site root. The site remains static and requires no server, account, gateway, or network access for generating local demo messages. The first page load must install the service worker before offline use is available.

## Android app

Install Node.js, Android Studio, a supported JDK, and the Android SDK. From the project root:

```powershell
npm install
npm run android:sync
```

The Android project is included. For later source changes, run `npm run android:sync`. Open it with `npm run android:open`, or build a debug APK on Windows:

```powershell
Set-Location android
.\gradlew.bat assembleDebug
```

The APK is written to `android\app\build\outputs\apk\debug\app-debug.apk`. Install it on a test device, grant notification permission from Messages settings, enable automatic demo messages, and complete each of the four supported demo transaction flows. Confirm each local inbox message reflects its preview, tap its local notification to open the matching conversation, repeat Done to check duplicate prevention, then force-stop/restart and verify the inbox and settings persist. After the app shell is available, message generation and storage also work offline; no SIM or SMS permission is needed.

## Existing features

- Send Money, Buy Goods / Till, Pay Bill, and Pochi la Biashara transaction previews with Africa/Nairobi date and time.
- Demo reference copying, sharing, and text receipt download.
- Searchable message conversations with grouped timestamps, read/unread state, message details, edit/copy/delete actions for local demo records, sender settings, and light/dark message themes.
- Other shortcuts explain when actions are not supported in the simulation.

The design is not an official M-PESA application. Configured transaction sender names must be fictional; real financial, telecom, and messaging organization names are rejected. Preloaded sender labels are display-only local samples, not authentic messages or service notifications. Roboto is bundled locally under its SIL Open Font License at `assets/OFL.txt`.
