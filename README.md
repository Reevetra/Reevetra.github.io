# Reevetra

Reevetra (*Review Every Trade*) is a free, open-source, private, browser-only journal for MetaTrader 4 / 5 statements. Upload a report, journal every position
(rich notes, tags, checklists, ratings, screenshots…), read your numbers, and share a read-only HTML view.
Nothing is uploaded anywhere unless you connect GitHub (optional): data lives in your browser's `localStorage`,
and with GitHub connected a second copy is saved to a private repository in your own account (`trade-journal-data`).

- Live site: https://reevetra.github.io/
- Feature tour (with live samples): https://reevetra.github.io/features.html
- Source: https://github.com/Reevetra/Reevetra.github.io
- License: MIT (see `LICENSE`; third-party notices in `THIRD-PARTY.md`)
- Current version: see `js/version.js` and `docs/CHANGELOG.md`
- Languages: English (default) and Persian (RTL)
- Themes: dark and light (switch on the header)

## Quick start
1. Open the site (or `index.html` from disk; no build step, no server).
2. Drop a MetaTrader 4/5 statement (`.html`, `.htm` or `.csv`) on the upload card.
3. Press **Start review**, click a position and write your notes, tags, checklist and screenshots.
4. Press **Save** (or `Ctrl + S`) to keep a copy on GitHub, or use **Menu > Export** for a file backup.

## Features page (`features.html`)
`features.html` is a standalone landing page that explains the app with animated, interactive samples. It needs no
data and no login. It is linked from **Menu > Help > Features** in the app and can be opened directly.

- **What it contains**: a hero with an animated candlestick chart and four counters, a sticky table of contents,
  and 13 feature sections, each with a short text and a live demo:
  1. Statements (drop a report, get positions) 2. Accounts 3. Dashboard 4. Results 5. Trade table 6. Calendar
  7. Journal workspace 8. Custom fields 9. Screenshots 10. Export 11. GitHub sync 12. Other devices 13. Look & privacy
- **Language**: English by default, Persian (RTL) through its own switch. It shares the `mt-journal-lang` key with the
  app, so the choice follows you. Translations live in `js/features-i18n.js` (exact-string dictionary, `data-fa`
  attributes for text with inline markup, and a MutationObserver for text created by the page script).
- **Theme**: dark and light, one button on its header; same theme key as the app.
- **Self-contained**: its CSS and scripts are inline in the file (only `css/fonts.css`, the fonts and
  `js/features-i18n.js` are shared). The version number is in the `?v=` of those two links.
- **Editing it**: add a `section.feat` with a unique `id`, a `data-t` title (shown in the table of contents),
  a `.txt` block (number, `h2`, text, bullet list) and a `.demo` block. The table of contents, scroll highlighting and
  reveal animation are built automatically. For Persian add the English text to the dictionary in `js/features-i18n.js`.
- **Keeping it true**: when a feature changes (menu items, sync behaviour, limits), update both the English text here
  and the Persian entry, and mention it in `docs/CHANGELOG.md`.

## What the app does
- **Statements**: reads account, broker, server, currency, leverage and every closed position (MT5 *Positions*, MT4 *Closed Transactions*, detailed reports included).
- **Accounts**: one tab per account number plus *All statements*; real / demo / contest badges; merge or keep separate.
- **Dashboard**: net profit, profit factor, win rate, max drawdown, expected payoff, recovery factor, Sharpe ratio, Buy/Sell mix, a hoverable balance curve and tag performance. Everything follows the filters.
- **Results**: the MetaTrader report rebuilt from your positions (profit & efficiency, drawdowns, streaks, holding time, Long vs Short, best/worst day and symbol).
- **Trade table**: sort, search by ticket, filter by symbol, side, result, journal status and dates; 10 / 20 / 50 / All per page.
- **Calendar**: monthly P/L heat map with weekly totals; click a day to filter the table.
- **Journal workspace**: rich notes (English and Persian, auto direction), tags with presets, checklist, star rating, 1-10 scale, yes/no, number, short text, link, screenshots.
- **Custom fields**: add or remove a field for one position or for all; the template is remembered.
- **Screenshots**: paste with `Ctrl + V`; compressed to WebP, cached on the device (IndexedDB) and stored as separate files on GitHub; full-screen viewer with download and delete + undo.
- **Export**: journal data `.json`, read-only HTML view, positions CSV, weekly report (print to PDF). A reminder appears after 14 days without an export.
- **GitHub sync**: OAuth sign-in, private repository in your account, manual save by default (auto-save optional), live merge between devices, deletions travel to every device.

## Keyboard shortcuts
| Keys | Action |
|---|---|
| `Ctrl + S` | Save to GitHub |
| `Alt + ←` / `Alt + →` | Previous / next trade in the journal |
| `Esc` | Close menu / viewer, back to the table |
| `Ctrl + V` | Paste a screenshot into the selected image field |

## How journals follow your statements
Each note is stored under the position's MetaTrader **ticket**. When you upload a newer statement, every
position whose ticket is already in your journal gets its notes back automatically. Tick
*Keep earlier positions and add the new ones* to build up your history from weekly statements.
Browser storage is per device and per address: use **Export > Journal data** to back up or move devices.

## Several statements
Every statement is read for its account number, broker, server, currency and leverage. The same account number is merged automatically; a different one asks whether to **merge** or **keep as a separate statement**. Separate statements get their own tab (plus *All statements*), their own balance and their own Results.

## Privacy and security
- No analytics, no tracking, no server that sees your trades. The only network calls are to `api.github.com` after you connect GitHub (and to the small OAuth worker once, to exchange the sign-in code).
- The GitHub token is kept in your browser's `localStorage`; the repository it writes to is private.
- A Content-Security-Policy (meta tag in `index.html` / `features.html`) allows scripts only from this site and calls only to this site, `api.github.com`, GitHub content hosts and the sign-in worker.
- Notes and imported data are sanitised (DOMPurify, vendored in `assets/vendor/`) before being shown; exports are sanitised too.
- Deleting a journal asks for confirmation and offers a backup first.

## Deploy on GitHub Pages
1. Create a **public** repository named exactly `Reevetra.github.io` under the `Reevetra` organization (organization or account name + `.github.io`).
2. Upload everything in this folder to the repository root (`index.html` must sit at the top level; the `.nojekyll` file makes GitHub serve the files as they are).
3. Settings > Pages > Source: *Deploy from a branch*, Branch: `main`, folder: `/ (root)`. The site appears in a minute or two after each push.

On Windows you can double-click `publish/publish.bat` to push this folder; run `publish/publish-login.bat` once first: it asks for your GitHub username and a token (classic, box `repo`), checks that the account can push, and saves them on this computer (token encrypted for your Windows user, both files ignored by git). No browser sign-in is needed. Progress is written to `publish/publish-log.txt`. The whole `publish/` folder is ignored by git and is never uploaded to GitHub.

To enable **Connect GitHub** on your own deployment, follow `server-setup/SETUP-FA.md` (Persian guide): create an OAuth App and deploy the tiny Cloudflare Worker in `server-setup/oauth-worker/`. Without it the app works fully with local storage only.

## Structure
```
index.html          page markup (no inline CSS/JS)
features.html       feature tour with live samples (standalone page)
css/fonts.css       @font-face (Vazirmatn, one font for the whole site)
css/base.css        layout, core components, palette variables
css/theme.css       palette, tiles, gallery, lightbox
css/components.css  icons, dropdown, dialog, new field types, chart hover
css/responsive.css  mobile header, collapsible filters
css/panels.css      accounts, journal, results, calendar, sync menu
css/header.css      header, main menu, RTL, compact header, light-theme header
css/cards.css       shared card look, calendar tints, RTL and scrollbar fixes (loaded last)
js/version.js       version number (see docs/CHANGELOG.md)
js/icons.js         inline SVG icon set (Lucide style)
js/utils.js         helpers, sanitiser, toast
js/store.js         state, localStorage, section template
js/imgstore.js      screenshot store (IndexedDB cache + GitHub files)
js/parser.js        MT4/MT5 HTML + CSV parsing, statement/journal import
js/stats.js         statistics, dashboard cards, hoverable balance curve
js/table.js         filters, sorting, pagination
js/journal.js       journal workspace, sections
js/editor.js        rich-text toolbar and commands
js/fields.js        field types, add/delete field, image compression
js/lightbox.js      screenshot viewer
js/export.js        journal data export (.json) and backup timestamp
js/share.js         read-only HTML view + weekly report
js/calendar.js      monthly P/L calendar
js/results.js       MetaTrader-style Results block
js/accounts.js      accounts, merge rules, delete journal
js/safe.js          safe rendering of remote HTML (DOMPurify rules)
js/github.js        GitHub sync (OAuth login, private repo storage, live merge)
js/i18n.js          English / Persian translation of the app
js/features-i18n.js Persian (RTL) translation of features.html
js/app.js           wiring: upload flow, menus, theme, compact header, init
assets/             fonts (Vazirmatn), favicon, vendor/purify.min.js
server-setup/       guide + Cloudflare Worker that exchanges the OAuth code for a token (stores nothing)
docs/BLUEPRINT.md   architecture, data model, flows
docs/CHANGELOG.md   version history
.nojekyll           tells GitHub Pages to serve the files as they are
LICENSE             MIT license
THIRD-PARTY.md      notices for the bundled font and DOMPurify (license texts in licenses/)
publish/             Windows publishing helpers (publish.bat, publish-login.bat + .ps1, sign-in files); never uploaded to GitHub
```

## Development notes
- Plain HTML/CSS/JS, classic scripts with shared globals (works from `file://`). No build step.
- If you edit one of the two small inline scripts in the `<head>` of `index.html`, update its `sha256-` hash in the Content-Security-Policy tag, otherwise the browser blocks it. If you add a new host the app talks to, add it to `connect-src`.
- Bump the version in `js/version.js` **and** the `?v=` of every tag in `index.html` and `features.html` (cache busting); add an entry to `docs/CHANGELOG.md`.
- New UI text: add `"English": "فارسی"` to `FA` in `js/i18n.js`. New text on the features page: `js/features-i18n.js`.
- Details, data model and flows: `docs/BLUEPRINT.md`.

## Troubleshooting
| Problem | What to do |
|---|---|
| Old look after an update | Hard refresh (`Ctrl + F5`); the `?v=` number changes with every version |
| Statement not recognised | Export the *Detailed* report (HTML) or CSV from MetaTrader and try again |
| Notes missing after a new statement | Notes follow the ticket; tick *Keep earlier positions* when uploading |
| Data differs between devices | Press **Save** on the device with the newest edits; the other one merges on refresh |
| Switched browser or lost data | Restore from GitHub, or import the exported `.json` |

## License
MIT, see `LICENSE`. The bundled font (Vazirmatn, SIL OFL 1.1) and DOMPurify (Apache-2.0 or MPL-2.0) keep their own licenses; see `THIRD-PARTY.md`.
