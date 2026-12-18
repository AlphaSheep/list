# Design direction

An effortless mobile experience is the top priority. Start with what the shopper wants to do. The next action should be apparent on first use.

- **Shopping in store.** Assume one free hand, divided attention, and frequent phone locks. Make remaining items easy to scan and check. Keep the shopper’s place after interruptions and put recovery from a mistaken tap within thumb reach.
- **Preparing a list at home.** Let people move fluidly between typing, pasting, and choosing familiar purchases. Preserve typing focus when another entry is likely. Keep the keyboard closed when the task only needs taps.
- **Choosing an interaction.** Prefer direct actions and sensible defaults. Every visible control should earn its space. Reveal details when they become useful, and give occasional actions a discoverable, accessible path. Preserve existing functionality while reducing taps, decisions, and finger travel.
- **Giving feedback.** Make each action’s result immediately clear. Keep touch targets comfortable, keyboard focus predictable, and movement easy to follow. Respect reduced-motion preferences.

Keep the implementation simple. For interaction changes, use Playwright to walk through the affected journey at mobile viewport sizes, including a narrow screen. Check what stays visible, where focus lands, and how to recover from a mistake. Cover user-facing behavior changes with BDD scenarios that describe the shopper’s intent and the observable outcome.
