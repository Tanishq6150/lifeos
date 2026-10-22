# 🌟 LifeOS — Goal-Based Personal Planner & Execution System

A mobile-first Progressive Web App (PWA) designed to turn long-term ambitions, competitive exams, placement prep, and daily habits into a realistic, achievable daily schedule.

![Next.js](https://img.shields.io/badge/Next.js-16.4-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v4-38bdf8?logo=tailwindcss)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ecf8e?logo=supabase)
![PWA Ready](https://img.shields.io/badge/PWA-Installable-purple?logo=pwa)

---

## 📱 Features

- **🎯 Today Dashboard (`/today`)**: Highlights top 3 priorities, daily time budget bar, countdown chips for upcoming exams, scheduled tasks, and habit checklist.
- **🏆 Goal Hierarchy (`/goals`)**: Track goals across 5 categories (*Daily, Exam, Placement, Project, Life*). Goals break down into milestones and actionable tasks with progress metrics.
- **⏱️ Deterministic Daily Planner (`/planner`)**:
  - Transparent priority scoring:
    $$\text{score} = 0.35 \times \text{priority} + 0.30 \times \text{urgency} + 0.25 \times \text{importance} + 0.10 \times \text{deferral}$$
  - Fixed-time commitments placed first.
  - Per-goal daily study caps to avoid burning out on one subject.
  - Configurable buffer reservation (20%) and overload warnings.
  - One-click plan regeneration preserving pinned and completed tasks.
- **🔁 Habit Tracking (`/habits`)**: Non-punitive weekly consistency view (e.g., 5/7 days completed) without guilt language.
- **🎓 Exam & Syllabus Tracker (`/exams`)**:
  - Live days-remaining countdowns with urgency color indicators.
  - **Syllabus Importer**: Paste markdown or indented topics to parse into milestones & tasks with automatic duration extraction.
  - Mock test logging and performance progression trend line charts.
- **📊 Insights & Evening Review (`/insights`)**: Weekly task completion analytics, habit consistency rate, energy emoji tracker, wins, blockers, and tomorrow calibration.
- **⚙️ Profile & Settings (`/settings`)**: Configurable waking hours, daily study capacity, buffer percentage, and full JSON/CSV data backup export.

---

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router) + TypeScript
- **Styling**: Tailwind CSS v4 + shadcn/ui components
- **Database & Auth**: Supabase (PostgreSQL with Row-Level Security)
- **Visualization**: Recharts
- **Icons**: Lucide React
- **Validation**: Zod
- **Testing**: Vitest (94 automated unit tests)
- **Packaging**: Progressive Web App (PWA) with Service Worker offline shell

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser.

### 3. Run Automated Tests
```bash
npm run test:run
```

### 4. Build for Production
```bash
npm run build
```

---

## 📦 Deployment & Cloud Setup

Detailed step-by-step instructions are available in the [`docs/`](docs/) directory:
- [Deployment Guide](docs/DEPLOYMENT_GUIDE.md): Vercel deployment and Android installation steps.
- [Supabase Setup Guide](docs/SUPABASE_SETUP.md): Database migrations and Row-Level Security configuration.

---

## 📄 License
Private project for personal productivity and execution.
