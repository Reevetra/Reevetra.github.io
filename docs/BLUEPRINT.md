# Reevetra · Blueprint

How the app works, where things live, and how to extend it. Plain HTML/CSS/JS, no build step, no server.

## 1. Principles
- **Private by default**: everything stays in the browser (`localStorage`). Export files are the only way data leaves.
- **Ticket is identity**: a journal entry belongs to a MetaTrader ticket, never to a table row or a file.
- **Statements are disposable, journals are not**: statements can be replaced or merged any time; notes survive.
- **Classic scripts, shared globals**: works from `file://` and GitHub Pages alike (ES modules would not open from disk).

## 2. Files and load order
`index.html` loads CSS in this order (later files win): `fonts` > `base` > `theme` > `components` > `responsive` > `panels` > `header` > `cards`.
`cards.css` is last on purpose: it overrides earlier files with the shared card look, the calendar tints and the Persian/RTL fixes. `header.css` holds the header, main menu, Persian/RTL rules, the compact (scrolled) header and the light-theme header overrides.
JS is loaded in this order (all classic scripts sharing globals; `purify.min.js` is loaded first):

| File | Responsibility |
|---|---|
| `assets/vendor/purify.min.js` | DOMPurify (sanitiser used by `safe.js`) |
| `version.js` | `APP_VERSION`, writes `vX.YY` into `#appVer` |
| `icons.js` | Inline SVG icons: `icon(name,size)` and `<i data-icon="...">` hydration |
| `utils.js` | `$`, `money`, `esc`, `cleanHtml` (sanitiser), `notify` (toast with optional action) |
| `store.js` | State (`trades`, `journals`), section template, `save/load`, localStorage keys |
| `imgstore.js` | Screenshot store: references `img:<hash>.<ext>`, IndexedDB cache, legacy base64 conversion |
| `parser.js` | Read file (UTF-8/16), MT4/MT5 HTML + CSV > trades; merge and mismatch checks; journal import |
| `stats.js` | `computeStats`, dashboard cards, balance curve with smart hover tooltip, tag performance |
| `table.js` | Filters, sorting, pagination |
| `journal.js` | Journal workspace, two balanced columns, section tools, rating/chips/images |
| `editor.js` | Rich-text toolbar, commands, active states, word count |
| `fields.js` | Field types, add/delete field (this position / all), image limit and compression |
| `lightbox.js` | Screenshot viewer (prev/next, download, delete + undo) |
| `export.js` | `buildPayload`, journal data export (`.json`), CSV, backup timestamp |
| `share.js` | Read-only HTML view and weekly report |
| `calendar.js` | Monthly P/L calendar (cells use `.up`/`.down` classes + `--a` alpha variable) |
| `results.js` | MetaTrader-style Results block (computed from positions, terminal-only items read from the statement) |
| `accounts.js` | Accounts, merge/keep-separate flow, remove statement, delete journal, `askChoice` dialogs |
| `safe.js` | `safeHtml()` / `renderSafe()`: the only way remote HTML is rendered |
| `github.js` | GitHub sync: OAuth, private repo, save/pull/merge, polling, tombstones |
| `i18n.js` | English/Persian: dictionary `FA`, patterns `FA_RE`, DOM translator (MutationObserver), `setLang()` |
| `app.js` | Upload flow, header menu, theme, compact header on scroll, backup reminder, init |

Separate page: `features.html` (+ `features-i18n.js`), see section 12.

## 3. Data model
```
trade   { id, position, open, close, symbol, side, volume, entry, exit, dp, sl, tp, commission, swap, gross, net }
journal { sections[], touched, updated, meta:{symbol,side,open} }   // stored under journals[ticket]
section { id, title, type, value, dir? }                           // type: text | chips | checklist | rating | scale | toggle | number | short | link | images
```
`localStorage` keys (all prefixed `mt-journal-`): `trades-v3` (statement), `data-v3` (journals), `statements-v4` (accounts), `scope` (active account tab), `meta-v1` (journal id, title, tombstones), `template-v1` (section template), `github-v1` (sign-in token) and `gh-state` (sync sha / last sync), `lang`, `results-open`, `last-export`, `first-use`, `backup-snooze`, plus the theme key (`THEME` in `app.js`). Screenshots live in IndexedDB (`imgstore.js`), not in `localStorage`.

## 4. Flows
**Upload statement** → `readText` (BOM-aware) → `rowsFromHtml/Csv` → `extract` (header detection for MT5 *Positions* and MT4 *Closed Transactions*)
→ optional merge → `renderAll` → user presses **Start review** (the app never jumps on its own).

**Merge rules** (statement upload with “keep earlier positions”, or a journal file that contains a statement):
1. Same ticket must describe the same trade (symbol, side, volume, open time, entry). Otherwise the import stops with an error and nothing changes.
2. A journal entry whose `meta` disagrees with the statement’s trade for that ticket also stops the import.
3. Otherwise positions are unioned; the message says whether the new file is a newer or earlier period or overlaps.
4. For the same ticket’s journal, the entry with the newer `updated` wins.

**Journal edit**: any change calls `save()` which marks the entry `touched`, stamps `updated` and `meta`. Only touched entries are persisted/exported.

**Sections**: *Only this position* removes from one journal; *All positions* also edits the template, so future journals follow.

**Exports**
- *Journal data* `.json` v4: `{statement, journals}`. Uploading just this file restores both.
- *HTML view*: self-contained, read-only, direction-aware (`dir=auto` per paragraph), fonts embedded when served over http(s).
- *Weekly report*: latest trading week (Mon–Sun) with daily P/L, best/worst, tag stats and notes; print to PDF.
- *Backup reminder*: banner after 14 days without a JSON export (snooze 3 days).

**Images**: max 500 KB each; larger files are re-encoded (smaller size/quality steps) and rejected if they cannot fit.

## 5. Extending
- **New field type**: add to `FIELD_TYPES`, `newSection`, `secFilled`, `fieldBody` (fields.js), a renderer in `viewSection` (share.js), weight is automatic (columns are balanced by measured height).
- **New statement format**: teach `extract()` (parser.js) the header names; keep returning the `trade` shape.
- **New dashboard card**: compute in `computeStats`, render in `renderStats`.

## 6. Deploy
Repository `Reevetra/Reevetra.github.io` (root = this folder), Pages source = Deploy from a branch (`main`, `/ (root)`). `.nojekyll` is present, so files are served as they are (no Jekyll build).

## 7. Roadmap / ideas kept in mind
- Sync: done (private GitHub repo in the user's account, see section 9).
- PWA install + offline cache, per-tag analytics over time, CSV export of journal.

## 8. Accounts, results and journal layout
- **Accounts**: `accounts[] {key,label,broker,sources[]}`; `source {number,name,broker,server,currency,leverage,kind,mode,initial,initialFrom,fileName,results[]}`. Trades carry `acc` (account key) and `src` (account number). `allTrades` is everything, `trades` the active scope (`scope` = account key or `all`), `initial` the summed start balance of the scope.
- **Import**: same account number -> merge (or replace when the checkbox is off); tickets overlap without conflict -> adopt; otherwise ask *merge / keep separate*. Ticket collisions get ids `number:ticket`.
- **Payload v5** (`buildPayload`): `{title, accounts, trades, journals, template}`; v3/v4 files still import (`ingestPayload`).
- **Results** (`results.js`): every MT5/MT4 Results item is computed from positions; terminal-only items (equity drawdown, margin level, MFE/MAE) are read from the statement and marked with a diamond.
- **Masonry**: `#sections` is a CSS grid with 8px rows; each card spans `ceil((height+12)/8)` rows, re-measured by ResizeObserver.
- **Cloud**: replaced by `github.js`.

## 9. GitHub sync
- **Storage**: private repo `<user>/trade-journal-data`, created automatically. Per journal: `journals/<id>/data.json`, `journals/<id>/meta.json` (title, date, counts for the restore list), `journals/<id>/img/<hash>.<webp|png|jpg>`.
- **Login**: GitHub OAuth (scope `repo`). `server-setup/oauth-worker/worker.js` (Cloudflare Worker, holds the client secret) only exchanges the one-time `code` for a token. All data goes browser <-> `api.github.com`. Token is kept in `localStorage` (`mt-journal-github-v1`).
- **Images**: base64 screenshots are cut out of the JSON on save (`ghPack`) and put back on restore (`ghUnpack`); only missing files are uploaded or downloaded.
- **Save**: blobs -> tree -> one commit -> fast-forward `PATCH` of the branch ref. Conflict = sha of remote `data.json` differs from the one stored after the last sync (`gh.sha`); the user chooses merge or overwrite.
- **Public API kept for other files**: `cloudDirty()` (called after every change) and `cloudInit()` (called on start).
- **Deletions**: removing a statement or clearing a note writes a tombstone to `meta.del` (`accounts[key] = {ts, nums}`, `notes[ticket] = ts`). Tombstones are part of the payload (`deleted`). A sync merge (`ingestPayload(d, {sync:true})`) applies them: an account is dead if a tombstone matches its key or account number and the account was added/uploaded before the tombstone; a note is dead if it was last edited before the tombstone. A manual file import ignores tombstones (the user chose that file) and clears the matching ones.
- **Live merge**: every save first compares the sha of the remote `data.json`; if another device saved, it is merged (`cloudPull` with `keepDirty`) and the save is repeated. `ghPoll()` runs every 20 s, on focus and when the tab becomes visible, and pulls changes made elsewhere (skipped while the user is typing). Account edits and the title carry `updated`/`titleAt` stamps (newest wins).
- **Removed**: live read-only link `/statement/<id>`, the Cloudflare KV Worker and the old `worker/` code. The read-only HTML export in `share.js` remains.

## 10. Language, empty journals, pulling
- **Language**: English is the source text in the code; Persian is applied on the DOM. New UI text = add `"English": "فارسی"` to `FA` (numbers/names: `FA_RE` or `UNITS`). Editors, inputs and chips are never translated (user content). `html[dir=rtl]` rules are in `css/header.css` and `css/cards.css`.
- **Empty journal**: a journal with no statements is kept and saved like any other. `ghDeleteJournal(id)` is only called by `deleteJournal()` (accounts.js) after the person confirms.
- **Pulling**: `cloudInit`/`ghPoll` pull in manual mode too; they only *push* on their own when auto-save is on.

## 11. Deleting journals, header, features page
- **Delete journal** (`deleteJournal()` in `js/accounts.js`): confirm (with *Export backup first*), then `ghDeleteJournal(meta.id)` when GitHub is connected (on failure nothing local changes), then local reset: `accounts`, `allTrades`, `journals` emptied, new `meta` (new id), localStorage keys rewritten directly (no `cloudDirty`, so no ghost journal is pushed), cached screenshots of that journal dropped. The section template is kept (it is a preference).
- **Last statement**: `removeAccount()` shows a three-way choice when `accounts.length === 1` (remove statement only / delete whole journal / cancel).
- **Header**: `.hd-prefs` (theme icon button `#themeBtn`, language switch `.hd-lang` with `data-lang`) lives inside `.actions`; on phones it is positioned in the corner of the header (`css/header.css`).
- **features.html** is translated by `js/features-i18n.js`: exact-string dictionary for text/placeholders/titles, `data-fa="…Persian markup…"` for elements with inline tags, a MutationObserver for text made by the page script. Same `mt-journal-lang` key as the app.

## 12. features.html (feature tour)
- **Purpose**: a public landing page that explains the app with live samples; linked from Menu > Help > Features and from the README. No data, no login, no dependency on the app scripts.
- **Structure**: `header.bar` (brand, theme button, language switch) > `section.hero` (animated candlestick SVG `#hero`, counters) > `nav.toc#toc` (built from the sections) > `#features` with 13 `section.feat` blocks (`id`, `data-t`, `.txt` + `.demo`) > `section.foot` (call to action).
- **Sections**: upload, accounts, dash, results, table, calendar, journal, fields, shots, export, sync, devices, look (numbered 01-13; the number is plain text in `.num`).
- **Behaviour**: reveal-on-scroll, table of contents highlight, small inline scripts build each demo (candles, KPIs, calendar, table, tags, screenshot viewer, export menu, sync pill). CSS and page script are inline in the file; shared: `css/fonts.css`, `js/features-i18n.js`.
- **Language/theme**: same keys as the app (`mt-journal-lang`, theme key). Persian is applied by `features-i18n.js`: exact-string dictionary for text, placeholders and titles; `data-fa="..."` for elements that contain inline tags; a MutationObserver for text generated by the page script.
- **Adding a feature block**: copy a `section.feat`, give it a unique `id` and `data-t`, number it, write the `.demo`, add the Persian text to the dictionary, add a line to the README list.
- **Version**: the two tags that load shared files carry `?v=`; bump them with the app version.

## 13. Theme and header
- **Themes**: `data-theme` on `<html>` (`dark` default in markup, `light`). Variables (`--bg`, `--panel`, `--panel2`, `--border`, `--text`, `--muted`, `--teal`, ...) are defined in `base.css` and `theme.css`; light-only tokens (`--lt-blue`, `--lt-soft`, `--lt-line`, `--lt-ink`) in `header.css`. `setTheme()` in `app.js` stores the choice and swaps the icon (sun / moon).
- **Header (`header.top`)**: brand (logo + title + subtitle), `.actions` = `.hd-prefs` (theme button, EN | فا switch), sync dropdown (`#syncDD`), **Save** (`#saveBtn`), **Menu** (`#menuBtn` > `#mainMenu`). Dark theme: blue-violet gradient bar. Light theme (v1.18): white rounded bar, pale-blue border and shadow, pale-blue logo tile, white buttons with light outlines, blue active language button, blue Save label (solid blue while there are unsaved changes).
- **Compact header**: `app.js` toggles `.compact` on scroll (sticky bar, subtitle folds away, buttons shrink); height and margin are tweened and a hidden `.measure` clone is used to avoid page jumps. Dark compact bar = navy `#0f1438`; light compact bar = same white look with a stronger shadow. All light rules live at the end of `header.css`, scoped with `[data-theme=light]`.
- **Menus**: `.dd-menu` dropdowns open with the `ddIn` animation; below 760 px the main menu becomes a bottom sheet with a backdrop (`.mn-back`). `Esc` closes.
- **When changing colours**: edit dark and light separately, check the scrolled (compact) state and a phone width, and keep `cards.css` last.

## 14. Security and privacy rules
- Remote or imported HTML is never put into the DOM directly: use `safeHtml()` / `renderSafe()` (`safe.js`, DOMPurify with a tag, attribute and style whitelist; links limited to `http(s):` and `mailto:`). Plain strings go through `esc()`.
- Without DOMPurify nothing is rendered as HTML (text only).
- The GitHub token never leaves the browser except in calls to `api.github.com`; the OAuth worker only exchanges the one-time code and stores nothing.
- Exports (HTML view, weekly report) are generated from sanitised content and are read-only.
- No analytics or third-party requests; fonts are local (`assets/fonts`).
- CSP (meta tag): `script-src 'self'` + sha256 hashes of the two inline head scripts of `index.html` (recompute when they change: base64 of the SHA-256 of the exact script text); `style-src 'unsafe-inline'` is needed for inline style attributes; `connect-src` lists this site, `data:`/`blob:` (image fetches), `api.github.com`, `*.githubusercontent.com` and the OAuth worker. `features.html` has inline scripts, so its policy keeps `'unsafe-inline'` for scripts but still blocks every external host.

## 15. i18n rules
- English is the source text in code and markup; Persian is applied on the rendered DOM by `i18n.js` (`FA` dictionary, `FA_RE` patterns, `UNITS`), with `html[lang=fa][dir=rtl]`.
- User content (editors, inputs, chips, notes) is never translated.
- Tables, charts, calendar, SVG, money and `kbd` stay left-to-right inside RTL pages (RTL sections of `header.css` and `cards.css`).
- New UI text = add a dictionary entry in the same change; check both languages on a phone width.

## 16. Versioning and publishing
- Every change bumps `APP_VERSION` in `js/version.js` by 0.01 (bigger changes bump more), the `?v=` on every CSS/JS/favicon tag in `index.html` and `features.html` (and on the font URLs in `css/fonts.css`), and adds a `docs/CHANGELOG.md` entry.
- Deploy: push to `Reevetra/Reevetra.github.io`; GitHub Pages serves the `main` branch root. Windows helpers all live in the `publish/` folder, which is git-ignored and never uploaded: `publish-login.bat` (save token once), `publish.bat` (stage, commit with the version, push; log in `publish-log.txt`; sign-in: `publish-user.txt` + encrypted `publish-token.dat`, read by `publish-auth.ps1`). `publish.bat` also removes any publish file that an older version had pushed to the repository root.
- OAuth for sync: `server-setup/SETUP.md` (English guide) and `server-setup/SETUP-FA.md` (Persian guide) and `server-setup/oauth-worker/` (Cloudflare Worker + `wrangler.toml`).

## 17. Manual test checklist (before publishing)
1. Upload an MT5 and an MT4 statement; check account, balance and position count.
2. Upload a second statement of the same account (merge) and of a different account (merge vs separate).
3. Write notes, add a tag, a screenshot (paste) and a custom field (one position / all); reload and confirm they stay.
4. Dashboard, Results, calendar and table filters change together; `Alt + arrows` moves between trades.
5. Export JSON, delete journal, re-import the JSON: everything returns.
6. Connect GitHub on two browsers: save on one, refresh the other; delete a statement and see it disappear on both.
7. Switch dark / light and EN / فا; scroll to see the compact header; open Menu on desktop and on a phone width.
8. Open `features.html` in both languages and both themes.


## 18. Tags
- A `chips` section with the same `id` as a template section shares one tag list: `tagAdd(section, tag)` adds it to the template and to every journal; `tagDelete(section, tag)` asks *Only this position* / *All positions* (all = template, every journal's list and values). Sections that exist only on one position (not in the template) are edited locally with no dialog.
- Changed journals get a new `updated` stamp so GitHub sync and exports pick them up.
- `tagSyncOnce()` (run once from `app.js`, key `mt-journal-tagsync-v1`) copies tags that older versions created on single positions into the template.
- Known limit: the template is not merged between devices (only added sections are), so a tag added on one device reaches another device's *new* journals only after that device's template gets it.

## 19. Sync robustness
- `data.json` is written plain; above `GH_GZ_AT` (8 MB of text) it is written as `{"format":"gzip-base64","v":1,"data":"..."}` (`ghGzWrap`). `ghGzRead` accepts both, so every reader goes through it. Older app versions cannot read the compressed form: keep this release deployed before large journals appear.
- Push: blobs and one commit via the git trees API; when the branch moved (422) the retry sleeps 0.5-1.5 s (jitter). Conflicts are still detected with the sha of `data.json`, then merged by `ingestPayload`.
- Screenshots: `IMG_FAIL` blocks re-fetching a missing picture for 10 s.
- Ideas not done: monthly / per-account sharding of `data.json`, compact array form of `trades`, a GitHub App limited to the data repository instead of the OAuth `repo` scope (needs an App created in GitHub and a token-refresh path in the worker).


## 20. Strategies, view bar, grouping (1.10)
- **View state** (`store.js`): `plBasis` ('net'|'gross'), `stratView` ('all'|'none'|strategy id), keys `mt-journal-basis`, `mt-journal-strategy-view`. `applyScope()` builds `tradesAcct` (account scope, real values), `tradesNet` (+ strategy view, real values) and `trades` (= `asBasis(tradesNet)`: in gross mode `t.net` holds the gross P/L and `t._net` the real net; use `rn(t)` for real net). Start balance and drawdown % are hidden in gross mode or with a strategy selected.
- **Real net on purpose**: goals, diary, exports, journal header and the table's net column use real values; everything else follows the basis.
- **Strategies** (`strategies.js`): journal entry `journals.strategies = { sections: [], strat: { list: [{id,name,color,desc,checklist,status,rules:{symbols,side,session,tags}}], map: {positionId: strategyId} } }`; whole entry merges by newest `updated` like `goals`. API: `stratOf(t)`, `sgList()`, `sgById()`, `sgPill(t)`, `sgOpen()`, `sgNew()`. Names typed by the person are wrapped in `.sg-user` so the translator skips them.
- **Periods** (`periods.js`): `periodOf(t, 'day'|'week'|'month')`, `groupPeriods()`, `sumsOf()`, `dateBasis` (open/close, key `mt-journal-date-basis`). Used by the table groups and the Week/Month tabs.
- **Language in new code**: composed texts use `tx(en, fa)` (re-rendered on language change); static HTML texts are in the `FA` block of `viewbar.js`.
