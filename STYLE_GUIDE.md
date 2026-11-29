# eBayan Team Style Guide

**Project:** eBayan – Barangay Reports and Records Management System  
**Team:** Craft a CODE (CSC 106 – Software Engineering 1)  
**Repository:** `montillaadrian54-cmyk/eBayan`

---

## 1. Language & Tech Stack

* **Frontend:** JavaScript (ES6+), React (JSX), Vite, Tailwind CSS
* **Backend / Database:** Supabase (PostgreSQL)
* **Deployment:** Vercel

---

## 2. Naming Conventions

Based on the Airbnb JavaScript Style Guide and PostgreSQL naming standards:

| Element | Convention | Example |
| :--- | :--- | :--- |
| React components & component files | `PascalCase` | `Dashboard.jsx`, `Certificate.jsx`, `AccessControl` |
| Functions, hooks, and variables | `camelCase` | `fetchResidents()`, `useAuth`, `recordList` |
| Boolean variables & props | `is` / `has` prefix | `isArchived`, `isLoading`, `hasPermission` |
| Constants | `UPPER_SNAKE_CASE` | `MAX_SEARCH_RESULTS`, `DEFAULT_ROLE` |
| PostgreSQL tables & columns | `snake_case` | `resident_records`, `is_archived`, `address_purok` |
| SQL migration files | `kebab-case` | `archive-migration.sql` |

* Avoid cryptic abbreviations (e.g., use `computeTotalCollections` instead of `calc`).
* Name event handlers with a `handle` prefix (e.g., `handleSave`, `handleArchive`).

---

## 3. Formatting

Based on Prettier and ESLint defaults:

* **Indentation:** 2 spaces (no tabs).
* **Quotes:** Single quotes (`'`) for JavaScript strings; double quotes (`"`) for JSX attributes.
* **Line Length:** Maximum 100 characters per line.
* **Trailing Commas:** Use trailing commas in multiline objects, arrays, and function parameters.
* **Semicolons:** Keep usage consistent within each file.
* **Tailwind CSS:** Order utility classes logically (layout → spacing → sizing → typography → colors → states).

---

## 4. Project Structure

Aligned with the eBayan Refined HLD v1.1:

```text
eBayan/
├── public/                 # Static assets (logos, backgrounds)
├── src/
│   ├── components/         # One primary React component per file
│   │   ├── Access.jsx
│   │   ├── Certificate.jsx
│   │   ├── Common.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Login.jsx
│   │   ├── Module.jsx
│   │   ├── Reports.jsx
│   │   ├── Search.jsx
│   │   └── form.jsx
│   ├── App.jsx             # Root layout and routing/navigation state
│   ├── main.jsx            # React entry point
│   ├── modules.js          # Shared CRUD module definitions
│   ├── supabase.js         # Centralized Supabase client initialization
│   └── ui.jsx              # Reusable UI primitives
└── supabase/               # SQL schemas and migrations