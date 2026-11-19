# 🎯 The Grind Tracker — Job Hunt HQ

A visual dashboard for tracking job and internship applications, so the job hunt feels less like a chore. Keep every target company, role, deadline and résumé in one place and see your progress at a glance.

## Features

- 🏢 **Company and role tracking** – a preloaded list of target companies and roles, grouped by category and location
- 🚦 **Application status** – move each role through *researching → applied → interview → offer / rejected*, with a dated timeline of every change
- 📅 **Deadlines** – record when postings close so nothing slips by
- 📎 **Résumé and cover-letter uploads** – attach the tailored résumé for each role and see which applications still need one
- 🔎 **Search and filters** – filter by status, group, country or résumé readiness
- 📊 **Progress overview** – counts of applications in every stage
- 💾 **Saved in your browser** – progress in localStorage, files in IndexedDB; no account needed

## Tech stack

TypeScript · React 19 · TanStack Start · Vite · Tailwind CSS · shadcn/ui

## Run it locally

```bash
npm install
npm run dev
```

## Project structure

```
src/routes/index.tsx           # Main dashboard
src/hooks/use-job-tracker.ts   # Application state, statuses and timeline
src/lib/resume-store.ts        # Résumé files in IndexedDB
src/components/                # Role cards and tracking fields
src/data/jobs.ts               # Target companies and roles
```

Scaffolded with Lovable and customised from there.
