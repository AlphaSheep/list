# 🛒 List

✨ List is a mobile shopping list that works offline after the first visit. The goal, above all else, is the best possible human user experience.

🫟 Slop-coded by Sol in like, three prompts, but then fixed up because LLMs have apparently never actually been shopping.

📃 Released under the [MIT License](LICENSE).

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

1. Install mkcert, then generate a certificate for your computer's Wi-Fi IP. Replace `<your-ip-addr>` in the command below and in step 4 with that address. [mkcert installation](https://github.com/FiloSottile/mkcert#installation)

   ```sh
   mkdir -p .certs
   mkcert -cert-file .certs/cert.pem -key-file .certs/key.pem <your-ip-addr> localhost
   ```

2. Copy `rootCA.pem` from the folder shown by `mkcert -CAROOT` to your phone as `rootCA.cer`. Keep the private keys on your computer. On iPhone, install the downloaded profile in Settings and enable full trust under **General → About → Certificate Trust Settings**. On Android, search Settings for **Install a certificate** and choose **CA certificate**. [iPhone certificate trust](https://support.apple.com/en-us/102390) · [Android certificate installation](https://support.google.com/pixelphone/answer/2844832)
3. Build and start the preview. Rebuild after making changes.

   ```sh
   npm run build
   npm run preview -- --mode lan
   ```

4. Open `https://<your-ip-addr>:4173/` on your phone. In Safari, choose **Add to Home Screen** and enable **Open as Web App**. In Chrome on Android, open the menu and choose **Install app** or **Add to Home screen**. Open the installed app once while connected before trying it offline. [Safari installation](https://support.apple.com/guide/iphone/iphea86e5236/ios) · [Chrome installation](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Installing)
