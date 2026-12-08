# Om Ashok Jadhav — Developer Portfolio

Personal portfolio built with Next.js (App Router), TypeScript, Tailwind CSS, `lucide-react`, and Keystatic CMS (`/keystatic`, also reachable via `/admin`).

## Local Development

```bash
npm install
npm run dev
```

- Portfolio: [http://localhost:3000](http://localhost:3000)
- Keystatic CMS (local mode): [http://localhost:3000/keystatic](http://localhost:3000/keystatic) (or `/admin`)

In development (`NODE_ENV=development`), Keystatic reads and writes directly to `/content/*.json` and `/public/` on your local filesystem. Pages render fresh per request in dev—edit in `/keystatic`, click **Save**, and refresh the portfolio tab to see changes immediately.

---

## Content Management (`/keystatic`)

All portfolio content lives in `/content` and is read through the single Keystatic reader helper (`src/lib/content.ts` using `createReader`).

### How to Add a Project
1. Open `/keystatic` in your browser and select **Projects** → **Create**.
2. Fill in **Project Title**, **Timeline / Tag** (e.g., `May 2026`), **Summary**, **Project Categories** (`Full Stack`, `AI & ML`, `Systems`, `DevOps`), **Tech Stack**, **Key Features**, **Role & Contribution**, and **Display Order**.
3. Optionally paste **GitHub URL** and **Live URL** (empty links are hidden automatically).
4. Under **Screenshots**, upload one or more images (saved automatically under `public/projects/`). Multiple images render as a swipe carousel on mobile and in the project sheet.
5. Click **Save**.

### How to Add a Certificate
1. Open `/keystatic` and select **Certifications** → **Create** (or edit an existing entry).
2. Enter **Certificate Title**, **Issuer**, optional **Date**, **Display Order**, and optional **Verification URL**.
3. Under **Certificate File**, upload a `.pdf` or image (`.png`/`.jpg`/`.webp`). Files are saved under `public/certificates/`.
4. Click **Save**. Once a file is attached, the **View** button appears on the certificate tile and opens the built-in lightbox viewer.

### How to Replace Your Resume
- **Option A (via Keystatic UI):** Open `/keystatic` → **Profile** → **Resume PDF**, upload your new PDF, and click **Save**. Keystatic writes it into `public/` and updates `content/profile.json`.
- **Option B (direct file):** Place or replace `public/resume.pdf`. When no custom resume path is saved in `content/profile.json`, `src/lib/content.ts` automatically falls back to `/resume.pdf` if the file exists.

### How to Reorder Items
- Collections (**Stats Strip**, **Education**, **Skills**, **Projects**, **Experience**, **Achievements**, **Certifications**) include a numeric **Display Order** (`order`) field.
- Edit any entry in `/keystatic` and change its **Display Order** (`1`, `2`, `3`, ...), then save. Lower numbers appear first.
- In **Experience**, uncheck **Publish on portfolio** (`published: false`) to keep draft entries (such as TODO internships) hidden from the public site until details are ready.

---

## Production Keystatic Setup (GitHub Mode on Vercel)

In production (`NODE_ENV=production` with `NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO` configured), Keystatic switches to **GitHub storage mode**. **Only GitHub accounts that have write access to your portfolio repository can sign in at `/keystatic` and commit changes**—Keystatic delegates authentication and authorization directly to GitHub, so no separate user database or custom auth system is needed.

### Step-by-Step GitHub App & Env Var Setup
1. Push this repository to GitHub (e.g., `omjadhav9641/portfolio`) with `main` as your production branch.
2. On GitHub, go to **Settings** → **Developer settings** → **GitHub Apps** → **New GitHub App**:
   - **GitHub App name**: e.g. `om-portfolio-cms` (this slug becomes `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`).
   - **Homepage URL**: your Vercel production URL (e.g. `https://your-portfolio.vercel.app`).
   - **Callback URL**: `https://your-portfolio.vercel.app/api/keystatic/github/oauth/callback`
   - Check **Request user authorization (OAuth) during installation**.
   - Uncheck **Webhook → Active**.
   - Under **Repository permissions**, grant **Contents: Read and write** and **Metadata: Read-only**.
   - Click **Create GitHub App**, generate a **Client secret**, and copy both the **Client ID** and **Client Secret**.
   - Go to **Install App** and install it on your portfolio repository.
3. In **Vercel → Project Settings → Environment Variables** (matching `.env.example`), set:
   - `NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO` = `omjadhav9641/portfolio`
   - `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` = your GitHub App slug
   - `KEYSTATIC_GITHUB_CLIENT_ID` = GitHub App Client ID
   - `KEYSTATIC_GITHUB_CLIENT_SECRET` = GitHub App Client Secret
   - `KEYSTATIC_SECRET` = random 32+ character secret (`openssl rand -hex 32`)
   - `RESEND_API_KEY` and `CONTACT_TO_EMAIL` (for `/api/contact`)
   - `NEXT_PUBLIC_SITE_URL` = your production URL
4. Redeploy on Vercel. Visit `/keystatic` (or `/admin`), sign in with your GitHub account, and click **Save**—Keystatic commits the updated `/content` or `/public` files directly to `main`.

### How Deployments & Edits Sync in Production
- Every save in `/keystatic` creates a commit on `main`, which triggers an automatic Vercel rebuild & deploy.
- **Changes appear on the live site after the Vercel redeploy completes (typically 1–2 minutes).**
- You can check deployment status in **Vercel Dashboard → Deployments** (or in your GitHub repo's commit status checks).

### What to Do If an Edit Does Not Appear
1. **In development (`npm run dev`):** Confirm you clicked **Save** in `/keystatic`, inspect the JSON file under `/content` to verify it updated on disk, and perform a hard refresh (`Ctrl+Shift+R`).
2. **In production (Vercel):**
   - Check your GitHub repository commit history on `main` to confirm Keystatic committed the change.
   - Open **Vercel Dashboard → Deployments** to confirm the triggered build finished with **Ready** status (no build error) and wait 1–2 minutes for edge propagation.
   - Verify `NEXT_PUBLIC_KEYSTATIC_GITHUB_REPO` matches `owner/repo` and that your GitHub account has write permission on the repo.
