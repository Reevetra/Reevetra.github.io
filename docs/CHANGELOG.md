# Changelog

Rule: every change adds 0.01 to the version (a big change gets a bigger bump).
Where to change it: `js/version.js` (APP_VERSION) and the `?v=` number on the script/css tags in `index.html` and `features.html`.

## 1.24
- Positions table: day / week / month groups now start closed (the header already shows positions, win rate, gross, costs and net). Open one by clicking it, or use *Expand all*. A position selected with Next / Previous or from the calendar opens its own group.

## 1.23
- Filter bar: search is now an icon button; hover or focus slides the field open beside it (it stays highlighted while it holds a query; on phones it is still the full-width field).
- Filter bar: from 1280px up everything sits on one row (the selects shrink a little when the search opens); the lead icon is hidden under 1500px; filter controls share a 34px height.

## 1.22
- Filter bar: fixed the messy wrapping at medium widths. The filter icon no longer sits alone on a row, the search keeps a fixed size at the end of the first row, and the date range, quick ranges and *Clear filters* share the second row (one row from 1760px up). *Clear filters* now sits with the date group.

## 1.21
- Filter bar (desktop): more compact so it stays on one row on wide screens; on narrower ones the selects take the first row and the dates + search share the second, so the search no longer sits alone on a row of its own.

## 1.20
Bigger bump: the filter bar is redesigned.
- Filter bar: one soft rounded bar in three groups (selects · date range with quick ranges · search and clear). A filter that is set lights up; *Clear filters* only appears when something is set; the quick ranges are a segmented control that lights the range matching the dates (*All time* when there are none); on phones the *Filters* button shows how many filters are set. Markup: `.fgroup`, `.frange`; logic at the end of `js/ui.js`.
- Persian: the positions table now reads right to left (first column at the right edge, selected-row stripe on the right).

## 1.17
- View bar: with many strategies the chips wrap onto their own full row on wide screens instead of hiding behind a scroll (phones keep the swipe row).
- Positions table: a fading edge on the side that still has hidden columns, like the Performance breakdown tabs (correct side in Persian too).

## 1.16
- Filter bar (desktop): the search box shrinks to the space left instead of overflowing to a second row; date fields are a little narrower; focus no longer changes its width.
- Filter bar (phone): the quick ranges (Today / This week / This month / All time) sit in one even row.

## 1.15
- Filter bar: the search box is more compact (grows when focused) with a neutral focus look instead of a ringed box.
- Persian: the fading edge on the Performance breakdown tabs showed on both sides; now only on the side with hidden tabs, like English.

## 1.14
- Fixed: tab rows (Performance breakdown) widened the page on phones; they now swipe sideways with a fading edge.
- Tag groups: manage from the filter bar, filter by a whole group, and a *Tag group* tab in the breakdown.

## 1.13
- Positions: new *Tag* filter.
- `features.html`: added Strategies, Views and grouping, Daily diary and Goals; table and dashboard text corrected.
- `fa.html`: feature cards for everything added since 1.09.

## 1.12
- Fixed: 1.11 removed the diary, goals and panel-header styles (broke the Strategies, diary and goals sections) and the trade table's sideways scroll rule.
- Strategies is closed by default.
- Collapsed sidebar labels have a frosted-glass look.
- Persian: translated the remaining English strings in Positions; fixed the order of the week date range.

## 1.11
- Scrollbars: thin, see-through, neutral per theme, no arrow buttons.
- Collapsed sidebar: the hovered item now unfolds in place (icon + label) with softer colors.
- The fold button says *Expand* while the sidebar is collapsed.

## 1.10
Bigger bump: three new features.
- **Strategies** (new panel, sidebar item *Strategies*, `js/strategies.js`): create, edit, duplicate, archive and delete strategies (name, color, description, entry checklist, optional auto-assign rules by symbol / direction / session / journal tag). Give a position a strategy from a pill in the table, from the journal header, or in bulk for all shown positions (with Undo). *Auto-assign* sorts positions using the rules. Each strategy has a card (net/gross P/L, win rate, profit factor, expectancy, payoff, average win/loss, best/worst, max drawdown, costs, streaks, average hold, journaled %, sparkline, by-month and top symbols) and a *Compare* table. Stored in the journal entry `strategies`, so backup and GitHub sync carry it. Strategy column in the table and CSV export, *Strategy* tab in the performance breakdown.
- **Net / Gross filter** (new view bar, `js/viewbar.js`): switch every number on the dashboard between net (after commission and swap) and gross (before). Also filter the whole dashboard by one strategy or by unassigned positions. The Result filter gained *Gross win · net loss* and *Break-even*. Goals, diary and exports always use real net.
- **Weekly and monthly grouping** (`js/periods.js`): the positions table can be grouped by day, week (ISO, Mon-Sun) or month with collapsible headers (positions, win rate, gross, costs, net) and a summary strip; the performance breakdown has *Week* and *Month* tabs with a column chart and period summary. Group by open or close time.
- Persian for everything above. Version bump to 1.10 on every file.

## 1.09
- Collapsible sidebar (desktop), bottom tab bar and menu sheet (phone), light and dark themes, RTL.
- Performance breakdown by session and holding time.
- Daily diary (note + good/bad day) and a Playbook, saved and synced with the journal.
- Goals and risk limits (daily loss, trades per day, monthly target) and a discipline report.

## 1.08
- **`server-setup/` guides in English and Persian**: new `SETUP.md` (English), rewritten `SETUP-FA.md` (Persian) and an index `README.md`. They only use placeholders (`YOUR-USERNAME`, `YOUR-WORKER-NAME`, ...): no real site address, Client ID or worker name. `oauth-worker/wrangler.toml` and the comments in `worker.js` are generic too. The owner's own publishing notes (publish.bat, token login) moved to `publish/PUBLISH-GUIDE-FA.md`, which git ignores.
- **Persian brand name** is now written as ریوِترا everywhere (`fa.html`, `index.html` structured data, `README.fa.md`); the spelling without the vowel mark (ریوترا) is kept in the keywords and `alternateName` so both spellings are found.
- Version bump to 1.08 on every file.

## 1.07
- **Faster start-up sync.** The journal folder's ETag is remembered after every pull. On start (and on every 20 s check) one small conditional request asks GitHub "did anything change?"; GitHub answers 304 and nothing else is downloaded (before: repo check + folder list, and a full download when changed). When something did change, the journal file and the image list are now fetched at the same time, and the repository is not re-checked more than once every 30 s. If the quick check fails for any reason, the old full path runs, so nothing can be missed. After a local save the stored ETag is ignored until the next full check.
- **Timing tools**: type `rvTiming()` in the browser console (F12) to see html received, DOM ready, first render of local data and the cloud steps (set `localStorage['mt-journal-debug']='1'` to also log them live).
- Both Arad font files are preloaded in `index.html` and `fa.html`.
- Version bump to 1.07 on every file.

## 1.06
- **Persian landing page `fa.html`**: static Persian/RTL HTML (no JavaScript needed) so Google can index Persian text; own title, description, Open Graph and `SoftwareApplication` JSON-LD. Its "enter the app" buttons set the app language to Persian first.
- `hreflang` links between `index.html` and `fa.html`, a footer link to `fa.html`, and both pages listed in `sitemap.xml` with alternates.
- The Google Search Console verification meta tag is now part of `index.html` and `fa.html`.
- Version bump to 1.06 on every file.

## 1.05
- **Brand images**: `assets/img/social-preview.jpg` (1280x640 banner) is now the banner at the top of both READMEs and the Open Graph / Twitter large-card image in `index.html` and `features.html`, so shared links show a preview. The same file can be uploaded as the GitHub social preview.
- Version bump to 1.05 on every file.

## 1.04
- **README rewritten for search**: `README.md` now opens with a keyword-rich description (trading journal for MetaTrader 4/5, MT4/MT5 journal, free and open source), why/who sections, how to export a statement and a FAQ. New **Persian README** `README.fa.md` (linked from the English one and back); same repository, no second repo needed.
- **Search metadata**: new `<title>`, description, keywords, Open Graph/Twitter tags and `SoftwareApplication` JSON-LD in `index.html`; description, canonical and Open Graph tags in `features.html`; new `robots.txt` and `sitemap.xml`. The page title stays the search title until a statement is loaded (`SEO_TITLE` in `js/app.js`).
- Version bump to 1.04 on every file (`js/version.js` and all `?v=`).

## 1.03
- **New site font: Arad.** Vazirmatn was removed (`assets/fonts/Vazirmatn-*.woff2` and `licenses/Vazirmatn-OFL.txt` deleted) and replaced by `assets/fonts/Arad-Regular.woff2` and `Arad-Bold.woff2`. `css/fonts.css`, the font stacks in `components.css`, `base.css`, `theme.css`, `features.html` and the shared-view page (`js/share.js`, which also embeds the two Arad files) now use Arad.
- **Only two weights across the whole project**: every `font-weight` is now 400 (Regular) or 700 (Bold); former 300/500 became 400 and 600/800 became 700.
- Version bump to 1.03 on every file (`js/version.js` and all `?v=`).

## 1.02
- **Publish files moved to the `publish/` folder** (`publish.bat`, `publish-login.bat`, the `.ps1` helpers, `publish-log.txt`, `publish-user.txt`, `publish-token.dat`). The folder and the old file names are in `.gitignore`, and `publish.bat` now also removes any of these files that an earlier version had already pushed, so none of them is uploaded to GitHub any more. Run `publish\publish.bat` (and `publish\publish-login.bat` if you need to sign in again).
- **Version bump to 1.02 on every file**: `js/version.js`, the `?v=` on all CSS/JS tags, and now also on the favicon, `assets/vendor/purify.min.js` and the font URLs in `css/fonts.css`, so GitHub Pages / browsers stop serving cached old copies.

## 1.01
- **Connect GitHub**: `js/github.js` now has the Worker address (`https://rev.reevetra.workers.dev`) and the OAuth App's Client ID, and the Content-Security-Policy allows that Worker, so sign-in no longer depends on the `/health` call. Fixes "The sign-in Worker is not reachable or not configured yet".
- Version bump so browsers load the new files instead of the cached 1.00 ones.
- **Publishing sign-in rewritten.** `publish-login.bat` (with `publish-login.ps1`) asks for the GitHub username and token (hidden), checks with GitHub that the account can push to the repository, and saves the username in `publish-user.txt` and the token encrypted for the Windows user in `publish-token.dat` (both git-ignored). `publish.bat` pushes with that token directly and ignores Windows Credential Manager, so an older account can no longer be used by mistake. It also sets the commit author from the saved account and starts from a clean git folder once.

## 1.00
- **First public release.** The version counter was reset to 1.00 for the open-source release; everything listed under "Development history" below is already included.
- **Project name: Reevetra.** Repository `Reevetra/Reevetra.github.io`, site `https://reevetra.github.io/`. The previous project name was removed from the code, docs, publishing scripts and the OAuth worker setup (Worker `https://rev.reevetra.workers.dev`, OAuth App `Reevetra`). The header, boot screen, page titles and share footer show the new name.
- **Pages deploy** is now *Deploy from a branch* (`main`, root) with a `.nojekyll` file; `publish.bat` no longer needs a workflow file.
- **License**: MIT (`LICENSE`), third-party notices in `THIRD-PARTY.md` and `licenses/`.
- **CSS files renamed** to say what they contain: `v10.css` -> `panels.css` (accounts, journal, results, calendar, sync menu), `v11.css` -> `header.css` (header, main menu, RTL, compact and light-theme header), `v12.css` -> `cards.css` (shared card look, calendar tints, RTL and scrollbar fixes). Load order is unchanged. Version tags were removed from code comments and docs.
- **features.html side menu**: in Persian the active item's border now turns violet while scrolling (the RTL rule was resetting its color, same as English). The active item also gets a soft, low-opacity violet gradient that fades in and out, in both languages and both themes.

## Development history (before 1.00)
Old internal numbering, kept for reference.

## 1.27
- **features.html side menu**: in Persian the active item's border now turns violet while scrolling (the RTL rule was resetting its color, same as English). The active item also gets a soft, low-opacity violet gradient that fades in and out, in both languages and both themes.

## 1.26
- **Persian**: translated the account summary rows in "Also in the MetaTrader report".

## 1.25
- **Sync button**: icon colors follow the light and dark theme.
- **Persian**: tag removal and statement merge dialogs, account field hints, and the export message about missing screenshots.
- **Trade table**: cells are centered in both languages.

## 1.24
- **Light theme**: the page scrollbar and the trade table scrollbar are now light too.

## 1.23
- **Persian**: translated the remaining texts in Results (consecutive wins/losses, correlations, Z-Score, AHPR/GHPR, LR), calendar month and day tooltips, upload messages, journal editor, and notifications. The empty note now shows the Persian placeholder.

## 1.22
- **Progress bars and cards**: `scrollbar-gutter: stable` was applied to every element, so boxes with `overflow:hidden` lost 10px on one side. It now applies to the page only: 100% bars are full, and card content in Persian has its padding back.
- **Persian**: translated the remaining texts on the dashboard cards (wins/losses, Buy/Sell, closed positions, maximal DD, total, initial/balance).
- **Upload row**: a long status message no longer overlaps the file size.

## 1.21
- **Content-Security-Policy** added to `index.html` (scripts only from this site plus the two small inline start-up scripts by hash, no plugins, network calls only to this site, `api.github.com`, GitHub content hosts and the sign-in worker) and a lighter one to `features.html`. It limits what an injected script could do or send out. Checked on http and file: no violations.
- **Big journals**: above 8 MB the journal is saved to GitHub gzip-compressed inside `data.json` (`{"format":"gzip-base64"}`), usually 8-10x smaller, so the 20 MB limit now applies to the compressed size. Both formats are always read; small journals stay plain JSON.
- **Saving**: when another device moved the branch while saving, the retry waits a random 0.5-1.5 s so two devices do not collide again.
- **Screenshots**: a picture that could not be fetched is retried after 10 s instead of 30 s (a second device gets a just-uploaded picture sooner).

## 1.20
- **Tags are now one shared list.** Adding a tag in a tags section (Setup, Mistakes or any field added to all positions) puts it in the template and in every journal, so it is offered on the next position without typing it again.
- **Removing a tag asks the scope**: *Only this position* or *All positions* (removes it from the tag list, from every trade that used it and from new journals). Tags in a position-only section are removed directly, as before.
- One-time step at start: tags that were created on single positions before this version are copied into the template (existing journals are not changed).
- Note: the shared list is per device until a Save/sync merges the journals; the template itself is not merged between devices.

## 1.19
- Scrolled (compact) header: corner radius 10px on desktop and 8px on phones (dark and light), desktop padding 8px 12px.

## 1.18
- **Light theme header and menu** now follow the new design: a white rounded bar with a thin pale-blue border and soft shadow, a pale-blue logo tile, dark navy title, grey subtitle, white buttons with light outlines, a round pale-blue theme button, a blue active language button and a blue *Save* label (solid blue when something is unsaved). The scrolled (compact) bar and the phone layout use the same look.
- The Menu and sync dropdowns in light mode are white with a blue icon colour and a pale-blue hover; the phone bottom sheet uses a lighter backdrop. The page background, borders and text in light mode were shifted from grey-teal to the same soft blue family. Dark theme is unchanged.
- Docs: README rewritten (features overview, usage, shortcuts, privacy, troubleshooting) and now documents `features.html`; BLUEPRINT completed (all files, CSS layers, storage keys, security, i18n, publishing, testing checklist).

## 1.17
- Compact header now follows the design exactly: dark navy bar (#0f1438), 1px light-blue border, rounded 13-14px, 44-46px tall; buttons turn dark with a thin outline (hover lightens), Save stays white on desktop and is a dark outlined button on phones (white again when there is something unsaved), the language switch is a dark pill with a white active button.
- Menus open with a quick animation (about 0.16 s): the dropdown fades and slides in, the phone menu slides up like a sheet and the backdrop fades.

## 1.16
- **Header redesigned after scrolling** (desktop and phone): the gradient bar eases into a slim dark floating bar with a thin border; the subtitle folds away, the logo and title shrink. On phones the compact bar is one row: logo | title | theme | language | Save | Menu (the sync button returns when you are back at the top; Save and Menu show their labels on wider phones).
- It no longer snaps: height, padding, margins, logo, title, colour, border and shadow all animate (about 0.4 s), the bar glides 10 px off the top edge while it sticks, and the page below never jumps. Respects reduced-motion.

## 1.15
- **Menu > Journal > New journal**: starts a separate, empty journal (asks for a name). The current journal is not deleted: with GitHub it stays there and opens again from Restore from GitHub; unsaved changes can be saved first. A journal started this way is never merged into an existing GitHub journal.
- **Sticky header**: the header follows you while scrolling. On phones it shrinks once you scroll (title and subtitle removed, labels gone, thinner bar with icons only) and grows back at the top; the page below does not jump.

## 1.14
- **One journal per account (sync identity fixed)**: before, every device invented its own journal id on first start and kept it after login, so a statement uploaded or an edit saved on device 2 landed in a second journal (y) next to the first (x). Now a connected device joins the journal that is on GitHub: exactly one journal -> loaded directly; several -> pick one (Merge / Replace, no "keep separate" exit); the device's own data, if any, is merged into it.
- Saving from a device that never synced first checks GitHub and joins the existing journal instead of creating a new folder. After a journal is deleted on another device, this device wipes and then joins whatever journal is left.
- Extra journals already created by the old behaviour can be removed with *Delete journal* in Restore from GitHub.

## 1.13
- **GitHub first**: while connected, every start/refresh makes this device match GitHub (edits, new statements and removals made on another device arrive; the browser copy is only a cache). If this device has unsaved changes, they are kept and merged instead of replaced.
- **Journal deleted on another device**: it disappears here after a refresh (or within ~20 s while the page is open). If this device has unsaved changes, the app asks: *Keep and upload again* or *Delete here too*. A recreated/empty repository is never read as a deletion.
- **Restore from GitHub** dialog has a *Delete journal* button for the journal picked in the list (the current journal is deleted from this device and GitHub; another journal only from GitHub).
- features.html: cards no longer overflow the screen on phones (grid tracks use `minmax(0,1fr)`, wide tables scroll inside the card); fuller text for Dashboard, Results, Table, Calendar and Other devices (Persian included).

## 1.12
- **Delete journal**: new entry in Menu > Journal (also on the empty-journal card of the upload page and in the last-statement dialog). It erases statements, notes and screenshots from this device and, when connected, from GitHub, then starts a fresh empty journal. The dialog offers "Export backup first" and focuses Cancel by default. If GitHub refuses, nothing is deleted locally.
- **A journal with no statements is now kept** (on the device and on GitHub). Before, saving with no statements and no notes deleted the journal folder from GitHub, so a statement removed by mistake could no longer be replaced. Only Delete journal removes a journal now; the old "empty journal cleanup" in the GitHub restore list is gone.
- **Removing the last statement** (upload page or dashboard) asks what you want: *Remove statement only* (journal, title, notes and screenshots stay; upload another statement later), *Delete whole journal*, or Cancel. Cancel is the default button.
- The upload page shows the kept journal (title, saved entries, Delete journal) when no statement is loaded.
- **Header**: theme (icon only) and language (EN | فا) are on the header itself; the menu no longer repeats them. On phones they sit in the top corner next to the title.
- **features.html in Persian** (RTL) with its own language switch, the same language key as the app (`js/features-i18n.js`), icon-only theme button, and text for the new journal behaviour.
- `askChoice` accepts `focus: true` on an action to choose the button that gets the focus.

## 1.11
- Header redesigned: brand, sync status, **Save** and one labelled **Menu** (bottom sheet on phones). New statement, exports, theme, language and Features live in the menu with a short description each. Phones show text labels instead of bare icons.
- Duplicates removed: the header no longer repeats the journal title and counts that the journal-file row already shows; the combined "All statements" view has no second tab strip.
- Persian language (RTL) next to English (default). `js/i18n.js` translates the rendered UI; switch in Menu > Language.
- GitHub: a journal with no statements and no notes is deleted from the repository on Save (no more "0 positions" entries; old empty ones are cleaned from the restore list).
- GitHub: other devices' changes are now pulled on start, on focus and every 20 s also in manual-save mode (before, only with auto-save), so a statement removed on the phone disappears on the computer after a refresh. Removing a statement reminds you to press Save.
- Fixed the dark "Ctrl S" chip next to Save (features page and any button with a kbd).

## 1.10
Bigger bump: several behaviour changes and a new page.
- "Remove statement" button in the account box of the dashboard (it was only in the upload screen before). Deletion still travels to GitHub and other devices.
- Saving to GitHub is manual by default: a header **Save** button and **Ctrl+S**. Auto-save stays available in the sync menu (existing installs are switched to manual once).
- The header pill says "Local only" until there is something to save, then "Saved locally".
- First sign-in on another device: a dialog lists the journals found on GitHub (Load / Merge / Replace) instead of a hidden restore form.
- "Leave site?" appears only while there are changes not yet on GitHub. A change made while a save is running is no longer counted as saved.
- New `features.html`: a landing page with every feature and a live sample of each; linked from the header ("Features").

## 1.03
- Screenshots are no longer stored inside the journal text. The journal keeps small references; the pictures live in IndexedDB on the device (a cache) and in the GitHub repo. A picture is downloaded the first time it is shown and then never again, so a large library no longer fills browser storage or re-downloads after a refresh.
- Existing screenshots are converted automatically on first start; imported journal files are converted too. Exports (JSON, HTML view, weekly report) still embed the pictures.
- New screenshots are compressed to WebP when the browser supports it; formats GitHub cannot hold (GIF, BMP...) are converted.
- Sync menu: image cache size and a "Clear image cache" button (only pictures that already exist on GitHub are removed).
- The "Leave site?" warning now appears only when there are changes not yet saved to GitHub.

## 1.02
- `publish-login.bat`: sign in to GitHub with a personal access token (stored in Windows Credential Manager) instead of the browser sign-in window of Git, which can fail on localhost.

## 1.01
- GitHub Client ID is now fixed in `js/github.js` (site no longer depends on the Worker answering first).
- Deployment is the GitHub Actions workflow `.github/workflows/jekyll-gh-pages.yml` (Pages source = GitHub Actions); `.nojekyll` removed.
- `publish.bat` rewritten: writes `publish-log.txt`, shows the error, handles the "dubious ownership" Git error on other drives, and refuses to publish if the workflow file is missing.

## 1.00
First versioned release.
- Sync with GitHub: private repo in the user's account, screenshots stored as separate files.
- Removing a statement now removes it on GitHub and on every connected device (deletions travel with the data).
- Clearing a position's journal is synced as a deletion too.
- Changes made on one device reach the other devices automatically (checked every 20 s and when the tab is opened). If both devices changed things, they are merged without asking: the newest edit of each note wins.
- Renaming the journal and editing account details now sync.
- Mobile fixes: monthly calendar (week column shifted the days), Max drawdown card overflow.
- `publish.bat` publishes the local folder to GitHub with one double-click.
