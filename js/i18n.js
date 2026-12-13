'use strict';
/* Languages: English (source, default) and Persian. English strings stay in the code; Persian is applied on top of the
   DOM (text nodes + title/placeholder/aria-label) and re-applied to everything the app renders later (MutationObserver).
   Add a language string: put "English text": "Persian text" in FA. Dynamic text (numbers, names) goes in FA_RE or UNITS.
   User content (notes, tags, titles typed by the person) is never translated: editors, inputs and chips are skipped. */
const LANG_KEY = 'mt-journal-lang';
const FA = {
  /* header + menu */
  'MetaTrader journal': 'ژورنال متاتریدر', 'No statement loaded': 'هیچ استیتمنتی بارگذاری نشده', 
  'Save': 'ذخیره', 'Menu': 'منو', 'Journal': 'ژورنال', 'Export & share': 'خروجی و اشتراک‌گذاری', 'Preferences': 'تنظیمات', 'Help': 'راهنما',
  'New statement': 'استیتمنت جدید', 'Upload a MetaTrader 4/5 report': 'بارگذاری گزارش متاتریدر ۴ یا ۵',
  'Journal data': 'داده‌های ژورنال', '.json · back up and re-import': 'JSON · پشتیبان‌گیری و بازگردانی',
  'HTML view': 'نمای HTML', '.html · read-only, easy to share': 'HTML · فقط‌خواندنی و آسان برای اشتراک‌گذاری',
  'Positions CSV': 'پوزیشن‌ها (CSV)', '.csv · opens in Excel / Sheets': 'CSV · باز شدن در اکسل / شیتس',
  'Weekly report': 'گزارش هفتگی', '.html · latest trading week, print to PDF': 'HTML · آخرین هفته معاملاتی، چاپ به PDF',
  'Light mode': 'حالت روشن', 'Dark mode': 'حالت تاریک', 'Switch to the light theme': 'تغییر به تم روشن', 'Switch to the dark theme': 'تغییر به تم تاریک',
  'Language': 'زبان', 'Interface language': 'زبان رابط کاربری', 'Features': 'امکانات', 'What this app can do, with live samples': 'امکانات برنامه همراه با نمونه زنده',
  'Export': 'خروجی', 'Switch theme': 'تغییر تم', 'What this app can do': 'امکانات برنامه',
  /* sync */
  'Local only': 'فقط محلی', 'Saved locally': 'ذخیره‌شده در این دستگاه', 'Not yet on GitHub': 'هنوز روی گیت‌هاب نیست', 'Syncing…': 'در حال همگام‌سازی…', 'Sync failed': 'همگام‌سازی ناموفق', 'GitHub ready': 'گیت‌هاب آماده است',
  'Saved in this browser': 'ذخیره‌شده در همین مرورگر',
  'Not connected. Your data lives only in this browser.': 'متصل نیست. داده‌ها فقط در همین مرورگر هستند.',
  'Nothing to save yet. Upload a statement to start. Data stays in this browser unless you connect GitHub.': 'هنوز چیزی برای ذخیره نیست. برای شروع یک استیتمنت بارگذاری کنید. داده‌ها تا وقتی گیت‌هاب را وصل نکنید فقط در این مرورگر می‌مانند.',
  'Talking to GitHub…': 'در حال ارتباط با گیت‌هاب…', 'Could not reach GitHub.': 'ارتباط با گیت‌هاب برقرار نشد.',
  'Changes will be saved to GitHub in a few seconds.': 'تغییرات تا چند ثانیه دیگر روی گیت‌هاب ذخیره می‌شوند.',
  'You have changes that are only on this device. Press Save or Ctrl+S to send them to GitHub.': 'تغییراتی دارید که فقط روی همین دستگاه هستند. برای ارسال به گیت‌هاب «ذخیره» یا Ctrl+S را بزنید.',
  'Connected. Nothing uploaded yet.': 'متصل شد. هنوز چیزی بارگذاری نشده.',
  'This device': 'این دستگاه', 'Nothing saved yet': 'هنوز چیزی ذخیره نشده', 'Saved in your browser': 'ذخیره‌شده در مرورگر شما', 'Everything is on GitHub': 'همه‌چیز روی گیت‌هاب است',
  'Save to GitHub now': 'ذخیره روی گیت‌هاب', 'Connect GitHub…': 'اتصال به گیت‌هاب…', 'Journal, statements and screenshots': 'ژورنال، استیتمنت‌ها و اسکرین‌شات‌ها', 'Back up to a private repo in your account': 'پشتیبان‌گیری در یک مخزن خصوصی در حساب شما',
  'Restore from GitHub': 'بازیابی از گیت‌هاب', 'Merge into, or replace, this device': 'ادغام با این دستگاه یا جایگزینی آن',
  'GitHub account…': 'حساب گیت‌هاب…', 'How your data is stored': 'نحوه نگهداری داده‌های شما', 'Clear image cache': 'پاک‌کردن کش تصاویر', 'Screenshots on this device': 'اسکرین‌شات‌های روی این دستگاه',
  'Auto-save to GitHub after changes': 'ذخیره خودکار روی گیت‌هاب پس از هر تغییر',
  'Save to GitHub (Ctrl+S) · unsaved changes': 'ذخیره روی گیت‌هاب (Ctrl+S) · تغییرات ذخیره‌نشده', 'Everything is on GitHub (Ctrl+S)': 'همه‌چیز روی گیت‌هاب است (Ctrl+S)', 'Saved on this device (Ctrl+S)': 'ذخیره در این دستگاه (Ctrl+S)',
  'Back up to GitHub': 'پشتیبان‌گیری روی گیت‌هاب', 'GitHub account': 'حساب گیت‌هاب', 'Not now': 'فعلاً نه', 'Continue with GitHub': 'ادامه با گیت‌هاب', 'Disconnect': 'قطع اتصال', 'Close': 'بستن',
  'Auto-save to GitHub a few seconds after every change': 'چند ثانیه بعد از هر تغییر روی گیت‌هاب ذخیره شود',
  'Merge keeps what is on this device and adds the GitHub copy. Replace makes this device match GitHub exactly.': 'ادغام، داده‌های این دستگاه را نگه می‌دارد و نسخه گیت‌هاب را به آن اضافه می‌کند. جایگزینی، این دستگاه را دقیقاً مثل گیت‌هاب می‌کند.',
  'Restore': 'بازیابی', 'How': 'روش', 'Merge into this device': 'ادغام با این دستگاه', 'Replace this device': 'جایگزینی این دستگاه', 'Replace this device?': 'این دستگاه جایگزین شود؟', 'Replace': 'جایگزینی', 'Merge': 'ادغام', 'Load': 'بارگذاری',
  'Everything on this device is replaced by the GitHub copy. Export a backup first if you are unsure.': 'همه داده‌های این دستگاه با نسخه گیت‌هاب جایگزین می‌شود. اگر مطمئن نیستید اول یک پشتیبان خروجی بگیرید.',
  'Disconnect GitHub?': 'اتصال گیت‌هاب قطع شود؟', 'Your data stays on this device and in your repository. This browser just stops syncing.': 'داده‌های شما روی این دستگاه و در مخزن شما می‌مانند. فقط همگام‌سازی این مرورگر متوقف می‌شود.',
  'Keep this device': 'همین دستگاه بماند', 'Start empty': 'شروع از صفر',
  'Pick a journal from GitHub to bring it here, or keep working on this device.': 'یک ژورنال را از گیت‌هاب انتخاب کنید تا اینجا بیاید، یا روی همین دستگاه ادامه دهید.',
  'Your journal is on GitHub. Pick it to load all your statements, notes and screenshots on this device.': 'ژورنال شما روی گیت‌هاب است. آن را انتخاب کنید تا همه استیتمنت‌ها، یادداشت‌ها و اسکرین‌شات‌ها روی این دستگاه بارگذاری شوند.',
  /* toasts / messages */
  'Already saving…': 'در حال ذخیره‌سازی…', 'Already up to date': 'همه‌چیز به‌روز است', 'Everything is already on GitHub': 'همه‌چیز از قبل روی گیت‌هاب است', 'Nothing to save yet': 'هنوز چیزی برای ذخیره نیست',
  'Saved to GitHub': 'روی گیت‌هاب ذخیره شد', 'Empty journal removed from GitHub': 'ژورنال خالی از گیت‌هاب حذف شد', 'GitHub disconnected': 'اتصال گیت‌هاب قطع شد',
  'Saved on this device. Connect GitHub from the sync menu to keep an online copy': 'در این دستگاه ذخیره شد. برای داشتن نسخه آنلاین، از منوی همگام‌سازی گیت‌هاب را وصل کنید',
  'Statement removed. Press Save to remove it from GitHub and your other devices too': 'استیتمنت حذف شد. برای حذف آن از گیت‌هاب و دستگاه‌های دیگر هم «ذخیره» را بزنید',
  'Updated from GitHub (another device)': 'از گیت‌هاب به‌روز شد (دستگاه دیگر)', 'Nothing saved on GitHub yet for this journal': 'هنوز چیزی از این ژورنال روی گیت‌هاب ذخیره نشده', 'Nothing on GitHub yet. Save first': 'هنوز چیزی روی گیت‌هاب نیست. اول ذخیره کنید',
  'Cannot reach GitHub (check your connection)': 'ارتباط با گیت‌هاب ممکن نیست (اینترنت را بررسی کنید)', 'The request timed out': 'زمان درخواست تمام شد', 'The GitHub session expired. Connect again': 'نشست گیت‌هاب منقضی شد. دوباره وصل شوید',
  'GitHub sign-in was cancelled': 'ورود با گیت‌هاب لغو شد', 'Sign-in did not match this browser session. Try again': 'ورود با این نشست مرورگر هم‌خوانی نداشت. دوباره تلاش کنید', 'Sign-in failed': 'ورود ناموفق بود',
  'Could not merge the changes found on GitHub': 'ادغام تغییرات گیت‌هاب ممکن نشد', 'GitHub keeps changing while merging. Try again in a moment': 'هنگام ادغام، گیت‌هاب مدام تغییر می‌کند. کمی بعد دوباره تلاش کنید',
  'The repository kept changing while saving. Try again': 'مخزن هنگام ذخیره مدام تغییر کرد. دوباره تلاش کنید', 'The repository is not ready yet. Try again in a moment': 'مخزن هنوز آماده نیست. کمی بعد دوباره تلاش کنید',
  'The journal is larger than 20 MB. Remove some screenshots': 'حجم ژورنال بیشتر از ۲۰ مگابایت است. چند اسکرین‌شات را حذف کنید',
  'Browser storage is full. Export your journal.': 'حافظه مرورگر پر است. از ژورنال خروجی بگیرید.', 'Browser storage is full. Export your journal or move it to the cloud.': 'حافظه مرورگر پر است. از ژورنال خروجی بگیرید یا آن را به ابر منتقل کنید.',
  'Import cancelled': 'درون‌ریزی لغو شد', 'Reading…': 'در حال خواندن…', 'Dismiss': 'بستن',
  'Nothing to export yet. Upload a statement or write a journal entry first': 'هنوز چیزی برای خروجی نیست. اول استیتمنت بارگذاری کنید یا یادداشتی بنویسید', 'Upload a statement first': 'اول یک استیتمنت بارگذاری کنید',
  'HTML view exported · read-only and ready to share': 'نمای HTML ذخیره شد · فقط‌خواندنی و آماده اشتراک‌گذاری', 'Weekly report exported · open it and use Print to save as PDF': 'گزارش هفتگی ذخیره شد · آن را باز کنید و با Print به PDF تبدیل کنید',
  'No closed positions found in this file': 'در این فایل پوزیشن بسته‌شده‌ای پیدا نشد', 'No journal entries or statement found in this file': 'در این فایل نه یادداشتی پیدا شد و نه استیتمنتی',
  'Unrecognized columns in the positions table': 'ستون‌های جدول پوزیشن‌ها شناخته نشد', 'Different account detected': 'حساب متفاوتی شناسایی شد', 'Keep as separate statement': 'به‌صورت استیتمنت جدا نگه‌دار',
  'Same account number, different positions': 'شماره حساب یکسان، پوزیشن‌های متفاوت',
  'Click inside the note first': 'اول داخل یادداشت کلیک کنید', 'Select some text first': 'اول مقداری متن را انتخاب کنید', 'Click inside the note and select some text first': 'اول داخل یادداشت کلیک کنید و متنی را انتخاب کنید',
  'Screenshot deleted': 'اسکرین‌شات حذف شد', 'This screenshot is not available right now': 'این اسکرین‌شات اکنون در دسترس نیست', 'Undo': 'بازگردانی', 'Image unavailable': 'تصویر در دسترس نیست',
  'Section removed': 'بخش حذف شد', 'Section removed from all positions': 'بخش از همه پوزیشن‌ها حذف شد', 'Field added to all positions': 'فیلد به همه پوزیشن‌ها اضافه شد', 'Journal field added': 'فیلد ژورنال اضافه شد', 'Enter a field name first': 'اول نام فیلد را بنویسید', 'Custom tag removed': 'تگ سفارشی حذف شد',
  /* upload view */
  'Upload your statement': 'استیتمنت خود را بارگذاری کنید', 'Back to dashboard': 'بازگشت به داشبورد', 'Required': 'الزامی', 'Optional': 'اختیاری',
  'Drop a MetaTrader 5 or MetaTrader 4 report and start journaling. Your notes are matched to positions by ticket, so they follow you from one statement to the next.': 'گزارش متاتریدر ۵ یا ۴ را رها کنید و ژورنال‌نویسی را شروع کنید. یادداشت‌ها بر اساس تیکت به پوزیشن‌ها وصل می‌شوند، پس از یک استیتمنت به استیتمنت بعدی همراه شما می‌مانند.',
  'MetaTrader statement': 'استیتمنت متاتریدر', 'MT5 or MT4 · HTML report (.html / .htm) or CSV': 'MT5 یا MT4 · گزارش HTML (‎.html / .htm‎) یا CSV', 'Drag & drop your statement here': 'استیتمنت را اینجا بکشید و رها کنید', 'or': 'یا', 'browse files': 'انتخاب فایل',
  'Journal export': 'خروجی ژورنال', 'Exported journal file (.json) from this app': 'فایل خروجی ژورنال (‎.json‎) از همین برنامه', 'Drop your journal export here': 'فایل خروجی ژورنال را اینجا رها کنید',
  'Keep earlier positions of the same account and add the new ones': 'پوزیشن‌های قبلی همان حساب نگه داشته شود و پوزیشن‌های جدید اضافه شوند', '(best for weekly statements). A different account number is always asked about.': '(مناسب استیتمنت‌های هفتگی). برای شماره حساب متفاوت همیشه پرسیده می‌شود.',
  'Start review': 'شروع بررسی', 'Upload a statement to continue': 'برای ادامه یک استیتمنت بارگذاری کنید',
  'MT5: History tab → right-click → Report → HTML. MT4: Account History → right-click → Save as Detailed Report.': 'MT5: تب History ← راست‌کلیک ← Report ← HTML. MT4: Account History ← راست‌کلیک ← Save as Detailed Report.',
  'Loaded statements': 'استیتمنت‌های بارگذاری‌شده', 'Statements with a different account number are kept apart unless you choose to merge them.': 'استیتمنت‌هایی با شماره حساب متفاوت جدا نگه داشته می‌شوند، مگر اینکه ادغام را انتخاب کنید.',
  'Backup': 'پشتیبان', 'Export now': 'همین حالا خروجی بگیر', 'Remind me in 3 days': '۳ روز دیگر یادآوری کن',
  /* identity */
  'JOURNAL FILE': 'فایل ژورنال', 'Journal title': 'عنوان ژورنال', 'All statements': 'همه استیتمنت‌ها', 'Edit': 'ویرایش', 'Add statement': 'افزودن استیتمنت', 'Remove statement': 'حذف استیتمنت', 'Remove': 'حذف', 'Remove this statement from the journal': 'حذف این استیتمنت از ژورنال',
  'Combined view of all statements': 'نمای ترکیبی همه استیتمنت‌ها', 'Statement': 'استیتمنت', 'Edit to add the broker name': 'برای افزودن نام بروکر ویرایش کنید',
  'Accounts': 'حساب‌ها', 'Account no.': 'شماره حساب', 'Account owner': 'صاحب حساب', 'Currency': 'ارز', 'Leverage': 'لوریج', 'Period': 'بازه', 'Positions': 'پوزیشن‌ها', 'Balance': 'بالانس', 'Statement file': 'فایل استیتمنت',
  'Account details': 'جزئیات حساب', 'Shown in the account box and in exported views. MetaTrader fills most of this automatically; fix anything it missed.': 'در کادر حساب و خروجی‌ها نمایش داده می‌شود. متاتریدر بیشتر موارد را خودکار پر می‌کند؛ هرچه جا افتاده را اصلاح کنید.',
  'Account title': 'عنوان حساب', 'Broker': 'بروکر', 'Account number': 'شماره حساب', 'Server': 'سرور', 'Type': 'نوع', 'Not set': 'تنظیم نشده', 'Real': 'واقعی', 'Demo': 'دمو', 'Contest': 'مسابقه', 'Cancel': 'انصراف',
  'Its positions leave this journal, on every device connected to GitHub too. Your journal notes stay saved and come back if you upload a statement with the same tickets.': 'پوزیشن‌های آن از این ژورنال، و از همه دستگاه‌های متصل به گیت‌هاب هم، حذف می‌شوند. یادداشت‌های ژورنال می‌مانند و اگر استیتمنتی با همان تیکت‌ها بارگذاری کنید برمی‌گردند.',
  /* filters + table */
  'Filters': 'فیلترها', 'Symbol · All': 'نماد · همه', 'Side · All': 'جهت · همه', 'Result · All': 'نتیجه · همه', 'Journal · All': 'ژورنال · همه', 'Profitable': 'سودده', 'Losing': 'زیان‌ده', 'Journaled': 'ژورنال‌شده', 'Not journaled': 'ژورنال‌نشده',
  'From date': 'از تاریخ', 'To date': 'تا تاریخ', 'Search position / symbol': 'جستجوی پوزیشن / نماد', 'Clear filters': 'پاک‌کردن فیلترها',
  'Positions · Trade History': 'پوزیشن‌ها · تاریخچه معاملات', 'Previous': 'قبلی', 'Next': 'بعدی', 'Previous page': 'صفحه قبل', 'Next page': 'صفحه بعد', 'Show': 'نمایش', 'All': 'همه',
  'ACCOUNT': 'حساب', 'OPEN TIME': 'زمان باز شدن', 'POSITION': 'پوزیشن', 'SYMBOL': 'نماد', 'TYPE': 'نوع', 'VOLUME': 'حجم', 'OPEN PRICE': 'قیمت باز شدن', 'S / L': 'حد ضرر', 'T / P': 'حد سود', 'CLOSE TIME': 'زمان بسته شدن', 'CLOSE PRICE': 'قیمت بسته شدن',
  'COMMISSION': 'کمیسیون', 'SWAP': 'سواپ', 'GROSS P/L': 'سود/زیان ناخالص', 'NET P/L': 'سود/زیان خالص', 'JOURNAL': 'ژورنال', 'BUY': 'خرید', 'SELL': 'فروش', 'Buy': 'خرید', 'Sell': 'فروش', 'WIN': 'سود', 'LOSS': 'زیان',
  'No matching positions': 'پوزیشنی مطابق فیلتر نیست', 'Try clearing one or more filters.': 'چند فیلتر را پاک کنید و دوباره امتحان کنید.', 'Journal started': 'ژورنال شروع شده', 'No journal yet': 'هنوز ژورنالی نیست',
  /* dashboard */
  'WIN RATE': 'نرخ برد', 'PROFIT FACTOR': 'ضریب سود', 'MAX DRAWDOWN': 'بیشینه افت سرمایه', 'NET PROFIT · AFTER COSTS': 'سود خالص · پس از هزینه‌ها', 'AVG WIN': 'میانگین سود', 'AVG LOSS': 'میانگین زیان', 'BALANCE': 'بالانس', 'Net P/L': 'سود/زیان خالص',
  'Profit split': 'تفکیک سود', 'Expected payoff': 'امید ریاضی', 'Recovery factor': 'ضریب بازیابی', 'Sharpe ratio': 'نسبت شارپ', 'Total positions': 'کل پوزیشن‌ها', 'Winning P/L': 'سود برنده‌ها', 'Losing P/L': 'زیان بازنده‌ها', 'Winning P/L ÷ losing P/L': 'سود برنده‌ها ÷ زیان بازنده‌ها', 'average per position': 'میانگین هر پوزیشن',
  'Outcome breakdown': 'تفکیک نتایج', 'Trade extremes': 'بهترین و بدترین', 'Tag performance': 'عملکرد تگ‌ها', 'Profitable positions': 'پوزیشن‌های سودده', 'Losing positions': 'پوزیشن‌های زیان‌ده', 'Start': 'شروع', 'Largest profit': 'بیشترین سود', 'Largest loss': 'بیشترین زیان', 'Max consecutive wins': 'بیشترین برد متوالی', 'Max consecutive losses': 'بیشترین باخت متوالی',
  'Hover the curve to see the balance at that point. Built from closed positions, net of commission and swap.': 'نشانگر را روی منحنی ببرید تا بالانس همان نقطه را ببینید. بر پایه پوزیشن‌های بسته‌شده و پس از کسر کمیسیون و سواپ.',
  'Performance': 'عملکرد', 'Where your money is made and lost · by open time': 'کجا سود و زیان می‌کنید · بر اساس زمان باز شدن', 'Weekday': 'روز هفته', 'Direction': 'جهت', 'Hour (server time)': 'ساعت (زمان سرور)', 'Symbol': 'نماد',
  'Monthly calendar': 'تقویم ماهانه', 'Monthly P/L calendar': 'تقویم ماهانه سود/زیان', 'Daily net P/L by close date · click a day to filter the table': 'سود/زیان خالص روزانه بر اساس تاریخ بسته شدن · برای فیلتر جدول روی یک روز کلیک کنید', 'Green days': 'روزهای سبز', 'Red days': 'روزهای قرمز', 'Trading days': 'روزهای معاملاتی', 'Previous month': 'ماه قبل', 'Next month': 'ماه بعد', 'Week': 'هفته',
  'Mon': 'دو', 'Tue': 'سه', 'Wed': 'چهار', 'Thu': 'پنج', 'Fri': 'جمعه', 'Sat': 'شنبه', 'Sun': 'یک', 'Monday': 'دوشنبه', 'Tuesday': 'سه‌شنبه', 'Wednesday': 'چهارشنبه', 'Thursday': 'پنجشنبه', 'Friday': 'جمعه', 'Saturday': 'شنبه', 'Sunday': 'یکشنبه',
  'Also in the MetaTrader report': 'موارد دیگر گزارش متاتریدر', 'Hide': 'پنهان', 'Days & symbols': 'روزها و نمادها', 'Profit & efficiency': 'سود و کارایی', 'Holding time & correlation': 'زمان نگهداری و همبستگی', 'Long vs Short': 'خرید در برابر فروش', 'Consecutive trades': 'معاملات متوالی',
  'Total Net Profit': 'سود خالص کل', 'Gross Profit': 'سود ناخالص', 'Gross Loss': 'زیان ناخالص', 'Profit Factor': 'ضریب سود', 'Expected Payoff': 'امید ریاضی', 'Recovery Factor': 'ضریب بازیابی', 'Sharpe Ratio': 'نسبت شارپ', 'Total Trades': 'کل معاملات', 'Total Deals': 'کل دیل‌ها', 'Trades': 'معاملات',
  'Best day': 'بهترین روز', 'Worst day': 'بدترین روز', 'Best symbol': 'بهترین نماد', 'Worst symbol': 'بدترین نماد', 'Largest profit trade': 'بزرگ‌ترین معامله سودده', 'Largest loss trade': 'بزرگ‌ترین معامله زیان‌ده', 'Average profit trade': 'میانگین معامله سودده', 'Average loss trade': 'میانگین معامله زیان‌ده', 'Average trades per day': 'میانگین معامله در روز',
  'Average consecutive wins': 'میانگین برد متوالی', 'Average consecutive losses': 'میانگین باخت متوالی', 'Average position holding time': 'میانگین زمان نگهداری پوزیشن', 'Maximal position holding time': 'بیشینه زمان نگهداری پوزیشن', 'Minimal position holding time': 'کمینه زمان نگهداری پوزیشن',
  'Balance Drawdown Absolute': 'افت مطلق بالانس', 'Balance Drawdown Maximal': 'بیشینه افت بالانس', 'Balance Drawdown Relative': 'افت نسبی بالانس', 'Equity Drawdown Absolute': 'افت مطلق اکوییتی', 'Equity Drawdown Maximal': 'بیشینه افت اکوییتی', 'Equity Drawdown Relative': 'افت نسبی اکوییتی', 'Drawdown': 'افت سرمایه', 'Margin Level': 'سطح مارجین',
  'Long net profit': 'سود خالص خرید', 'Short net profit': 'سود خالص فروش', 'Long profit factor': 'ضریب سود خرید', 'Short profit factor': 'ضریب سود فروش', 'Long average trade': 'میانگین معامله خرید', 'Short average trade': 'میانگین معامله فروش', 'Long Trades (won %)': 'معاملات خرید (برد ٪)', 'Short Trades (won %)': 'معاملات فروش (برد ٪)', 'Profit Trades (% of total)': 'معاملات سودده (٪ از کل)', 'Loss Trades (% of total)': 'معاملات زیان‌ده (٪ از کل)',
  'Needs equity history: shown when the statement includes it': 'نیاز به تاریخچه اکوییتی دارد: در صورت وجود در استیتمنت نمایش داده می‌شود', 'Needs tick data: shown when the statement includes it': 'نیاز به داده تیک دارد: در صورت وجود در استیتمنت نمایش داده می‌شود',
  'Balance & Performance': 'بالانس و عملکرد', 'Results · MetaTrader': 'نتایج · متاتریدر', 'Performance breakdown': 'تفکیک عملکرد', 'Month': 'ماه', 'Hour': 'ساعت', 'Show all': 'نمایش همه',
  /* journal workspace */
  'Trade journal workspace': 'فضای کار ژورنال معامله', 'Review this position, document the setup and attach screenshots.': 'این پوزیشن را مرور کنید، ستاپ را ثبت کنید و اسکرین‌شات پیوست کنید.', 'Back to trades': 'بازگشت به معاملات', 'Previous trade': 'معامله قبلی', 'Next trade': 'معامله بعدی',
  'Select a position': 'یک پوزیشن را انتخاب کنید', 'Click a row to open its journal. Add screenshots, notes, tags, a rating and your own custom fields.': 'روی یک ردیف کلیک کنید تا ژورنالش باز شود. اسکرین‌شات، یادداشت، تگ، امتیاز و فیلدهای دلخواه اضافه کنید.',
  'TRADE JOURNAL / POSITION': 'ژورنال معامله / پوزیشن', 'NET RESULT · AFTER COSTS': 'نتیجه خالص · پس از هزینه‌ها', 'Trade review': 'بررسی معامله', 'Autosaved locally': 'ذخیره خودکار محلی', '● Saved': '● ذخیره شد', '● Storage full': '● حافظه پر است', 'Clear journal': 'پاک‌کردن ژورنال', 'Clear journal for this position?': 'ژورنال این پوزیشن پاک شود؟', 'Close journal': 'بستن ژورنال',
  'Add journal field': 'افزودن فیلد ژورنال', 'Add field': 'افزودن فیلد', 'Add to all positions': 'افزودن به همه پوزیشن‌ها', 'Field name · e.g. Entry quality': 'نام فیلد · مثلاً کیفیت ورود', 'Field type': 'نوع فیلد', 'Only this position': 'فقط این پوزیشن', 'All positions': 'همه پوزیشن‌ها',
  'Remove this section from this position only, or from every position in your journal (including future ones).': 'این بخش را فقط از همین پوزیشن حذف کنید یا از همه پوزیشن‌های ژورنال (از جمله آینده).',
  'Rich notes': 'یادداشت غنی', 'Checklist': 'چک‌لیست', 'Star rating': 'امتیاز ستاره‌ای', 'Short text': 'متن کوتاه', 'Link (chart URL)': 'لینک (نشانی چارت)', 'Number (R-multiple, risk %)': 'عدد (R، درصد ریسک)', 'Scale 1–10 (confidence, emotion)': 'مقیاس ۱ تا ۱۰ (اطمینان، احساس)', 'Yes / No (followed the plan?)': 'بله / خیر (طبق برنامه بود؟)',
  'Entry price': 'قیمت ورود', 'Exit price': 'قیمت خروج', 'Stop loss': 'حد ضرر', 'Take profit': 'حد سود', 'Open time': 'زمان باز شدن', 'Close time': 'زمان بسته شدن', 'Commission': 'کمیسیون', 'Swap': 'سواپ', 'Volume': 'حجم', 'Gross P/L': 'سود/زیان ناخالص',
  'Write your analysis, observations and lessons...': 'تحلیل، مشاهدات و درس‌های خود را بنویسید...', 'Type here…': 'اینجا بنویسید…', 'Add an item and press Enter': 'یک مورد اضافه کنید و Enter بزنید', 'Remove item': 'حذف مورد',
  'Add image': 'افزودن تصویر', 'Paste with Ctrl+V or drop images here · max 500 KB each (auto-compressed).': 'با Ctrl+V پیست کنید یا تصاویر را اینجا رها کنید · حداکثر ۵۰۰ کیلوبایت برای هر تصویر (فشرده‌سازی خودکار).',
  'Add tag': 'افزودن تگ', 'New tag': 'تگ جدید', 'Remove tag': 'حذف تگ', 'Rename': 'تغییر نام', 'Rename section': 'تغییر نام بخش', 'Move up': 'انتقال به بالا', 'Move down': 'انتقال به پایین', 'Delete': 'حذف', 'View': 'مشاهده', 'Download': 'دانلود', 'Screenshots': 'اسکرین‌شات‌ها', 'Screenshot': 'اسکرین‌شات', 'Screenshot viewer': 'نمایش اسکرین‌شات', 'Trade screenshot': 'اسکرین‌شات معامله',
  'Auto direction': 'جهت خودکار', 'Left to right': 'چپ به راست', 'Right to left': 'راست به چپ', 'Paragraph': 'پاراگراف', 'Heading': 'سرتیتر', 'Subheading': 'زیرتیتر', 'Quote': 'نقل‌قول', 'Size': 'اندازه', 'Style': 'سبک', 'Highlight': 'هایلایت', 'Text color': 'رنگ متن', 'Text formatting': 'قالب‌بندی متن', 'Text size': 'اندازه متن', 'Text direction': 'جهت متن',
  /* dialogs + footer */
  'Statement workspace for MetaTrader 4 & 5': 'فضای کار استیتمنت برای متاتریدر ۴ و ۵', 'switch trade': 'تغییر معامله', 'save': 'ذخیره', 'paste a screenshot': 'پیست اسکرین‌شات', 'Notes follow the position ticket': 'یادداشت‌ها به تیکت پوزیشن وصل‌اند',
  'Everything stays in this browser unless you connect GitHub. Export your journal now and then to keep a copy.': 'تا وقتی گیت‌هاب را وصل نکنید همه‌چیز در همین مرورگر می‌ماند. هر از گاهی از ژورنال خروجی بگیرید تا نسخه پشتیبان داشته باشید.',
  /* exports (csv headers / views) */
  'Read-only view': 'نمای فقط‌خواندنی', 'WEEKLY REPORT': 'گزارش هفتگی', 'Win rate': 'نرخ برد', 'Profit factor': 'ضریب سود', 'Max drawdown': 'بیشینه افت سرمایه', 'No journal entries for this week yet.': 'برای این هفته هنوز یادداشتی نیست.', 'No tags used this week.': 'این هفته تگی استفاده نشده.', 'No positions closed in the latest week.': 'در آخرین هفته پوزیشنی بسته نشده.',
  /* delete journal, last statement, empty journal */
  'Delete journal': 'حذف ژورنال', 'Erase this journal with its statements and notes': 'این ژورنال را با همه استیتمنت‌ها و یادداشت‌هایش پاک می‌کند',
  'This is the only statement in this journal. If you remove it, the journal stays: its title, notes and screenshots are kept and you can upload another statement into it later. Notes written on its positions stay saved, but you will not see them until a statement with the same tickets is uploaded. If this journal is not about this statement at all, delete the whole journal instead.': 'این تنها استیتمنت این ژورنال است. اگر آن را حذف کنید، خودِ ژورنال می‌ماند: عنوان، یادداشت‌ها و اسکرین‌شات‌ها نگه داشته می‌شوند و بعداً می‌توانید استیتمنت دیگری در همین ژورنال بارگذاری کنید. یادداشت‌هایی که روی پوزیشن‌های این استیتمنت نوشته‌اید ذخیره می‌مانند، اما تا وقتی استیتمنتی با همان تیکت‌ها بارگذاری نشود دیده نمی‌شوند. اگر این ژورنال اصلاً به این استیتمنت ربطی ندارد، به‌جای آن کل ژورنال را حذف کنید.',
  'Remove statement only': 'فقط استیتمنت حذف شود', 'Delete whole journal': 'حذف کل ژورنال', 'Export backup first': 'ابتدا پشتیبان بگیرید',
  'All statements, notes and screenshots of this journal are erased from this device and from GitHub. This cannot be undone. Export a backup first if you might need it.': 'همه‌ی استیتمنت‌ها، یادداشت‌ها و اسکرین‌شات‌های این ژورنال از این دستگاه و از گیت‌هاب پاک می‌شوند. این کار قابل بازگشت نیست. اگر ممکن است بعداً به آن‌ها نیاز داشته باشید، ابتدا پشتیبان بگیرید.',
  'All statements, notes and screenshots of this journal are erased from this device. This cannot be undone. Export a backup first if you might need it.': 'همه‌ی استیتمنت‌ها، یادداشت‌ها و اسکرین‌شات‌های این ژورنال از این دستگاه پاک می‌شوند. این کار قابل بازگشت نیست. اگر ممکن است بعداً به آن‌ها نیاز داشته باشید، ابتدا پشتیبان بگیرید.',
  'Your journal': 'ژورنال شما', 'No journal entries yet': 'هنوز یادداشت ژورنالی وجود ندارد',
  'It has no statements right now. Upload one to continue this journal, or delete it if you want to start over.': 'این ژورنال فعلاً استیتمنتی ندارد. برای ادامه‌ی همین ژورنال یک استیتمنت بارگذاری کنید، یا اگر می‌خواهید از نو شروع کنید آن را حذف کنید.',
  'Saving to GitHub is in progress. Try again in a moment': 'ذخیره روی گیت‌هاب در حال انجام است. چند لحظه بعد دوباره تلاش کنید',
  'This device already has its own data. Pick the journal to continue with: Merge adds this device\'s data to it, Replace makes this device match GitHub.': 'این دستگاه داده‌های خودش را دارد. ژورنالی را که می‌خواهید ادامه دهید انتخاب کنید: «ادغام» داده‌های این دستگاه را به آن اضافه می‌کند و «جایگزینی» این دستگاه را دقیقاً مثل گیت‌هاب می‌کند.',
  'This journal was deleted on another device': 'این ژورنال روی دستگاه دیگری حذف شده است',
  'It no longer exists on GitHub, and this device has changes that were never saved. Delete it here too, or keep it and upload it again?': 'این ژورنال دیگر روی گیت‌هاب وجود ندارد و در این دستگاه تغییراتی هست که هنوز ذخیره نشده‌اند. اینجا هم حذف شود یا نگهش دارید و دوباره آپلود کنید؟',
  'Keep and upload again': 'نگه دار و دوباره آپلود کن', 'Delete here too': 'اینجا هم حذف شود',
  'Journal deleted on another device': 'ژورنال روی دستگاه دیگری حذف شده بود و از اینجا هم پاک شد',
  'This journal is erased from GitHub with its statements, notes and screenshots. This device is not touched. This cannot be undone.': 'این ژورنال با همه استیتمنت‌ها، یادداشت‌ها و اسکرین‌شات‌هایش از گیت‌هاب پاک می‌شود. این دستگاه دست‌نخورده می‌ماند. این کار قابل بازگشت نیست.',
  'Journal deleted from GitHub': 'ژورنال از گیت‌هاب حذف شد',
  'New journal': 'ژورنال جدید', 'Start a separate, empty journal': 'یک ژورنال جدا و خالی شروع کنید', 'Start a new journal?': 'ژورنال جدید شروع شود؟',
  'You have changes that are not on GitHub yet. Save them first, or they are lost from this device. The current journal stays on GitHub and can be opened again from Restore from GitHub.': 'تغییراتی دارید که هنوز روی گیت‌هاب نیستند. اول ذخیره‌شان کنید، وگرنه از این دستگاه پاک می‌شوند. ژورنال فعلی روی گیت‌هاب می‌ماند و از «بازیابی از گیت‌هاب» دوباره باز می‌شود.',
  'The current journal stays on GitHub. You can open it again any time from Restore from GitHub.': 'ژورنال فعلی روی گیت‌هاب می‌ماند. هر وقت خواستید از «بازیابی از گیت‌هاب» دوباره بازش کنید.',
  'The current journal is only on this device and will be removed from it. Export a backup first if you might need it.': 'ژورنال فعلی فقط روی همین دستگاه است و از آن پاک می‌شود. اگر ممکن است لازمش شود اول پشتیبان بگیرید.',
  'Save, then start new': 'ذخیره کن، بعد شروع کن', 'Start without saving': 'بدون ذخیره شروع کن', 'Start new journal': 'شروع ژورنال جدید', 'Journal name': 'نام ژورنال', 'Create': 'ایجاد',
  'New journal started. Upload a statement to begin': 'ژورنال جدید شروع شد. برای شروع یک استیتمنت بارگذاری کنید',
  'Journal deleted': 'ژورنال حذف شد', 'Journal deleted from this device and GitHub': 'ژورنال از این دستگاه و گیت‌هاب حذف شد',
  /* results, upload messages, journal workspace */
  "Z-Score": "امتیاز Z",
  "AHPR": "میانگین حسابی بازده هر معامله (AHPR)",
  "GHPR": "میانگین هندسی بازده هر معامله (GHPR)",
  "LR Correlation": "همبستگی رگرسیون خطی",
  "LR Standard Error": "خطای استاندارد رگرسیون خطی",
  "Maximum consecutive wins ($)": "بیشترین بردهای متوالی ($)",
  "Maximum consecutive losses ($)": "بیشترین باخت‌های متوالی ($)",
  "Maximal consecutive profit (count)": "بیشترین سود متوالی (تعداد)",
  "Maximal consecutive loss (count)": "بیشترین زیان متوالی (تعداد)",
  "Correlation (Profit, MFE)": "همبستگی (سود، MFE)",
  "Correlation (Profit, MAE)": "همبستگی (سود، MAE)",
  "Correlation (MFE, MAE)": "همبستگی (MFE، MAE)",
  "net of commission & swap": "پس از کسر کمیسیون و سواپ",
  "read from the statement": "خوانده‌شده از استیتمنت",
  "no account number": "بدون شماره حساب",
  "added as a new statement": "به‌عنوان استیتمنت جدید اضافه شد",
  "statement replaced": "استیتمنت جایگزین شد",
  "account number added": "شماره حساب اضافه شد",
  "No positions table found (MT5 \"Positions\" or MT4 closed trades)": "جدول پوزیشن‌ها پیدا نشد (Positions در MT5 یا معاملات بسته‌شده در MT4)",
  "Trade analysis": "تحلیل معامله",
  "Setup & context": "ستاپ و شرایط بازار",
  "Mistakes & execution": "اشتباهات و اجرا",
  "Trade quality rating": "امتیاز کیفیت معامله",
  "Tags": "برچسب‌ها",
  "Paragraph style": "سبک پاراگراف",
  "Bold (Ctrl+B)": "پررنگ (Ctrl+B)",
  "Italic (Ctrl+I)": "کج (Ctrl+I)",
  "Underline (Ctrl+U)": "زیرخط (Ctrl+U)",
  "Strikethrough": "خط‌خورده",
  "Highlight color": "رنگ هایلایت",
  "Bullet list": "فهرست نقطه‌ای",
  "Numbered list": "فهرست شماره‌دار",
  "Align left": "چپ‌چین",
  "Align center": "وسط‌چین",
  "Align right": "راست‌چین",
  "Link (Ctrl+K)": "لینک (Ctrl+K)",
  "Redo": "انجام دوباره",
  "Clear formatting": "حذف قالب‌بندی",
  "Journal and account": "ژورنال و حساب",
  "Select the text you want to link first": "اول متنی را که می‌خواهید لینک شود انتخاب کنید",
  "Use an address starting with http(s)://": "نشانی باید با http(s):// شروع شود",
  "Tag removed": "برچسب حذف شد",
  "Tag removed from all positions": "برچسب از همه پوزیشن‌ها حذف شد",
  "Storage full": "حافظه پر است",
  "This browser cannot keep screenshots on this device (storage blocked or full). Save to GitHub or export soon so they are not lost.": "این مرورگر نمی‌تواند اسکرین‌شات‌ها را روی این دستگاه نگه دارد (حافظه مسدود یا پر است). برای از دست نرفتن آن‌ها زودتر روی گیت‌هاب ذخیره کنید یا خروجی بگیرید.",
  "Nothing to clear (pictures not yet on GitHub are kept)": "چیزی برای پاک‌کردن نیست (تصاویری که هنوز روی گیت‌هاب نیستند نگه داشته می‌شوند)",
  'Remove it from this position only, or from every position: the tag list, all trades that used it and new journals.': 'فقط از همین پوزیشن حذف شود، یا از همه پوزیشن‌ها: فهرست تگ‌ها، همه معاملاتی که از آن استفاده کرده‌اند و ژورنال‌های جدید.',
  'e.g. Main live account': 'مثلاً حساب اصلی ریل', 'e.g. Exness': 'مثلاً Exness',
  /* account summary rows copied from the MetaTrader report */
  "Free Margin": "مارجین آزاد",
  "Credit Facility": "اعتبار دریافتی",
  "Margin": "مارجین",
  "Floating P/L": "سود/زیان شناور",
  "Equity": "اکوییتی",
  "Deposit": "واریز",
  "Withdrawal": "برداشت",
  "Deposit/Withdrawal": "واریز/برداشت",
  "Deposits": "واریزها",
  "Withdrawals": "برداشت‌ها",
  "Credit": "اعتبار",
  "Closed P/L": "سود/زیان بسته‌شده",
  "Closed Trade P/L": "سود/زیان معاملات بسته‌شده",
  "Previous Ledger Balance": "بالانس قبلی",
};
/* "12 positions", "3 statements", ... (number + word) */
const UNITS = { position: 'پوزیشن', positions: 'پوزیشن', statement: 'استیتمنت', statements: 'استیتمنت', journaled: 'ژورنال‌شده', 'journal entries': 'یادداشت ژورنال', 'journal entry': 'یادداشت ژورنال', 'with a journal': 'دارای ژورنال', loaded: 'بارگذاری شد', win: 'برد', wins: 'برد', loss: 'باخت', losses: 'باخت', Buy: 'خرید', Sell: 'فروش', 'closed positions': 'پوزیشن بسته‌شده', 'MB on this device': 'مگابایت روی این دستگاه', days: 'روز', day: 'روز', 'journal entries loaded': 'یادداشت ژورنال بارگذاری شد', 'positions added': 'پوزیشن اضافه شد', 'journaled in view': 'ژورنال‌شده در نمای فعلی' };
const AGO = s => s === 'just now' ? 'همین الان' : (s.replace(/^(\d+)m ago$/, '$1 دقیقه پیش').replace(/^(\d+)h ago$/, '$1 ساعت پیش').replace(/^(\d+)d ago$/, '$1 روز پیش'));
const MONTHS = { January: 'ژانویه', February: 'فوریه', March: 'مارس', April: 'آوریل', May: 'مه', June: 'ژوئن', July: 'ژوئیه', August: 'اوت', September: 'سپتامبر', October: 'اکتبر', November: 'نوامبر', December: 'دسامبر' };
const FA_RE = [
  [/^Delete journal “(.*)”\?$/, m => `حذف ژورنال «${m[1]}»؟`],
  [/^(\d+) journal entries saved$/, m => `${m[1]} یادداشت ژورنال ذخیره شده است`],
  [/^(\d+)–(\d+) of (\d+) positions$/, m => `${m[1]}–${m[2]} از ${m[3]} پوزیشن`],
  [/^(\d+) positions from MetaTrader statement$/, m => `${m[1]} پوزیشن از استیتمنت متاتریدر`],
  [/^Synced (.+)$/, m => 'همگام‌سازی ' + AGO(m[1])],
  [/^((?:Import failed|GitHub save failed|Restore failed|GitHub sign-in failed|Could not list journals on GitHub|Delete failed)): (.*)$/, m => ({ 'Delete failed': 'حذف ناموفق', 'Import failed': 'درون‌ریزی ناموفق', 'GitHub save failed': 'ذخیره روی گیت‌هاب ناموفق', 'Restore failed': 'بازیابی ناموفق', 'GitHub sign-in failed': 'ورود با گیت‌هاب ناموفق', 'Could not list journals on GitHub': 'فهرست ژورنال‌های گیت‌هاب خوانده نشد' })[m[1]] + ': ' + trText(m[2])],
  [/^Connected to GitHub as (.+)$/, m => 'به‌عنوان ' + m[1] + ' به گیت‌هاب وصل شد'],
  [/^Welcome back(?:, (.+))?$/, m => 'خوش برگشتید' + (m[1] ? '، ' + m[1] : '')],
  [/^(Remove|Delete) “(.*)”\?$/, m => `حذف «${m[2]}»؟`],
  [/^(\d+) journal entries \+ (\d+) positions exported(.*)$/, m => `${m[1]} یادداشت ژورنال + ${m[2]} پوزیشن خروجی گرفته شد${m[3] ? m[3].replace(/(\d+) screenshot\(s\) were not available on this device/, '$1 اسکرین‌شات روی این دستگاه در دسترس نبود') : ''}`],
  [/^It has been (\d+) days since your last backup\.$/, m => `${m[1]} روز از آخرین پشتیبان‌گیری شما گذشته است.`],
  [/^You have not exported your journal yet \((\d+) days of notes\)\.$/, m => `هنوز از ژورنال خروجی نگرفته‌اید (${m[1]} روز یادداشت).`],
  [/^(\d+) journal entries saved on this device\. Drop an export to merge more\.$/, m => `${m[1]} یادداشت ژورنال روی این دستگاه ذخیره شده است. برای ادغام بیشتر، یک فایل خروجی رها کنید.`],
  [/^loaded in (\d+) statements$/, m => `بارگذاری شد در ${m[1]} استیتمنت`],
  [/^Restored from GitHub$/, () => 'از گیت‌هاب بازیابی شد'], [/^GitHub changes merged$/, () => 'تغییرات گیت‌هاب ادغام شد'],
  [/^Everything is on GitHub$/, () => 'همه‌چیز روی گیت‌هاب است'],
  [/^just now$|^\d+[mhd] ago$/, m => AGO(m[0])],
  [/^(\d+) matching positions$/, m => `${m[1]} پوزیشن مطابق فیلتر`],
  [/^(.*)\b(\d+) trades? · (\d+)% win rate$/, m => `${m[2]} معامله · ${m[3]}٪ نرخ برد`],
  [/^(\d+) trades?$/, m => `${m[1]} معامله`],
  [/^closed positions · (.+) · net of commission & swap(.*)$/, m => `پوزیشن‌های بسته‌شده · ${trText(m[1])} · پس از کسر کمیسیون و سواپ${m[2]}`],
  [/^all (\d+) statements$/, m => `همه ${m[1]} استیتمنت`],
  [/^Showing (\d+)$/, m => `نمایش ${m[1]}`],
  [/^(\d+) total$/, m => `مجموع ${m[1]}`],
  [/^(.+) maximal DD$/, m => `بیشینه افت \u2066${m[1]}\u2069`],
  [/^Initial (.+) → Balance (.+)$/, m => `سرمایه اولیه \u2066${m[1]}\u2069 ← بالانس \u2066${m[2]}\u2069`],
  [/^(\d+) positions read$/, m => `${m[1]} پوزیشن خوانده شد`],
  [/^(\d+) new$/, m => `${m[1]} مورد جدید`],
  [/^(\d+) already known$/, m => `${m[1]} مورد تکراری`],
  [/^(\d+) journal entries matched$/, m => `${m[1]} یادداشت ژورنال تطبیق داده شد`],
  [/^merged into “(.*)”$/, m => `در «${m[1]}» ادغام شد`],
  [/^net of commission & swap ·$/, () => 'پس از کسر کمیسیون و سواپ ·'],
  [/^(\d+) words?$/, m => `${m[1]} کلمه`],
  [/^(\d+) characters?$/, m => `${m[1]} نویسه`],
  [/^(\d) stars$/, m => `${m[1]} ستاره`],
  [/^(\d{4}\.\d\d\.\d\d): (.+), (\d+) trades?$/, m => `\u2066${m[1]}\u2069: \u2066${m[2]}\u2069، ${m[3]} معامله`],
  [/^(January|February|March|April|May|June|July|August|September|October|November|December) (\d{4})$/, m => `${MONTHS[m[1]]} ${m[2]}`],
  [/^(\d+) positions exported as CSV$/, m => `${m[1]} پوزیشن به صورت CSV خروجی گرفته شد`],
  [/^Screenshot added · compressed (.+) → (.+)$/, m => `اسکرین‌شات اضافه شد · فشرده‌سازی \u2066${m[1]} → ${m[2]}\u2069`],
  [/^Screenshot added$/, () => 'اسکرین‌شات اضافه شد'],
  [/^(\d+) screenshot\(s\) removed from this device\. They come back from GitHub when needed$/, m => `${m[1]} اسکرین‌شات از این دستگاه حذف شد. در صورت نیاز دوباره از گیت‌هاب دریافت می‌شوند`],
  [/^“(.*)” is not an image$/, m => `«${m[1]}» تصویر نیست`],
  [/^“(.*)” can't be reduced below (\d+) KB\. Try a smaller crop$/, m => `حجم «${m[1]}» به کمتر از ${m[2]} کیلوبایت نمی‌رسد. بخش کوچک‌تری را برش دهید`],
  [/^“(.*)” could not be stored$/, m => `«${m[1]}» ذخیره نشد`],
  [/^The files don't match: .*$/, m => 'فایل‌ها با هم نمی‌خوانند. ' + m[0].replace("The files don't match: ", '')],
  [/^Remove tag “(.*)”\?$/, m => `حذف تگ «${m[1]}»؟`],
  [/^Merge into “(.*)”$/, m => `ادغام با «${m[1]}»`],
  [/^Account (.+) is already loaded, but its tickets describe different trades in this file \(another broker server\?\)\. Keep this file as a separate statement\?$/, m => `حساب ${m[1]} قبلاً بارگذاری شده، اما تیکت‌های این فایل معاملات متفاوتی را نشان می‌دهند (سرور بروکر دیگر؟). این فایل به‌عنوان استیتمنت جدا نگه داشته شود؟`],
  [/^This statement is for (.+) with (\d+) positions, but it does not match the loaded statement “(.*)”\. Merge the positions into that statement, or keep it as a separate statement\?$/, m => `این استیتمنت (\u2068${m[1]}\u2069) با ${m[2]} پوزیشن، با استیتمنت بارگذاری‌شده «${m[3]}» مطابقت ندارد. پوزیشن‌ها در همان ادغام شوند، یا جدا نگه داشته شود؟`],
];
function trSeg(s) {
  if (Object.prototype.hasOwnProperty.call(FA, s)) return FA[s];
  for (const [re, fn] of FA_RE) { const m = re.exec(s); if (m) return fn(m); }
  const n = /^(-?[\d.,]+%?) (.+)$/.exec(s); if (n && UNITS[n[2]]) return n[1] + ' ' + UNITS[n[2]];
  if (UNITS[s] && /^(loaded)$/.test(s)) return UNITS[s];
  return null;
}
function trText(str) {
  const lead = /^\s*/.exec(str)[0], tail = /\s*$/.exec(str)[0], core = str.trim(); if (!core) return str;
  let r = trSeg(core);
  if (r == null && core.includes(' · ')) { let any = false; const parts = core.split(' · ').map(p => { const t = trSeg(p.trim()); if (t == null) return p; any = true; return t; }); if (any) r = parts.join(' · '); }
  return r == null ? str : lead + r + tail;
}
const ATTRS = ['title', 'placeholder', 'aria-label', 'data-placeholder'];
const SKIP = 'script,style,textarea,[contenteditable],.sg-user,.editor-body,.chip:not([data-custom]),.title-input,code,pre';
const origT = new WeakMap(), origA = new WeakMap();
let LANG = 'en', applying = false;
function faNode(n) {
  if (n.nodeType === 3) {
    const p = n.parentElement; if (!p || p.closest(SKIP)) return;
    const rec = origT.get(n); if (rec && n.nodeValue === rec.fa) return;
    const t = trText(n.nodeValue); if (t !== n.nodeValue) { origT.set(n, { en: n.nodeValue, fa: t }); n.nodeValue = t; }
  } else if (n.nodeType === 1) {
    if (n.closest(SKIP)) return;
    for (const a of ATTRS) if (n.hasAttribute(a)) {
      const v = n.getAttribute(a), rec = (origA.get(n) || {})[a]; if (rec && v === rec.fa) continue;
      const t = trText(v); if (t !== v) { const o = origA.get(n) || {}; o[a] = { en: v, fa: t }; origA.set(n, o); n.setAttribute(a, t); }
    }
  }
}
function walk(root, fn) {
  fn(root); if (root.nodeType !== 1 && root.nodeType !== 11) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) fn(n);
}
function enNode(n) {
  if (n.nodeType === 3) { const rec = origT.get(n); if (rec && n.nodeValue === rec.fa) n.nodeValue = rec.en; origT.delete(n); }
  else if (n.nodeType === 1) { const o = origA.get(n); if (o) { for (const a in o) if (n.getAttribute(a) === o[a].fa) n.setAttribute(a, o[a].en); origA.delete(n); } }
}
const mo = new MutationObserver(list => {
  if (LANG !== 'fa' || applying) return; applying = true;
  try { for (const m of list) { if (m.type === 'childList') m.addedNodes.forEach(n => walk(n, faNode)); else if (m.type === 'characterData') faNode(m.target); else if (m.type === 'attributes') faNode(m.target); } }
  finally { applying = false; mo.takeRecords(); }
});
function setLang(l, init) {
  LANG = l === 'fa' ? 'fa' : 'en'; try { localStorage.setItem(LANG_KEY, LANG); } catch (e) { }
  const h = document.documentElement; h.lang = LANG; h.dir = LANG === 'fa' ? 'rtl' : 'ltr';
  applying = true;
  try { walk(document.body, LANG === 'fa' ? faNode : enNode); } finally { applying = false; mo.takeRecords(); }
  document.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === LANG));
  if (!init && typeof renderAll === 'function') { try { renderAll(); } catch (e) { } }
}
mo.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
(function () { let l = 'en'; try { l = localStorage.getItem(LANG_KEY) || 'en'; } catch (e) { } document.documentElement.lang = l; setLang(l, true); })();
