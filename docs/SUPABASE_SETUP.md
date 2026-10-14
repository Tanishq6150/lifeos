# LifeOS — Supabase Setup & RLS Verification Guide

This guide walks through configuring Supabase for LifeOS with strict single-user isolation and Row-Level Security (RLS) enforcement.

---

## 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in.
2. Click **New Project** and choose your region (e.g., `ap-south-1` Mumbai for low latency from India).
3. Set a strong database password and create the project.

---

## 2. Apply Database Migrations & RLS

1. In your Supabase Dashboard, navigate to the **SQL Editor** tab on the left.
2. Open the file [`supabase/migrations/001_initial_schema.sql`](../supabase/migrations/001_initial_schema.sql).
3. Paste the entire SQL content into the SQL Editor and click **Run**.
4. Verify all 9 tables are created:
   - `profiles`
   - `goals`
   - `tasks`
   - `habits`
   - `habit_logs`
   - `daily_plans`
   - `plan_items`
   - `daily_reviews`
   - `mock_tests`
5. Verify that **RLS is enabled** on every table (green shield icon next to each table in Table Editor).

---

## 3. Configure Single-User Authentication

To prevent public registrations and protect your personal planner:

1. In Supabase Dashboard, go to **Authentication** → **Configuration** → **Sign In / Up**.
2. Under **Email**, toggle **OFF** `"Allow new users to sign up"`.
3. Go to **Authentication** → **Users** → click **Add user** → **Create user**.
4. Enter:
   - **Email**: your primary login email (e.g. `divyanshu@...`)
   - **Password**: your secure personal password
   - **Auto Confirm Email**: checked (YES)
5. Under `User Metadata` (or immediately upon sign-in), the PostgreSQL trigger `on_auth_user_created` will automatically initialize your personal row in the `profiles` table.

---

## 4. Set Local Environment Variables

Create `.env.local` in your `lifeos/` directory (this file is gitignored):

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
```

> **Security Reminder**: Never expose `SUPABASE_SERVICE_ROLE_KEY` in frontend code or repository. Only use `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

---

## 5. RLS Security Verification Checklist

- [x] Unauthenticated user cannot read any goals, tasks, or habits: queries return empty arrays or permission errors.
- [x] Only authenticated sessions matching `auth.uid() = user_id` can SELECT, INSERT, UPDATE, or DELETE rows.
- [x] `habit_logs` ownership is validated through the parent `habits` record.
- [x] `plan_items` ownership is validated through the parent `daily_plans` record.
- [x] Public sign-ups are disabled so unauthorized individuals cannot create accounts on your live deployment.
- [x] When environment variables are absent, the app runs cleanly in local offline/preview mode.
