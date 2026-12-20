# 🛒 List

✨ List is a mobile shopping list that works offline after the first online visit to the production app. Each shop remembers its list, your spot, and past purchases. Your data stays in this browser (they all say that, but it's true! No way I'm paying for hosting this slop).

🫟 Slop-coded by Sol in like, three prompts.

## 🥑 Shop mode

- **Add** — type or paste one item per line. Try `Avos x2`. Open **Details** for an emoji or note.
- **Buy again** — tap past purchases without popping up the keyboard.
- **Tick off** — tap an item to mark it done. Drag the grip or use arrow keys to reorder. **Clear** saves completed purchases. Ticked off you cleared them? Tap **Undo**.

## ⚡ Dev mode

Node.js whatever the latest LTS is (here's your reminder to update) and pnpm.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm exec playwright install chromium
pnpm test
```

`pnpm test` runs unit tests and Playwright scenarios at two mobile sizes. On Linux, add `--with-deps` to the browser install if libraries are missing.

## 🚀 Build it

```sh
pnpm build
pnpm preview
```

### Install the local build on a phone

Use an HTTPS preview on the same Wi-Fi network as your computer. The production build includes the service worker for offline use.

1. Install mkcert, then generate a certificate for your computer's Wi-Fi IP. Replace `192.168.50.198` with that IP if it differs. [mkcert installation](https://github.com/FiloSottile/mkcert#installation)

   ```sh
   mkdir -p .certs
   mkcert -cert-file .certs/cert.pem -key-file .certs/key.pem 192.168.50.198 localhost
   ```

2. Copy `rootCA.pem` from the folder shown by `mkcert -CAROOT` to your phone as `rootCA.cer`. Keep the private keys on your computer. On iPhone, install the downloaded profile in Settings and enable full trust under **General → About → Certificate Trust Settings**. On Android, search Settings for **Install a certificate** and choose **CA certificate**. [iPhone certificate trust](https://support.apple.com/en-us/102390) · [Android certificate installation](https://support.google.com/pixelphone/answer/2844832)
3. Build and start the preview. Rebuild after making changes.

   ```sh
   npm run build
   npm run preview -- --mode lan
   ```

4. Open `https://192.168.50.198:4173/` on your phone using your computer's IP. In Safari, choose **Add to Home Screen** and enable **Open as Web App**. In Chrome on Android, open the menu and choose **Install app** or **Add to Home screen**. Open the installed app once while connected before trying it offline. [Safari installation](https://support.apple.com/guide/iphone/iphea86e5236/ios) · [Chrome installation](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Installing)
