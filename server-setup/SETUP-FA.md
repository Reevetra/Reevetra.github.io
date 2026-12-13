# راه‌اندازی ورود با GitHub و ذخیره‌سازی ابری (فقط یک بار)

[English](SETUP.md) | **فارسی**

این راهنما برای کسی است که می‌خواهد **نسخه‌ی خودش** از برنامه را روی GitHub Pages منتشر کند و دکمه‌ی «Connect GitHub» را فعال کند. هر جا `YOUR-...` می‌بینی، مقدار خودت را جایش بگذار.
**بدون این مراحل هم برنامه کامل کار می‌کند** و داده‌ها فقط توی مرورگر ذخیره می‌شوند.

## چطور کار می‌کند

- داده‌ی هر کاربر توی یک ریپوی **خصوصی** توی حساب خودش ذخیره می‌شود (`trade-journal-data`).
- Worker (پوشه‌ی `oauth-worker`) فقط یک کار می‌کند: کد یک‌بارمصرف GitHub را با Client Secret به توکن تبدیل می‌کند. هیچ داده‌ای ذخیره نمی‌کند و ژورنال هیچ‌وقت از آن رد نمی‌شود.
- به همین دلیل یک Worker برای همه‌ی کاربرهای سایت تو کافی است. هر کاربر با حساب GitHub خودش وارد می‌شود.

## مقدارهایی که باید جایگزین کنی

| نشانه | یعنی چه |
| --- | --- |
| `YOUR-USERNAME` | نام کاربری یا سازمان GitHub تو |
| `https://YOUR-USERNAME.github.io` | آدرس سایتی که منتشر می‌کنی |
| `YOUR-WORKER-NAME` | هر اسم دلخواه برای Worker، مثلاً `journal-oauth` |
| `YOUR-SUBDOMAIN` | زیردامنه‌ی حساب Cloudflare تو (در آدرس workers.dev دیده می‌شود) |

## مرحله ۱: ساخت OAuth App در GitHub

1. GitHub ← Settings ← Developer settings ← **OAuth Apps** ← **New OAuth App**
2. Application name: هر اسم دلخواه (مثلاً `My Trade Journal`)
3. Homepage URL: `https://YOUR-USERNAME.github.io/`
4. Authorization callback URL: `https://YOUR-USERNAME.github.io/` (دقیقاً همین، با اسلش آخر)
5. Register application، بعد **Generate a new client secret** را بزن.
6. `Client ID` و `Client secret` را کنار دستت نگه دار. Secret فقط یک‌بار نشان داده می‌شود و **هیچ‌جا توی فایل‌ها یا ریپو نباید بیاید**.

## مرحله ۲: ساخت Worker در Cloudflare

روش داشبورد (بدون نصب چیزی):

1. dash.cloudflare.com ← Workers & Pages ← Create ← **Create Worker** (اسم: `YOUR-WORKER-NAME`؛ آدرسش می‌شود `https://YOUR-WORKER-NAME.YOUR-SUBDOMAIN.workers.dev`) ← Deploy
2. **Edit code** را بزن، کل کد پیش‌فرض را پاک کن و محتوای `oauth-worker/worker.js` را جایش بگذار ← **Deploy**
3. Settings ← **Variables and Secrets** ← Add variable (تب Production):

| Name | Type | Value |
| --- | --- | --- |
| `GITHUB_CLIENT_ID` | Text | Client ID مرحله ۱ |
| `ALLOWED_ORIGIN` | Text | `https://YOUR-USERNAME.github.io` (بدون اسلش آخر) |
| `GITHUB_CLIENT_SECRET` | **Secret** | Client secret مرحله ۱ |

4. دوباره Deploy بزن.

برای تست روی کامپیوتر خودت می‌توانی چند آدرس را با ویرگول بنویسی: `https://YOUR-USERNAME.github.io,http://localhost:8000`.

روش خط فرمان (جایگزین): داخل پوشه‌ی `oauth-worker`، فایل `wrangler.toml` را باز کن و `name`، `GITHUB_CLIENT_ID` و `ALLOWED_ORIGIN` را با مقدارهای خودت پر کن. بعد `npx wrangler secret put GITHUB_CLIENT_SECRET` و `npx wrangler deploy` را اجرا کن.

## مرحله ۳: بررسی Worker

آدرس Worker را با `/health` باز کن، مثلاً `https://YOUR-WORKER-NAME.YOUR-SUBDOMAIN.workers.dev/health`. باید چنین چیزی بیاید:

```
{"ok":true,"configured":true,"has_client_id":true,"has_secret":true,"has_origin":true,"client_id":"..."}
```

هر مورد `false` بود، همان متغیر را توی مرحله ۲ بساز یا درست کن.

## مرحله ۴: وصل‌کردن سایت به Worker

توی فایل `js/github.js`، نزدیک بالای فایل، خطی که با `const GH_WORKER` شروع می‌شود را پیدا کن و آدرس Worker خودت را بگذار:

```
const GH_WORKER = 'https://YOUR-WORKER-NAME.YOUR-SUBDOMAIN.workers.dev';
```

بعدش خط `GH_CLIENT_ID` را خالی بگذار (`''`) تا سایت Client ID را خودش از `/health` بگیرد. یا Client ID خودت را همان‌جا بنویس. Client ID محرمانه نیست، ولی Secret هرگز اینجا نباید بیاید.

## مرحله ۵: انتشار سایت

1. یک ریپوی **public** به اسم `YOUR-USERNAME.github.io` بساز (نام کاربری یا سازمان + `.github.io`).
2. همه‌ی فایل‌های پروژه را (به‌همراه پوشه‌ها و فایل مخفی `.nojekyll`) توی ریشه‌ی ریپو بگذار. `.nojekyll` به GitHub می‌گوید سایت را همان‌طور که هست منتشر کند.
   صفحه‌ی آپلود وب پوشه‌ها را فقط با drag-and-drop قبول می‌کند. روش مطمئن‌تر GitHub Desktop یا `git push` است:
   ```
   git init
   git add .
   git commit -m "Initial upload"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-USERNAME.github.io.git
   git push -u origin main
   ```
3. Settings ← **Pages** ← Source: **Deploy from a branch** ← Branch: `main` و پوشه‌ی `/ (root)` ← Save. بعد از هر push خودکار منتشر می‌شود (پیشرفتش توی تب Actions ریپو با اسم «pages build and deployment» دیده می‌شود).
4. چند دقیقه صبر کن و `https://YOUR-USERNAME.github.io/` را باز کن.

## مرحله ۶: تست

منوی بالای صفحه (کنار Export) ← **Connect GitHub…** ← Continue with GitHub ← Authorize. بعد از برگشت باید پیام «Connected to GitHub as …» بیاید و ریپوی خصوصی `trade-journal-data` توی حسابت ساخته شود.

## عیب‌یابی

| نشانه | علت و راه حل |
| --- | --- |
| `redirect_uri is not associated` | Callback توی OAuth App با آدرس سایت دقیقاً یکی نیست (اسلش آخر، http/https). |
| «The sign-in Worker is not reachable…» | `GH_WORKER` اشتباه است یا `/health` جواب نمی‌دهد. |
| `Origin not allowed` | `ALLOWED_ORIGIN` با آدرس سایت یکی نیست (اسلش آخر نگذار). |
| `configured:false` | یکی از سه متغیر مرحله ۲ ساخته نشده. |
| `bad_verification_code` | کد منقضی شده. دوباره Connect بزن. |
| «The repository … exists but is public» | ریپوی `trade-journal-data` قبلاً public ساخته شده. خصوصی‌اش کن یا پاکش کن. |
| «The GitHub session expired» | توکن باطل شده. فقط یک‌بار دوباره Connect GitHub بزن. |

## نکته‌های امنیتی

- Client Secret فقط توی Cloudflare (نوع Secret) باشد. هیچ‌وقت توی GitHub یا فایل‌ها نگذار. اگر لو رفت، توی صفحه‌ی OAuth App یکی جدید بساز و توی Cloudflare عوضش کن.
- Client secret تاریخ انقضا ندارد.
- GitHub برای ریپوی خصوصی فقط دسترسی `repo` می‌دهد. برنامه فقط به `trade-journal-data` دست می‌زند.
- توکن توی localStorage همین مرورگر می‌ماند. برای قطع کامل دسترسی: github.com/settings/applications ← Revoke.
- برای اشتراک‌گذاری ژورنال از خروجی HTML فقط‌خواندنی استفاده کن.
