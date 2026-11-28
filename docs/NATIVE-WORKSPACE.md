# Native Social Workspace (Option B)

Charlie MJ Polyglot opens in a **native workspace** by default. The official website is an optional second mode for the same platform.

## Modes

| Mode | What you see | Where data comes from |
| --- | --- | --- |
| **Native workspace** (default) | Polyglot's own React interface per platform (Instagram feed + creators strip, TikTok vertical viewer + comments drawer, Facebook feed, YouTube player layout) | Posts you **captured** from the official website, posts you **saved** locally, and clearly-labelled **SAMPLE** preview content |
| **Official website** | The real site in an isolated Chromium `WebContentsView` with its own persistent session per platform | You, signing in yourself. Polyglot never sees your password |

Switching modes keeps the selected platform. The website view is hidden whenever you leave that mode.

## Honesty rules (enforced in code and tests)

- A native-looking interface does **not** grant access to account data. No fake "real" posts are generated. Sample content is flagged `source: 'sample'`, shows a **SAMPLE** badge and a banner, and can be switched off.
- Capture is **user-triggered** and read-only: it reads what is already rendered for the signed-in user. No hidden endpoints, no automatic scrolling or clicking, no bypassing logins, CAPTCHAs or private-content permissions.
- Comment accounting separates **collected** from what the page **reports**; hidden or unloaded comments are never counted as collected.
- Platform selectors are heuristics. They are covered by unit tests against representative HTML, but **must be verified against the live sites** (see the compatibility matrix in `BUILD-STATUS.md`). Every capture records which strategy matched, and screenshots/manual text remain as fallbacks.

## Architecture

```
renderer/src
├── components/social/   PlatformSwitcher · NativeWorkspace · WebsiteView · ContentInspector · PostCard · EmptyFeed
├── components/shared/   CopyButton
├── platforms/           instagram · tiktok · facebook · youtube  (one workspace layout each)
├── services/            content-service (zustand store) · clipboard-service · platforms · sample-data
└── pages/Pages.tsx      Dashboard · Saved Content · Export Manager

main/services
├── browser-service      isolated sessions, renderer-measured bounds, structured capture, screenshots
├── export-service       save dialog, TXT/MD/DOCX/PDF/CSV/JSON/HTML, PDF via printToPDF
├── library-service      local library + write-only clipboard
└── database-service     SQLite schema + additive migrations
packages/content-extractor/page-extractor.ts   self-contained in-page extractor (tested in jsdom)
packages/export/                               normalized document model + exporters
```

The website view is positioned from bounds **measured by the renderer** (`ResizeObserver` → `browser:set-bounds`). This replaced fixed pixel offsets that made the view overlap the toolbar.

## Content Inspector

Tabs: **Post · Comments · Extracted Text · Translation · Saved**, plus an always-visible **Export** panel.

| Action | Result |
| --- | --- |
| Copy Caption / Hashtags / Post / Everything | Clipboard (write-only) |
| Copy comment (per item) / Copy All / Copy Selected | Clipboard |
| Save locally | SQLite on this device |
| Screenshot (website mode) | PNG attached to the post, stored locally |
| Export | Word, PDF, Markdown, Text, CSV, JSON or HTML; scope = complete post, caption, all comments, selected comments, original + translation; usernames/timestamps/hashtags/metadata optional; Arabic-script text keeps right-to-left direction |

## Navigation security

Website views may only navigate to approved suffixes (`instagram.com`, `facebook.com`, `fb.com`, `tiktok.com`, `youtube.com`, `google.com`, `gstatic.com`, `googleusercontent.com`) so sign-in redirects (for example YouTube → Google) work. All permission requests are denied. Node integration is off; context isolation and the sandbox are on.
