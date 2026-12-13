![Reevetra: Review every trade. Keep your data.](assets/img/social-preview.jpg)

# Reevetra: Free Open-Source Trading Journal for MetaTrader 4 & 5

**English** | [فارسی](README.fa.md)

[![Live site](https://img.shields.io/badge/live-reevetra.github.io-7b6cf0)](https://reevetra.github.io/)
[![License: MIT](https://img.shields.io/badge/license-MIT-3d70ff)](LICENSE)
[![Works offline](https://img.shields.io/badge/data-stays%20in%20your%20browser-1bc5b3)](#privacy-and-security)
[![Languages](https://img.shields.io/badge/languages-English%20%7C%20%D9%81%D8%A7%D8%B1%D8%B3%DB%8C-e9607c)](README.fa.md)

**Reevetra** (*Review Every Trade*) is a free, open-source, private **trading journal** that runs entirely in your browser.
Upload your **MetaTrader 4 (MT4)** or **MetaTrader 5 (MT5)** account statement, journal every position with rich notes, tags,
checklists, ratings and screenshots, read your trading statistics, and share a read-only HTML view of your journal.
No account, no sign-up, no server that sees your trades.

- **Live site (use it now):** https://reevetra.github.io/
- **Persian landing page:** https://reevetra.github.io/fa.html
- **Feature tour with live demos:** https://reevetra.github.io/features.html
- **Source code:** https://github.com/Reevetra/Reevetra.github.io
- **Languages:** English and Persian / Farsi (RTL), dark and light themes
- **License:** MIT

> Keywords: trading journal, trade journal, forex journal, MetaTrader journal, MT4 journal, MT5 journal,
> MetaTrader statement analyzer, trading statistics, trade review, free open-source trading journal,
> ژورنال معاملاتی، ژورنال ترید، ژورنال متاتریدر.

## Why Reevetra

- **Built for MetaTrader.** Reads MT4 and MT5 statements (`.html`, `.htm`, `.csv`), including the detailed report, and rebuilds the MetaTrader results from your positions.
- **Private by design.** Your trades stay in your browser. Nothing is uploaded unless you choose to connect GitHub, and then a second copy goes to a private repository in your own account.
- **A real journal, not just a table.** Notes, tags, checklists, star ratings, custom fields and pasted screenshots for every position.
- **Statistics that follow your filters.** Net profit, profit factor, win rate, max drawdown, Sharpe ratio, a balance curve, tag performance and a monthly profit/loss calendar.
- **Free and open source.** MIT licensed, plain HTML/CSS/JS, no build step, no tracking, no ads.
- **Bilingual.** Full English and Persian (RTL) interface, and notes support both languages with automatic direction.

## Who it is for

Forex, gold, index and CFD traders who use MetaTrader 4 or 5 and want to review their trades, find patterns in their mistakes and wins, and keep a private trading diary without paying for a subscription or handing their data to a third party. It works for demo, real and contest accounts.

## Quick start
1. Open https://reevetra.github.io/ (or open `index.html` from disk; no build step, no server).
2. Drop a MetaTrader 4/5 statement (`.html`, `.htm` or `.csv`) on the upload card.
3. Press **Start review**, click a position and write your notes, tags, checklist and screenshots.
4. Press **Save** (or `Ctrl + S`) to keep a copy on GitHub, or use **Menu > Export** for a file backup.

### How to export a statement from MetaTrader
- **MT5:** open the *Toolbox > History* tab, right-click, choose *Report > HTML*, and save the file.
- **MT4:** open *Account History*, right-click, choose *Save as Detailed Report*, and save the HTML file.

The menu names can differ slightly between MetaTrader builds. If a file is not recognised, export the *Detailed* report (HTML) or a CSV and try again.

## FAQ

**Is there a free trading journal for MT4 and MT5?**
Yes. Reevetra is free, open source and works with both MetaTrader 4 and MetaTrader 5 statements.

**Do I need to create an account?**
No. Open the site, drop a statement and start journaling. GitHub sign-in is optional and only used for syncing.

**Where is my data stored?**
In your browser (`localStorage` and IndexedDB). If you connect GitHub, a second copy is saved to a private repository named `trade-journal-data` in your own GitHub account.

**Can I use it on my phone or on several devices?**
Yes. The site works on phones. To use more than one device, connect GitHub; changes are merged between devices, and you can always export your journal as a `.json` file.

**Does it work offline?**
You can open `index.html` from disk and use it without a server. GitHub sync needs the internet.

**Does it support Persian (Farsi)?**
Yes, the whole interface, the feature tour and the notes editor support Persian with right-to-left layout. See the [Persian README](README.fa.md).

**Which brokers does it work with?**
Any broker, because it reads the statement file MetaTrader itself produces.

**Is it affiliated with MetaQuotes?**
No. MetaTrader is a trademark of MetaQuotes Ltd. and Reevetra is an independent project. Nothing here is financial advice.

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

To enable **Connect GitHub** on your own deployment, follow `server-setup/SETUP.md` (English) or `server-setup/SETUP-FA.md` (Persian): create an OAuth App and deploy the tiny Cloudflare Worker in `server-setup/oauth-worker/`. Without it the app works fully with local storage only.

## Structure
```
index.html          page markup (no inline CSS/JS)
features.html       feature tour with live samples (standalone page)
README.fa.md        Persian README
robots.txt          crawler rules + sitemap link
sitemap.xml         pages for search engines
css/fonts.css       @font-face (Arad Regular + Bold, one font for the whole site)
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
assets/             fonts (Arad), favicon, vendor/purify.min.js
server-setup/       guides (SETUP.md, SETUP-FA.md) + Cloudflare Worker that exchanges the OAuth code for a token (stores nothing)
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
MIT, see `LICENSE`. The bundled font (Arad) and DOMPurify (Apache-2.0 or MPL-2.0) keep their own licenses; see `THIRD-PARTY.md`.
