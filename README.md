# Srikanth Raparthi — Developer Portfolio

A dark-themed, React + Vite developer portfolio with a built-in admin panel for managing all content locally.

---

## 🚀 Tech Stack

- **React 19** + **TypeScript**
- **Vite** (build tool)
- **React Router v7** (SPA routing)
- **Vanilla CSS** (custom dark theme with CSS variables)
- **Lucide React** (icons)
- **docx-preview** (in-browser `.docx` resume rendering)
- **Express** (local-only admin backend)

---

## ✨ Features

- Hero section with resume preview modal (PDF + DOCX)
- Skills, Experience, Education, Projects, Writing, Contact sections
- Project detail pages (`/project/:id`)
- Blog detail pages (`/blog/:id`)
- Full admin panel at `/admin` (local dev only)
  - Edit profile & social links
  - Manage skills categories
  - Add / edit / delete experience entries
  - Add / edit / delete education entries
  - Add / edit / delete projects
  - Rich-text blog editor

---

## 🛠️ Local Development

### 1. Install dependencies
```bash
npm install
```

### 2. Run the full stack (frontend + admin backend)
```bash
npm run dev:all
```

- **Frontend** → http://localhost:5173
- **Admin backend** → http://localhost:3001

> The admin panel at `/admin` requires the local backend to save changes back to `src/data/portfolio.json`.

### 3. Run frontend only (read-only, no admin saves)
```bash
npm run dev
```

---

## 📦 Production Build

```bash
npm run build
```

Output goes to `dist/`. The build bundles `portfolio.json` as static data at build time.

---

## ▲ Vercel Deployment

This project is configured for **zero-config Vercel deployment**.

### Steps

1. Push this repository to GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project** → Import your GitHub repo
3. Vercel will auto-detect Vite. Leave all settings as default:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Click **Deploy**

The `vercel.json` handles SPA routing rewrites automatically — all React Router routes will work correctly.

### ⚠️ Admin Panel on Vercel

> **The admin panel does NOT persist changes on Vercel.** Vercel's serverless environment has a read-only filesystem, so saving to `portfolio.json` is not possible in production.

**To update your portfolio content:**

**Option A (Recommended):** Edit the content locally using the admin panel → the changes write to `src/data/portfolio.json` → commit and push to GitHub → Vercel auto-deploys.

**Option B:** Directly edit `src/data/portfolio.json` and push to GitHub.

---

## 📁 Project Structure

```
react_portfolio/
├── public/               # Static assets (resume files go here)
├── src/
│   ├── components/       # All React components
│   │   ├── Hero.tsx
│   │   ├── Experience.tsx
│   │   ├── Education.tsx
│   │   ├── Projects.tsx
│   │   ├── ProjectDetail.tsx
│   │   ├── Writing.tsx
│   │   ├── ResumeModal.tsx
│   │   ├── ProfileEditor.tsx
│   │   ├── BlogEditor.tsx
│   │   ├── ProjectEditor.tsx
│   │   ├── ExperienceEditor.tsx
│   │   ├── EducationEditor.tsx
│   │   └── ...
│   ├── data/
│   │   └── portfolio.json  ← All portfolio content lives here
│   ├── App.tsx
│   └── index.css
├── server.js             # Local-only Express backend (not used on Vercel)
├── vercel.json           # Vercel SPA routing config
└── vite.config.ts
```

---

## 🎨 Customization

All content is driven by `src/data/portfolio.json`. Edit it directly or use the admin panel locally at `http://localhost:5173/admin`.
