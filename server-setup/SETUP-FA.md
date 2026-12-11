# راه‌اندازی ورود با GitHub و ذخیره‌سازی ابری (فقط یک بار)

این پوشه همه‌ی چیزی رو داره که برای فعال‌کردن «Connect GitHub» لازمه. **بدون این مراحل هم برنامه کامل کار می‌کنه** و داده‌ها فقط تو مرورگر ذخیره می‌شن.

## چطور کار می‌کنه

- داده‌ی هر کاربر تو یک ریپوی **خصوصی** تو اکانت خودش ذخیره می‌شه (`trade-journal-data`).
- Worker (پوشه‌ی `oauth-worker`) فقط یک کار می‌کنه: کد یک‌بارمصرف GitHub رو با Client Secret به توکن تبدیل می‌کنه. هیچ داده‌ای ذخیره نمی‌کنه و ژورنال هیچ‌وقت از اون رد نمی‌شه.
- به همین دلیل یک Worker برای همه‌ی کاربرها کافیه. هر کاربر با اکانت GitHub خودش وارد می‌شه.

## مرحله ۱: ساخت OAuth App در GitHub

1. GitHub ← Settings ← Developer settings ← **OAuth Apps** ← **New OAuth App**
2. Application name: `Reevetra`
3. Homepage URL: `https://reevetra.github.io/`
4. Authorization callback URL: `https://reevetra.github.io/` (دقیقاً همین، با اسلش آخر)
5. Register application، بعد **Generate a new client secret** رو بزن.
6. `Client ID` و `Client secret` رو کنار دست نگه دار. Secret فقط یک‌بار نشون داده می‌شه و **هیچ‌جا تو فایل‌ها یا ریپو نباید بیاد**.

## مرحله ۲: ساخت Worker در Cloudflare

روش داشبورد (بدون نصب چیزی):

1. dash.cloudflare.com ← Workers \& Pages ← Create ← **Create Worker** (اسم مثلاً `rev`؛ آدرسش می‌شه `https://rev.<زیردامنه‌ی-اکانت>.workers.dev`) ← Deploy
2. **Edit code** رو بزن، کل کد پیش‌فرض رو پاک کن و محتوای `oauth-worker/worker.js` رو جاش بذار ← **Deploy**
3. Settings ← **Variables and Secrets** ← Add variable (تب Production):

| Name | Type | Value |
| ---: | ---: | ---: |
| `GITHUB_CLIENT_ID` | Text | Client ID مرحله ۱ |
| `ALLOWED_ORIGIN` | Text | `https://reevetra.github.io` (بدون اسلش آخر) |
| `GITHUB_CLIENT_SECRET` | **Secret** | Client secret مرحله ۱ |

4. دوباره Deploy بزن.

روش خط فرمان (جایگزین): داخل پوشه‌ی `oauth-worker`، `GITHUB_CLIENT_ID` رو تو `wrangler.toml` پر کن، بعد `npx wrangler secret put GITHUB_CLIENT_SECRET` و `npx wrangler deploy`.

## مرحله ۳: بررسی Worker

آدرس Worker رو با `/health` باز کن، مثلاً `https://NAME.SUBDOMAIN.workers.dev/health`. باید این بیاد:

```
{"ok":true,"configured":true,"has_client_id":true,"has_secret":true,"has_origin":true,"client_id":"..."}
```

هر مورد `false` بود، همون متغیر رو تو مرحله ۲ بساز یا اصلاح کن.

## مرحله ۴: وصل‌کردن سایت به Worker

تو فایل `js/github.js` خط اول رو پیدا کن و آدرس Worker خودت رو بذار:

```
const GH_WORKER = 'https://NAME.SUBDOMAIN.workers.dev';
```

(Client ID لازم نیست تو سایت بذاری. سایت اون رو از `/health` می‌گیره.)

## مرحله ۵: انتشار سایت

1. ریپوی **public** به اسم `Reevetra.github.io` تو سازمان `Reevetra` (اسم سازمان یا کاربری + `.github.io`).
2. همه‌ی فایل‌های پروژه (به‌همراه پوشه‌ها و فایل مخفی `.nojekyll`) رو تو ریشه‌ی ریپو بذار. `.nojekyll` به GitHub می‌گه سایت رو همون‌طور که هست منتشر کنه.
    - صفحه‌ی آپلود وب پوشه‌ها رو فقط با drag-and-drop قبول می‌کنه. روش مطمئن‌تر: GitHub Desktop یا `git push`:\
      git init\
      git add .\
      git commit -m "Initial upload"\
      git branch -M main\
      git remote add origin https://github.com/Reevetra/Reevetra.github.io.git\
      git push -u origin main
3. Settings ← **Pages** ← Source: **Deploy from a branch** ← Branch: `main` و پوشه‌ی `/ (root)` ← Save. بعد از هر push خودکار منتشر می‌شه (پیشرفتش تو تب Actions ریپو با اسم «pages build and deployment» دیده می‌شه).
4. چند دقیقه صبر کن و `https://reevetra.github.io/` رو باز کن.

## مرحله ۶: تست

منوی بالای صفحه (کنار Export) ← **Connect GitHub…** ← Continue with GitHub ← Authorize. بعد از برگشت باید پیام «Connected to GitHub as …» بیاد و ریپوی خصوصی `trade-journal-data` تو اکانتت ساخته بشه.

## عیب‌یابی

| نشانه | علت و راه حل |
| ---: | ---: |
| `redirect_uri is not associated` | Callback تو OAuth App با آدرس سایت دقیقاً یکی نیست (اسلش آخر، http/https). |
| «The sign-in Worker is not reachable…» | `GH_WORKER` اشتباهه یا `/health` جواب نمی‌ده. |
| `Origin not allowed` | `ALLOWED_ORIGIN` با آدرس سایت یکی نیست (اسلش آخر نذار). |
| `configured:false` | یکی از سه متغیر مرحله ۲ ساخته نشده. |
| `bad_verification_code` | کد منقضی شده. دوباره Connect بزن. |
| «The repository … exists but is public» | ریپوی `trade-journal-data` قبلاً public ساخته شده. خصوصی‌اش کن یا پاکش کن. |
| «The GitHub session expired» | توکن باطل شده. فقط یک‌بار دوباره Connect GitHub. |

## نکته‌های امنیتی

- Client Secret فقط تو Cloudflare (نوع Secret). هیچ‌وقت تو GitHub یا فایل‌ها نذار. اگه لو رفت، تو صفحه‌ی OAuth App یکی جدید بساز و تو Cloudflare عوضش کن.
- Client secret تاریخ انقضا نداره.
- GitHub برای ریپوی خصوصی فقط دسترسی `repo` می‌ده. برنامه فقط به `trade-journal-data` دست می‌زنه.
- توکن تو localStorage همین مرورگر می‌مونه. برای قطع کامل دسترسی: github.com/settings/applications ← Revoke.
- لینک زنده‌ی `/statement/<id>` حذف شده. برای اشتراک‌گذاری از خروجی HTML فقط‌خواندنی استفاده کن.

## به‌روزرسانی روزمره‌ی سایت (بدون باز کردن سایت GitHub)

فولدر پروژه روی کامپیوتر تو (مثلاً `D:\Projects\Reevetra.github.io`)

**یک‌بار نصب:** برنامه‌ی Git رو از https://git-scm.com/download/win نصب کن (همه‌ی گزینه‌ها پیش‌فرض).

**هر بار که نسخه‌ی جدید گرفتی:**

1. فایل‌های جدید رو (zip که فرستاده می‌شه) تو همون فولدر extract کن و جایگزین فایل‌های قبلی کن.
2. روی **`publish\publish.bat`** (داخل فولدر `publish`) دابل‌کلیک کن.
3. اولین بار ممکنه پنجره‌ی ورود GitHub باز بشه. اگه صفحه‌ای با آدرس `127.0.0.1` باز شد و جواب نداد، **از روش توکن استفاده کن** (پایین).
4. بعد از حدود یک دقیقه سایت به‌روز می‌شه. اگه تغییری نباشه می‌نویسه «Nothing changed».

پیام commit خودکار از روی نسخه‌ی `js/version.js` ساخته می‌شه (مثلاً `v1.02`). فایلی که از ریپو حذف شده باشه (مثلاً قدیمی‌ها) هم همزمان حذف می‌شه، چون `publish.bat` کل فولدر رو با ریپو یکی می‌کنه. پس هر چیزی که تو فولدر نباشه از سایت هم پاک می‌شه.

**اگه سایت بعد از انتشار هنوز قدیمیه:** `Ctrl+F5` بزن. شماره‌ی نسخه پایین صفحه کنار «Reevetra» نوشته می‌شه تا مطمئن بشی نسخه‌ی جدید اومده.

## ورود با توکن (اگه ورود مرورگر کار نکرد)

وقتی Git صفحه‌ای با آدرس `http://127.0.0.1:...` باز می‌کنه و جواب نمی‌ده، یعنی برنامه‌ی ورود Git دیگه منتظر نیست یا فایروال جلوش رو گرفته. اون لینک رو دستی باز نکن، یک‌بارمصرفه.

1. تو GitHub: عکس پروفایل ← Settings ← Developer settings ← Personal access tokens ← **Tokens (classic)** ← Generate new token (classic).
2. فقط تیک **repo** رو بزن (اکانتی که توکن رو می‌سازه باید به ریپوی `Reevetra/Reevetra.github.io` دسترسی نوشتن داشته باشه)، زمان انقضا رو انتخاب کن، Generate و توکن رو کپی کن (فقط یک‌بار نشون داده می‌شه).
3. روی **`publish\publish-login.bat`** دابل‌کلیک کن، اول اسم کاربری GitHub خودت رو بنویس، بعد توکن رو paste کن (نشون داده نمی‌شه) و Enter بزن. اسکریپت چک می‌کنه توکن اجازه‌ی push داره، و توکن رو با رمزنگاری ویندوز، فقط برای همین کاربر ویندوز، تو `publish\publish-token.dat` (کل فولدر `publish` توسط git ignore شده و هیچ‌وقت روی GitHub آپلود نمی‌شه) ذخیره می‌کنه.
4. حالا `publish.bat` رو اجرا کن. دیگه ورودی نمی‌خواد. توکن رو جایی منتشر نکن. اگه لو رفت، تو همون صفحه Delete کن و یکی جدید بساز.
