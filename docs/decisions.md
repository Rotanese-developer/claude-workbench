# Why it's built this way

**Date:** 31 December 2026. **Status:** accepted.

## What it has to do

Open from an iPhone's Home Screen, work with no internet, never lose a note, keep personal details out of public code, cost nothing, and stay simple enough for a beginner to change.

## Decision 1: a Home Screen web app on GitHub Pages

| Choice | Good | Bad |
|---|---|---|
| **Home Screen web app (chosen)** | Free, own icon, works offline, no Mac needed | Setup needs two repositories |
| Claude artifact | Nothing to set up | On an iPhone it's only a shortcut, and it needs internet |
| App Store app | Feels most like an app | Needs Apple's tools and a paid account |

GitHub Pages is free only for public repositories, so the code is public and the data is not.

## Decision 2: save on the phone first, then to a private repository

The app never waits for the internet to save. Every item has its own time stamp, and the newer one wins, one item at a time. So a note written offline and a tick made somewhere else both survive.

*Trade-off:* if the same note is edited in two places before they meet, the newer text wins. The older one is lost unless it had already been saved to GitHub, which keeps past versions.

*Also considered:* a permanent log of every change, like a bank statement. It's safer for tasks, but too much machinery for ticks and notes.

## Decision 3: two data files

`workbench.json` is written only by the app. `personal.json` is only read by the app. They can't overwrite each other, and Claude can improve your personal prompts without touching your notes.

## Decision 4: no outside code

No frameworks and no packages in the app itself. There's nothing to update and nothing that could change behind your back. The browser is told to run only this app's code and to talk only to GitHub.

## Known limits

- The GitHub key is stored on the phone. It should be able to open only the one private repository.
- Other apps published from the same GitHub account share one web address, so their code could read this app's storage in the same browser. Only publish code you trust there.
- One person, a few hundred notes. If it ever holds thousands, split the notes into their own files.

## Look at this again if

you want the app on a second device every day, you start storing photos, or GitHub changes what its free plan includes.
