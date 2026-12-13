'use strict';
/* features.html: English (source) + Persian (RTL). Same language key as the app, so the choice follows you between the two pages.
   - Plain text / placeholder / title / aria-label: exact English string -> Persian in FA (numbers and names: FA_RE).
   - Text with inline markup (<b>, <kbd>, <span class="grad">): the Persian markup sits in the element's data-fa attribute.
   - Text made by the page's own script (toasts, demo rows) is translated by the MutationObserver as it appears. */
(function () {
  const KEY = 'mt-journal-lang';
  const FA = {
    'Strategies': 'استراتژی‌ها', 'Views and grouping': 'نما و گروه‌بندی', 'Daily diary': 'دفتر روزانه', 'Goals': 'اهداف',
    /* header + hero */
    'Open the app →': 'باز کردن برنامه ←', 'Switch theme': 'تغییر تم', 'Language': 'زبان',
    'Private · Free · Runs in your browser': 'خصوصی · رایگان · داخل مرورگر شما اجرا می‌شود',
    'Upload a statement, journal each trade with notes, tags, checklists and screenshots, read your numbers, and keep a private copy on your own GitHub. No accounts, no servers that see your trades.': 'یک استیتمنت بارگذاری کنید، هر معامله را با یادداشت، تگ، چک‌لیست و اسکرین‌شات ژورنال کنید، اعدادتان را بخوانید و یک نسخه‌ی خصوصی روی گیت‌هاب خودتان نگه دارید. بدون حساب کاربری و بدون هیچ سروری که معاملات شما را ببیند.',
    'Start journaling': 'شروع ژورنال‌نویسی', 'See what it does ↓': 'ببینید چه می‌کند ↓', 'Animated candlestick chart': 'نمودار شمعی متحرک',
    'MetaTrader versions': 'نسخه‌ی متاتریدر', 'journal field types': 'نوع فیلد ژورنال', 'export formats': 'فرمت خروجی', "trades sent to anyone's server": 'معامله‌ی ارسال‌شده به سرور دیگران',
    /* journey */
    'Upload': 'بارگذاری', 'MT4 / MT5 report': 'گزارش MT4 / MT5', 'Review': 'مرور', 'Notes, tags, screenshots': 'یادداشت، تگ، اسکرین‌شات', 'Learn': 'یادگیری', 'Stats, calendar, breakdowns': 'آمار، تقویم، تفکیک‌ها', 'Keep': 'نگهداری', 'Export or sync to GitHub': 'خروجی یا همگام‌سازی با گیت‌هاب',
    /* table of contents */
    'Statements': 'استیتمنت‌ها', 'Accounts': 'حساب‌ها', 'Dashboard': 'داشبورد', 'Results': 'نتایج', 'Trade table': 'جدول معاملات', 'Calendar': 'تقویم', 'Journal': 'ژورنال', 'Custom fields': 'فیلدهای دلخواه', 'Screenshots': 'اسکرین‌شات‌ها', 'Export': 'خروجی', 'GitHub sync': 'همگام‌سازی گیت‌هاب', 'Other devices': 'دستگاه‌های دیگر', 'Look & privacy': 'ظاهر و حریم خصوصی',
    /* 01 */
    'Drop a statement, get positions': 'یک استیتمنت رها کنید، پوزیشن‌ها را تحویل بگیرید',
    'Drag an MT5 or MT4 report into the page. The parser reads the account, broker, server, currency and every closed position.': 'گزارش MT5 یا MT4 را به صفحه بکشید. برنامه حساب، بروکر، سرور، ارز و تک‌تک پوزیشن‌های بسته‌شده را می‌خواند.',
    'HTML (.html/.htm) or CSV, detailed reports included': 'فایل HTML یا CSV؛ گزارش‌های تفصیلی (Detailed) هم پشتیبانی می‌شوند',
    'Notes follow the position ticket, so they survive the next statement': 'یادداشت‌ها به تیکت پوزیشن وصل‌اند، پس با استیتمنت بعدی هم می‌مانند',
    'Weekly uploads add only the new positions': 'بارگذاری‌های هفتگی فقط پوزیشن‌های جدید را اضافه می‌کنند',
    'Drag & drop your statement here': 'استیتمنت خود را اینجا بکشید و رها کنید', 'or click to try a sample upload': 'یا برای امتحان یک بارگذاری نمونه کلیک کنید',
    'Reading…': 'در حال خواندن…', '32 positions imported': '۳۲ پوزیشن درون‌ریزی شد',
    /* 02 */
    'Many accounts, one journal': 'چند حساب، یک ژورنال',
    'Each account number gets its own tab. Look at one account, or all statements combined. Different accounts are kept apart unless you choose to merge them.': 'هر شماره‌ی حساب تب مخصوص خودش را دارد. می‌توانید یک حساب یا همه‌ی استیتمنت‌ها را یکجا ببینید. حساب‌های متفاوت جدا نگه داشته می‌شوند، مگر اینکه خودتان ادغامشان کنید.',
    'Real / demo / contest badges': 'نشان‌های واقعی / دمو / مسابقه', 'Edit the broker, title, leverage and more': 'ویرایش بروکر، عنوان، لوریج و موارد دیگر',
    '✎ Edit': '✎ ویرایش', '＋ Add statement': '＋ افزودن استیتمنت', '🗑 Remove statement': '🗑 حذف استیتمنت', 'All statements': 'همه استیتمنت‌ها', 'REAL': 'واقعی', 'DEMO': 'دمو',
    'Statement removed (sample)': 'استیتمنت حذف شد (نمونه)', 'Sample keeps one statement': 'این نمونه همیشه یک استیتمنت نگه می‌دارد',
    /* 03 */
    'Your numbers at a glance': 'اعداد شما در یک نگاه',
    'Net profit, profit factor, win rate and max drawdown on top. A second row adds profit split, expected payoff, recovery factor, Sharpe ratio and your Buy / Sell mix. Everything follows your filters: symbol, side, result, journal status and dates.': 'سود خالص، ضریب سود، نرخ برد و بیشینه افت سرمایه بالای صفحه‌اند. ردیف دوم تفکیک سود و زیان، امید ریاضی هر معامله، ضریب بازیابی، نسبت شارپ و سهم خرید / فروش را اضافه می‌کند. همه‌چیز از فیلترهای شما پیروی می‌کند: نماد، جهت، نتیجه، وضعیت ژورنال و تاریخ.',
    'Hover the balance curve to see the balance and the trade at that point': 'موس را روی منحنی بالانس ببرید تا بالانس و معامله‌ی همان نقطه را ببینید',
    'Outcome breakdown, largest win and loss, longest winning and losing streaks': 'تفکیک نتیجه‌ها، بزرگ‌ترین سود و زیان، و طولانی‌ترین رشته‌ی برد و باخت',
    'Tag performance: net result and win rate of every setup or mistake tag you used': 'عملکرد تگ‌ها: نتیجه‌ی خالص و نرخ برد هر تگ ستاپ یا اشتباهی که استفاده کرده‌اید',
    'Max drawdown measured against your initial deposit': 'بیشینه افت سرمایه نسبت به سپرده‌ی اولیه‌ی شما سنجیده می‌شود', 'Filters collapse behind one button on phones': 'در گوشی، فیلترها پشت یک دکمه جمع می‌شوند',
    'NET P/L': 'سود/زیان خالص', 'WIN RATE': 'نرخ برد', 'MAX DRAWDOWN': 'بیشینه افت سرمایه', 'All': 'همه', 'Profitable': 'سودده', 'Losing': 'زیان‌ده',
    /* 04 */
    'See where the edge really is': 'ببینید مزیت واقعی‌تان کجاست',
    'The performance breakdown shows where money is made and lost, by symbol, weekday, hour and direction. Below it, the Results block rebuilds the MetaTrader report from your closed positions, so you can find what to do more and what to stop doing.': 'تفکیک عملکرد نشان می‌دهد پول کجا درمی‌آید و کجا از دست می‌رود: بر اساس نماد، روز هفته، ساعت و جهت. زیر آن، بخش «نتایج» گزارش متاتریدر را از روی پوزیشن‌های بسته‌شده‌ی شما بازسازی می‌کند تا بفهمید چه چیزی را بیشتر انجام دهید و چه چیزی را کنار بگذارید.',
    'Profit & efficiency: profit factor, expected payoff, recovery factor, Sharpe ratio, Z-score, AHPR / GHPR, LR correlation and standard error': 'سود و کارایی: ضریب سود، امید ریاضی، ضریب بازیابی، نسبت شارپ، Z-Score، AHPR / GHPR، همبستگی و خطای استاندارد رگرسیون خطی',
    'Balance drawdown (absolute, maximal, relative) and consecutive wins and losses': 'افت بالانس (مطلق، بیشینه، نسبی) و بردها و باخت‌های پیاپی',
    'Holding time (shortest, longest, average) and a Long vs Short comparison': 'مدت نگهداری پوزیشن (کوتاه‌ترین، طولانی‌ترین، میانگین) و مقایسه‌ی خرید و فروش',
    'Best and worst day, best and worst symbol, average trades per day': 'بهترین و بدترین روز، بهترین و بدترین نماد، میانگین معامله در روز',
    'Values the statement reports itself are marked ◆; the whole block can be collapsed': 'مقادیری که خود استیتمنت گزارش کرده با ◆ مشخص می‌شوند؛ کل این بخش قابل جمع شدن است',
    'Symbol': 'نماد', 'Side': 'جهت', 'Weekday': 'روز هفته', 'BUY': 'خرید', 'SELL': 'فروش', 'Mon': 'دو', 'Tue': 'سه', 'Wed': 'چهار', 'Thu': 'پنج', 'Fri': 'جمعه',
    /* 05 */
    'A history you can sort and search': 'تاریخچه‌ای که می‌توانید مرتب و جستجو کنید',
    'Every position in a sortable, paginated table. A green dot marks the ones you already journaled; click a row to open its workspace.': 'همه‌ی پوزیشن‌ها در یک جدول قابل مرتب‌سازی و صفحه‌بندی‌شده. نقطه‌ی سبز نشان می‌دهد کدام‌ها را قبلاً ژورنال کرده‌اید؛ روی یک ردیف کلیک کنید تا فضای کار آن باز شود.',
    'Alt + ← → jumps between trades': 'Alt + ← → بین معاملات جابه‌جا می‌شود', 'Filter by symbol, side, result, journal status and dates, or search by ticket': 'فیلتر بر اساس نماد، جهت، نتیجه، وضعیت ژورنال و تاریخ، یا جستجو با شماره‌ی تیکت', '10 / 20 / 50 / All per page': 'نمایش ۱۰ / ۲۰ / ۵۰ / همه در هر صفحه',
    'Search position / symbol': 'جستجوی پوزیشن / نماد', 'SYMBOL ⇅': 'نماد ⇅', 'DATE ⇅': 'تاریخ ⇅', 'LOTS ⇅': 'حجم ⇅', 'TYPE': 'نوع', 'NET P/L ⇅': 'سود/زیان خالص ⇅', 'JOURNAL': 'ژورنال',
    /* 06 */
    'Your month as a heat map': 'ماه شما به‌صورت نقشه‌ی حرارتی',
    'Each day shows its result and trade count. Green days, red days and the streaks between them are obvious in seconds.': 'هر روز نتیجه و تعداد معاملاتش را نشان می‌دهد. روزهای سبز، روزهای قرمز و رشته‌های میان آن‌ها در چند ثانیه مشخص می‌شوند.',
    'A weekly total at the end of every row and a month summary: net, green days, red days, trading days': 'جمع هفتگی در انتهای هر ردیف و خلاصه‌ی ماه: خالص، روزهای سبز، روزهای قرمز، روزهای معاملاتی',
    'Click a day to filter the trade table to that day': 'روی یک روز کلیک کنید تا جدول معاملات فقط همان روز را نشان دهد',
    'Arrows move between months; the layout fits phones': 'با فلش‌ها بین ماه‌ها جابه‌جا شوید؛ چیدمان برای گوشی هم مناسب است',
    /* 07 */
    'A workspace for every trade': 'یک فضای کار برای هر معامله',
    'Write what you saw and felt, then tag the setup and the mistakes. Tick your rules, rate the quality, score your confidence. The form is yours, so it fits SMC, price action or anything else.': 'آنچه دیدید و حس کردید را بنویسید، سپس ستاپ و اشتباهات را تگ کنید. قوانینتان را تیک بزنید، کیفیت را امتیاز دهید و اطمینانتان را نمره بدهید. فرم مال خودتان است، پس به SMC، پرایس اکشن یا هر سبک دیگری می‌خورد.',
    'Rich notes with formatting and links, Persian and English (auto direction)': 'یادداشت‌های غنی با قالب‌بندی و لینک، فارسی و انگلیسی (جهت خودکار)', 'Tags with your own presets': 'تگ‌هایی با پیش‌تنظیم‌های خودتان',
    'Checklist, star rating, 1–10 scale, yes/no, number, short text, link': 'چک‌لیست، امتیاز ستاره‌ای، مقیاس ۱ تا ۱۰، بله/خیر، عدد، متن کوتاه، لینک',
    'Sweep of Asia low, then displacement and an FVG retest. Entry on the 5m…': 'سوییپ کفِ آسیا، سپس دیسپلیسمنت و ریتست FVG. ورود روی تایم‌فریم ۵ دقیقه…',
    'RULES': 'قوانین', 'QUALITY': 'کیفیت', 'CONFIDENCE ·': 'اطمینان ·',
    'Liquidity sweep': 'سوییپ نقدینگی', 'Reversal': 'برگشت', 'Breakout': 'شکست', 'Early entry': 'ورود زودهنگام',
    'Followed my plan': 'طبق برنامه‌ام عمل کردم', 'Risk within limit': 'ریسک در محدوده‌ی مجاز بود', 'Waited for confirmation': 'منتظر تأیید ماندم', 'No revenge trade': 'معامله‌ی انتقامی نداشتم',
    /* 08 */
    'Add the fields you need': 'فیلدهای مورد نیازتان را اضافه کنید',
    'Add a field to one trade or to all positions at once, and remove it the same way. Your template is saved, so new trades start with your structure.': 'یک فیلد را به یک معامله یا هم‌زمان به همه‌ی پوزیشن‌ها اضافه کنید و همان‌طور حذفش کنید. قالب شما ذخیره می‌شود، پس معامله‌های جدید با ساختار خودتان شروع می‌شوند.',
    '＋ Add journal field': '＋ افزودن فیلد ژورنال', 'Field name · e.g. Entry quality': 'نام فیلد · مثلاً کیفیت ورود', 'Add field': 'افزودن فیلد',
    'Star rating': 'امتیاز ستاره‌ای', 'Number (R-multiple, risk %)': 'عدد (ضریب R، درصد ریسک)', 'Yes / No (followed the plan?)': 'بله / خیر (طبق برنامه بودم؟)', 'Tags': 'تگ‌ها',
    'Entry quality': 'کیفیت ورود', 'R-multiple': 'ضریب R', 'remove': 'حذف', 'Give the field a name': 'برای فیلد یک نام بنویسید',
    /* 09 */
    'Paste a chart, keep the proof': 'چارت را پیست کنید، مدرک را نگه دارید',
    'Full-screen viewer with a thumbnail strip': 'نمایشگر تمام‌صفحه با نوار تصاویر کوچک', 'Download or delete, with Undo': 'دانلود یا حذف، همراه با بازگردانی (Undo)', 'Click a thumbnail to open the viewer.': 'روی یک تصویر کوچک کلیک کنید تا نمایشگر باز شود.',
    /* 10 */
    'Take it anywhere': 'همه‌جا با خودتان ببرید',
    'Back up the journal, share a read-only page with a mentor, open positions in a spreadsheet, or print the week.': 'از ژورنال پشتیبان بگیرید، یک صفحه‌ی فقط‌خواندنی را با مربی‌تان به اشتراک بگذارید، پوزیشن‌ها را در اسپردشیت باز کنید یا هفته را چاپ کنید.',
    'A reminder appears if you have not exported for 14 days': 'اگر ۱۴ روز خروجی نگرفته باشید، یادآوری نمایش داده می‌شود',
    'Journal data': 'داده‌های ژورنال', '.json · back up and re-import': 'JSON · پشتیبان‌گیری و بازگردانی', 'HTML view': 'نمای HTML', '.html · read-only, easy to share': 'HTML · فقط‌خواندنی و آسان برای اشتراک‌گذاری',
    'Positions CSV': 'پوزیشن‌ها (CSV)', '.csv · opens in Excel / Sheets': 'CSV · باز شدن در اکسل / شیتس', 'Weekly report': 'گزارش هفتگی', '.html · latest trading week, print to PDF': 'HTML · آخرین هفته معاملاتی، چاپ به PDF',
    /* 11 */
    'Your data, in your own GitHub': 'داده‌های شما، در گیت‌هاب خودتان',
    'Auto-save is an option in the sync menu': 'ذخیره‌ی خودکار یک گزینه در منوی همگام‌سازی است', 'Screenshots are separate files, not bloated JSON': 'اسکرین‌شات‌ها فایل‌های جدا هستند، نه JSON حجیم',
    'Save': 'ذخیره', 'Local only': 'فقط محلی', 'Nothing to save yet.': 'هنوز چیزی برای ذخیره نیست.', 'Nothing new to save': 'چیز جدیدی برای ذخیره نیست',
    'Type a note here and watch the status change…': 'اینجا یک یادداشت بنویسید و تغییر وضعیت را ببینید…',
    'Not yet on GitHub': 'هنوز روی گیت‌هاب نیست', 'You have changes that are only on this device. Press Save or Ctrl+S.': 'تغییراتی دارید که فقط روی همین دستگاه هستند. «ذخیره» یا Ctrl+S را بزنید.',
    'Syncing…': 'در حال همگام‌سازی…', 'Talking to GitHub…': 'در حال ارتباط با گیت‌هاب…', 'Synced just now': 'همگام‌سازی همین الان', 'Everything is on GitHub. Leaving now shows no warning.': 'همه‌چیز روی گیت‌هاب است. اکنون خروج هشداری نشان نمی‌دهد.',
    /* 12 */
    'Sign in on a new device, pick up where you left': 'در دستگاه جدید وارد شوید و از همان‌جا ادامه دهید',
    'The first time you connect another device, the app lists the journals it found on GitHub. Load one, merge it or replace this device. Changes from two devices are merged, and removing something removes it everywhere.': 'اولین باری که دستگاه دیگری را وصل می‌کنید، برنامه ژورنال‌هایی را که روی گیت‌هاب پیدا کرده فهرست می‌کند. یکی را بارگذاری کنید، ادغام کنید یا جایگزین این دستگاه کنید. تغییرات دو دستگاه با هم ادغام می‌شوند و حذف هر چیز آن را همه‌جا حذف می‌کند.',
    'GitHub comes first: when you refresh while connected, this device is made to match what is saved on GitHub, not what the browser cached': 'گیت‌هاب اولویت دارد: وقتی وصل هستید و صفحه را رفرش می‌کنید، این دستگاه با چیزی که روی گیت‌هاب ذخیره شده یکی می‌شود، نه با کش مرورگر',
    'Edits, new statements and deleted journals from another device show up after a refresh (once they were saved to GitHub)': 'ویرایش‌ها، استیتمنت‌های جدید و ژورنال‌های حذف‌شده از دستگاه دیگر بعد از رفرش دیده می‌شوند (به شرطی که روی گیت‌هاب ذخیره شده باشند)',
    'Unsaved changes on this device are never thrown away silently': 'تغییرات ذخیره‌نشده‌ی این دستگاه هرگز بی‌صدا دور ریخته نمی‌شوند',
    'The Restore dialog can also delete a journal from GitHub': 'پنجره‌ی بازیابی می‌تواند یک ژورنال را از گیت‌هاب هم حذف کند',
    'positions': 'پوزیشن', 'My trade journal': 'ژورنال معاملاتی من', '32 positions · 14 journal entries · saved just now': '۳۲ پوزیشن · ۱۴ یادداشت ژورنال · همین الان ذخیره شد', 'Load': 'بارگذاری', 'Loading…': 'در حال بارگذاری…', 'Loaded ✓': 'بارگذاری شد ✓',
    /* 13 */
    'Dark, light and private': 'تیره، روشن و خصوصی',
    'Switch themes with one click. Everything stays in your browser unless you connect GitHub, and exports are sanitized before they are shown.': 'با یک کلیک تم را عوض کنید. تا وقتی گیت‌هاب را وصل نکنید همه‌چیز در مرورگر شما می‌ماند و خروجی‌ها پیش از نمایش پاک‌سازی می‌شوند.',
    'Works on phones: the header turns into a compact toolbar': 'روی گوشی هم کار می‌کند: هدر به یک نوار ابزار فشرده تبدیل می‌شود', 'Theme and language switches sit right on the header, no menu needed': 'کلید تم و زبان مستقیماً روی هدر است، بدون نیاز به منو',
    'Dark': 'تیره', 'Light': 'روشن', 'Night-session friendly': 'مناسب سشن‌های شبانه', 'Clear in daylight': 'خوانا در نور روز',
    '🔒 no tracking': '🔒 بدون ردیابی', '💾 local first': '💾 اول محلی', '🇮🇷 RTL notes': '🇮🇷 یادداشت راست‌به‌چپ',
    /* footer */
    'Upload a statement and write the first note in under a minute.': 'یک استیتمنت بارگذاری کنید و اولین یادداشت را در کمتر از یک دقیقه بنویسید.', 'Open Reevetra →': 'باز کردن Reevetra ←',
    /* page */
    'Reevetra · Features': 'Reevetra · امکانات',
    'Everything Reevetra can do: MetaTrader statements, journaling with screenshots, stats, calendar, exports and private GitHub sync.': 'همه‌ی کارهایی که Reevetra می‌تواند انجام دهد: استیتمنت متاتریدر، ژورنال با اسکرین‌شات، آمار، تقویم، خروجی‌ها و همگام‌سازی خصوصی با گیت‌هاب.'
  };
  const FA_RE = [
    [/^(\d+) statements combined · (\d+) positions$/, m => `${m[1]} استیتمنت ترکیب‌شده · ${m[2]} پوزیشن`],
    [/^(\d+(?:\.\d+)?) KB$/, m => `${m[1]} کیلوبایت`],
    [/^(\d+) trades$/, m => `${m[1]} معامله`],
    [/^Exporting (.+) \(sample\)$/, m => `در حال خروجی گرفتن ${m[1]} (نمونه)`],
    [/^(\d+) \/ 10$/, m => `${m[1]} / 10`]
  ];
  const ATTRS = ['placeholder', 'title', 'aria-label'];
  const SKIP = 'script,style,svg';
  const tr = s => {
    const core = s.trim(); if (!core) return null;
    if (Object.prototype.hasOwnProperty.call(FA, core)) return s.replace(core, () => FA[core]);
    for (const [re, fn] of FA_RE) { const m = re.exec(core); if (m) return s.replace(core, () => fn(m)); }
    return null;
  };
  const origT = new WeakMap(), origA = new WeakMap(), origH = new WeakMap();
  let LANG = 'en', busy = false;
  const faNode = n => {
    if (n.nodeType === 3) {
      const p = n.parentElement; if (!p || p.closest(SKIP)) return;
      const rec = origT.get(n); if (rec && n.nodeValue === rec.fa) return;
      const t = tr(n.nodeValue); if (t != null && t !== n.nodeValue) { origT.set(n, { en: n.nodeValue, fa: t }); n.nodeValue = t; }
    } else if (n.nodeType === 1) {
      if (n.hasAttribute('data-fa') && !origH.has(n)) { origH.set(n, n.innerHTML); n.innerHTML = n.getAttribute('data-fa'); }
      for (const a of ATTRS) if (n.hasAttribute(a)) {
        const v = n.getAttribute(a), rec = (origA.get(n) || {})[a]; if (rec && v === rec.fa) continue;
        const t = tr(v); if (t != null && t !== v) { const o = origA.get(n) || {}; o[a] = { en: v, fa: t }; origA.set(n, o); n.setAttribute(a, t); }
      }
    }
  };
  const enNode = n => {
    if (n.nodeType === 3) { const r = origT.get(n); if (r && n.nodeValue === r.fa) n.nodeValue = r.en; origT.delete(n); }
    else if (n.nodeType === 1) {
      if (origH.has(n)) { n.innerHTML = origH.get(n); origH.delete(n); }
      const o = origA.get(n); if (o) { for (const a in o) if (n.getAttribute(a) === o[a].fa) n.setAttribute(a, o[a].en); origA.delete(n); }
    }
  };
  const walk = (root, fn) => {
    fn(root); if (root.nodeType !== 1 && root.nodeType !== 11) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) fn(n);
  };
  const mo = new MutationObserver(list => {
    if (LANG !== 'fa' || busy) return; busy = true;
    try { for (const m of list) { if (m.type === 'childList') m.addedNodes.forEach(n => walk(n, faNode)); else if (m.type === 'characterData') faNode(m.target); else if (m.type === 'attributes') faNode(m.target); } }
    finally { busy = false; mo.takeRecords(); }
  });
  const meta = document.querySelector('meta[name=description]'), EN_TITLE = document.title, EN_DESC = meta ? meta.content : '';
  function setLang(l) {
    LANG = l === 'fa' ? 'fa' : 'en'; try { localStorage.setItem(KEY, LANG); } catch (e) { }
    const h = document.documentElement; h.lang = LANG; h.dir = LANG === 'fa' ? 'rtl' : 'ltr';
    busy = true;
    try { walk(document.body, LANG === 'fa' ? faNode : enNode); } finally { busy = false; mo.takeRecords(); }
    document.title = LANG === 'fa' ? FA['Reevetra · Features'] : EN_TITLE;
    if (meta) meta.content = LANG === 'fa' ? FA[EN_DESC] || EN_DESC : EN_DESC;
    document.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === LANG));
  }
  document.querySelector('.lang').onclick = e => { const b = e.target.closest('[data-lang]'); if (b) setLang(b.dataset.lang); };
  mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat('data-fa') });
  let l = 'en'; try { l = localStorage.getItem(KEY) || 'en'; } catch (e) { }
  setLang(l);
})();
