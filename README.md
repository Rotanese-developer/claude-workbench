# Claude workbench

A small app for learning what Claude can do, one project at a time. It opens from an iPhone's Home Screen and works with no internet.

No tracking, no ads, no outside code. **Your notes and answers are never in this repository.**

## How it fits together

```
 iPhone (always saved here first)          GitHub
┌──────────────────────────────┐   ┌───────────────────────────────┐
│ the app, from this public    │   │ private repository            │
│ repository                   │   │   workbench.json  your ticks, │
│                              │──>│                   notes, edits│
│                              │<──│   personal.json   your own    │
│                              │   │                   answers     │
└──────────────────────────────┘   └───────────────────────────────┘
```

## Set it up once

1. **Publish the app.** Settings → Pages → Source → **GitHub Actions**. Then Actions → Test and publish → Run workflow. The address is `https://YOUR-USERNAME.github.io/claude-workbench/`.
2. **Put it on the iPhone.** Open that address in Safari, then Share → **Add to Home Screen**. Use the icon from now on, because Safari and the icon keep separate data.
3. **Connect your private repository.** Tap “Saved here” at the top and follow the two steps.

## What each file does

| File | Job |
|---|---|
| `app/js/content.js` | Every word on every card. **Start here.** |
| `app/js/main.js` | Draws the screens and handles taps |
| `app/js/core.js` | The rules: newer change wins, filling in blanks |
| `app/js/store.js` | Saves on the phone |
| `app/js/sync.js` | Saves to the private repository |
| `app/css/app.css` | Colors, sizes, spacing |
| `app/sw.js` | Keeps a copy so the app opens offline |
| `docs/decisions.md` | Why it’s built this way |
| `tests/` | Automatic checks |

## Change something

```bash
npm start        # open http://127.0.0.1:8080/workbench/
npm test         # the rules, about a second
npm run stamp    # after any change in app/, before you push
npm run e2e      # uses the whole app in a phone-sized browser (needs Playwright)
```

**A good first change:** rewrite one sentence on one card in `app/js/content.js`. Run `npm test`, then `npm run stamp`, then push. The app on your phone will say “A new version is ready.”

The headline font is Barlow Condensed, under the SIL Open Font License (`app/fonts/OFL.txt`).
