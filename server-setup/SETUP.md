# Set up GitHub sign-in and cloud save (one time)

**English** | [فارسی](SETUP-FA.md)

This guide is for anyone who wants to publish **their own copy** of the app on GitHub Pages and turn on the "Connect GitHub" button. Wherever you see `YOUR-...`, put your own value.
**The app works fully without these steps**; your data is then kept only in the browser.

## How it works

- Each user's data is stored in a **private** repository in their own GitHub account (`trade-journal-data`).
- The Worker (`oauth-worker` folder) does one thing only: it exchanges the one-time GitHub code for a token using the Client Secret. It stores nothing and the journal never passes through it.
- That is why one Worker is enough for every user of your site. Each user signs in with their own GitHub account.

## Values you need to replace

| Placeholder | Meaning |
| --- | --- |
| `YOUR-USERNAME` | your GitHub username or organization |
| `https://YOUR-USERNAME.github.io` | the address of the site you publish |
| `YOUR-WORKER-NAME` | any name for the Worker, for example `journal-oauth` |
| `YOUR-SUBDOMAIN` | the workers.dev subdomain of your Cloudflare account |

## Step 1: Create a GitHub OAuth App

1. GitHub > Settings > Developer settings > **OAuth Apps** > **New OAuth App**
2. Application name: any name (for example `My Trade Journal`)
3. Homepage URL: `https://YOUR-USERNAME.github.io/`
4. Authorization callback URL: `https://YOUR-USERNAME.github.io/` (exactly this, with the trailing slash)
5. Register application, then click **Generate a new client secret**.
6. Keep the `Client ID` and the `Client secret` at hand. The secret is shown only once and must **never go into any file or repository**.

## Step 2: Create the Worker on Cloudflare

Dashboard method (nothing to install):

1. dash.cloudflare.com > Workers & Pages > Create > **Create Worker** (name: `YOUR-WORKER-NAME`; its address becomes `https://YOUR-WORKER-NAME.YOUR-SUBDOMAIN.workers.dev`) > Deploy
2. Click **Edit code**, delete the default code, paste the contents of `oauth-worker/worker.js` > **Deploy**
3. Settings > **Variables and Secrets** > Add variable (Production tab):

| Name | Type | Value |
| --- | --- | --- |
| `GITHUB_CLIENT_ID` | Text | Client ID from step 1 |
| `ALLOWED_ORIGIN` | Text | `https://YOUR-USERNAME.github.io` (no trailing slash) |
| `GITHUB_CLIENT_SECRET` | **Secret** | Client secret from step 1 |

4. Click Deploy again.

To test on your own computer you can list several origins separated by commas: `https://YOUR-USERNAME.github.io,http://localhost:8000`.

Command-line method (alternative): open `oauth-worker/wrangler.toml` and fill in `name`, `GITHUB_CLIENT_ID` and `ALLOWED_ORIGIN` with your own values. Then run `npx wrangler secret put GITHUB_CLIENT_SECRET` and `npx wrangler deploy`.

## Step 3: Check the Worker

Open the Worker address followed by `/health`, for example `https://YOUR-WORKER-NAME.YOUR-SUBDOMAIN.workers.dev/health`. You should see something like:

```
{"ok":true,"configured":true,"has_client_id":true,"has_secret":true,"has_origin":true,"client_id":"..."}
```

If any value is `false`, create or fix that variable in step 2.

## Step 4: Point the site at your Worker

In `js/github.js`, near the top, find the line that starts with `const GH_WORKER` and put your own Worker address:

```
const GH_WORKER = 'https://YOUR-WORKER-NAME.YOUR-SUBDOMAIN.workers.dev';
```

Then leave `GH_CLIENT_ID` empty (`''`) so the site reads the Client ID from `/health`, or write your own Client ID there. The Client ID is not secret, but the Client Secret must never appear here.

## Step 5: Publish the site

1. Create a **public** repository named `YOUR-USERNAME.github.io` (username or organization + `.github.io`).
2. Put all project files (with their folders and the hidden `.nojekyll` file) in the root of the repository. `.nojekyll` tells GitHub to publish the site as it is.
   The web upload page only accepts folders by drag-and-drop. A safer way is GitHub Desktop or `git push`:
   ```
   git init
   git add .
   git commit -m "Initial upload"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-USERNAME.github.io.git
   git push -u origin main
   ```
3. Settings > **Pages** > Source: **Deploy from a branch** > Branch: `main` and folder `/ (root)` > Save. After every push the site is published automatically (progress shows in the repository's Actions tab as "pages build and deployment").
4. Wait a few minutes and open `https://YOUR-USERNAME.github.io/`.

## Step 6: Test

Menu at the top (next to Export) > **Connect GitHub…** > Continue with GitHub > Authorize. After you return you should see "Connected to GitHub as …" and the private repository `trade-journal-data` is created in your account.

## Troubleshooting

| Sign | Cause and fix |
| --- | --- |
| `redirect_uri is not associated` | The callback in the OAuth App is not exactly the site address (trailing slash, http/https). |
| "The sign-in Worker is not reachable…" | `GH_WORKER` is wrong or `/health` does not answer. |
| `Origin not allowed` | `ALLOWED_ORIGIN` is not the same as the site address (no trailing slash). |
| `configured:false` | One of the three variables from step 2 is missing. |
| `bad_verification_code` | The code expired. Press Connect again. |
| "The repository … exists but is public" | `trade-journal-data` was created as public earlier. Make it private or delete it. |
| "The GitHub session expired" | The token is no longer valid. Press Connect GitHub once more. |

## Security notes

- Keep the Client Secret only in Cloudflare (type Secret). Never put it in GitHub or in any file. If it leaks, create a new one on the OAuth App page and replace it in Cloudflare.
- A client secret has no expiry date.
- For a private repository GitHub only offers the `repo` permission. The app only touches `trade-journal-data`.
- The token stays in this browser's localStorage. To cut access completely: github.com/settings/applications > Revoke.
- To share a journal, use the read-only HTML export.
