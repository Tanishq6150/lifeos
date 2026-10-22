# LifeOS — Production Deployment & Android Installation Guide

Follow these sequential steps to deploy LifeOS with live Supabase cloud sync and install it as a standalone app on your Android phone.

---

## Step 1: Push Code to a Private GitHub Repository

Because LifeOS is already committed locally in Git, push it to GitHub:

1. Go to [github.com/new](https://github.com/new) and create a **Private** repository named `lifeos`.
2. Open your terminal in `C:\Users\tanis\OneDrive\Desktop\lifeOS\lifeos` and run:

```powershell
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/lifeos.git
git branch -M main
git push -u origin main
```

*(Replace `YOUR_GITHUB_USERNAME` with your actual GitHub username).*

---

## Step 2: Set Up Supabase Cloud Database

1. Sign up or log into [supabase.com](https://supabase.com).
2. Click **New Project**:
   - **Name**: `lifeos`
   - **Database Password**: Set a secure password and save it somewhere safe.
   - **Region**: Choose `South Asia (Mumbai)` for lowest latency.
3. Once the database is provisioned, go to the **SQL Editor** tab in the left sidebar.
4. Copy the entire contents of `supabase/migrations/001_initial_schema.sql` and paste it into the SQL Editor, then click **Run**.
   - This creates all 9 tables with strict Row-Level Security (RLS) policies scoped to your user ID.
5. **Create your single user**:
   - Go to **Authentication** → **Users** → click **Add user** → **Create user**.
   - Enter your email (e.g. `divyanshu@...`) and your password.
   - Check **Auto Confirm User?** → click **Create user**.
6. **Disable Public Sign-ups** (Single-user protection):
   - Go to **Authentication** → **Sign In / Up**.
   - Toggle **OFF** `"Allow new users to sign up"`.
7. **Copy API Credentials**:
   - Go to **Project Settings** (gear icon) → **API**.
   - Copy **Project URL** (`https://xyz.supabase.co`).
   - Copy **Project API Key** (`anon` / `public`).

---

## Step 3: Deploy to Vercel

1. Log into [vercel.com](https://vercel.com) using your GitHub account.
2. Click **Add New...** → **Project**.
3. Import the `lifeos` repository.
4. In the **Configure Project** screen:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./` (or leave default)
5. Expand **Environment Variables** and add:
   - `NEXT_PUBLIC_SUPABASE_URL` = *(Your Supabase Project URL)*
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = *(Your Supabase anon public key)*
6. Click **Deploy**.
   - In ~1-2 minutes, Vercel will output your live HTTPS URL (e.g., `https://lifeos-xxxx.vercel.app`).

---

## Step 4: Install on your Android Phone

1. On your Android phone, open **Google Chrome**.
2. Navigate to your live Vercel URL (e.g., `https://lifeos-xxxx.vercel.app`).
3. Log in with your email and password.
4. Tap the Chrome three-dot menu (**⋮**) in the top-right corner.
5. Tap **Install app** or **Add to Home screen**.
6. Tap **Install** on the prompt.
7. Open the app from your phone's home screen or app drawer:
   - It launches as a dedicated fullscreen app without URL bars or browser controls.
   - Icons, offline shell caching, and touch ergonomics are active.
