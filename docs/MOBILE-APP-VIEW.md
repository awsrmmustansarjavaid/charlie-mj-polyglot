# Mobile app view and Settings (v0.3.0)

## What "native mobile app" means here

Instagram and TikTok do not offer an official API that returns a person's personal feed, stories or reels. A re-implemented native screen therefore cannot show your real content, and scraping private APIs would break the platforms' terms. Polyglot instead runs the **official mobile site** in an isolated Chromium view, inside a phone frame, with a mobile device profile:

| Piece | Implementation |
| --- | --- |
| Real feed, stories, reels, messages | The official site, so everything is genuinely yours |
| Login | You sign in on the official page. Polyglot never sees or stores your password and only checks that a session cookie exists |
| Phone look and feel | Device profile (iPhone 15, Pixel 8 or Desktop): mobile user agent, touch and viewport emulation, phone bezel |
| App-style navigation | Polyglot's own bottom tab bar drives the real site (Instagram: Home, Explore, Reels, Messages; TikTok: For You, Following, Explore, Live) |
| Session status | "Signed in / Not signed in" chip, Log in button, Sign out (clears that platform's cookies locally) |
| Capture | **Capture this post** reads what is already on screen: caption, creator, hashtags, loaded comments, plus an optional screenshot |

There is **no sample or invented data anywhere**. The **Captured posts** view lists only posts you captured or saved.

## Settings page

| Section | Controls |
| --- | --- |
| General | Start page, default platform, default view, confirm-before-clearing, restore defaults |
| Mobile app & accounts | Device profile, zoom, bottom tab bar, keep sessions after restart, external links, camera/microphone, notifications and location permissions (all off by default), per-platform sign-in status and Sign out |
| Capture & copy | Open post after capture, usernames, timestamps, hashtags, metadata, Copy Everything format |
| Export | Default format and scope, default folder, UTF-8 BOM, PDF page size |
| Language & AI | OCR and translation provider (offline/online), default target language, OCR languages, confirm before online processing. Saved now, used when the engines ship |
| Privacy & data | Local-only mode, browser history, clipboard history (off), log redaction, open data folder, back up library, delete library, sign out of every platform |
| About | Version, runtime, edition (installed or portable), licence |

Settings are validated with Zod, stored as one JSON document in the local SQLite `settings` table, and applied live by the main process (device profile, zoom, permissions). Corrupt values fall back to defaults per section.

## Limits you should know

- Instagram and TikTok may change their mobile sites, show "open in app" prompts, or restrict automated-looking browsers. The tab-bar URLs and capture selectors are best guesses and **have not been tested against the live sites**.
- A mobile user agent in Chromium is emulation, not the native app; behaviour can differ from a phone.
- Capture is user-triggered and read-only. Polyglot does not scroll, click, bypass logins or CAPTCHAs, or collect hidden comments.
