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
