
# Contributing to eBayan

This document outlines the branching strategy, commit conventions, and pull request workflow for **Team Craft a CODE** on the **eBayan – Barangay Reports and Records Management System** (`montillaadrian54-cmyk/eBayan`).

---

## 1. Branching Strategy

* **`main`** is the stable, deployable branch. Avoid pushing untested changes directly to `main`.
* Create a dedicated branch from `main` for every new feature, bug fix, or documentation update.

### Branch Naming Convention

Use the format `<type>/<short-kebab-description>`:

| Prefix | Purpose | Example |
| :--- | :--- | :--- |
| `feature/` | New functionality or module | `feature/csv-import` |
| `fix/` | Bug fix or UI/accessibility correction | `fix/ui-labels-accessibility` |
| `docs/` | Documentation, style guide, or README updates | `docs/style-guide-and-contributing` |
| `refactor/` | Code cleanup without changing behavior | `refactor/certificate-layout` |

---

## 2. Commit Message Convention

Write clear, concise commit messages using the format `<type>: <short summary>`:

* `feat:` – A new feature (e.g., `feat: add auto control number to certificates`)
* `fix:` – A bug fix (e.g., `fix: correct sidebar sticky positioning`)
* `docs:` – Documentation changes (e.g., `docs: add STYLE_GUIDE.md and CONTRIBUTING.md`)
* `style:` – Formatting or Tailwind styling changes (e.g., `style: add button icons across modules`)
* `refactor:` – Restructuring code without changing behavior (e.g., `refactor: extract CSV export helper`)

Keep commits small, meaningful, and focused on one logical change.

---

## 3. Pull Request (PR) Workflow

1. Pull the latest changes from `main` before creating your branch.
2. Implement your changes and commit them to your feature, fix, or docs branch.
3. Open a **Pull Request** targeting `main` with:
   * A clear title and brief summary of what changed.
   * Any related SRS requirement IDs (e.g., `FR-002`, `FR-006`, `BR-001`).
4. Assign at least **one teammate** as a **Reviewer**.
5. The reviewer checks the diff against the **Peer-Review Checklist** below and leaves at least one substantive comment.
6. Address any requested changes, obtain approval, and **Merge** into `main`.

---

## 4. Peer-Review Checklist

Before approving a pull request, the reviewer must verify:

1. **Requirements Traceability:** Does the change align with the SRS requirement(s) it implements (e.g., `FR-001` to `FR-010`, `BR-001` to `BR-003`)?
2. **Style Guide Compliance:** Do naming, formatting, and file locations follow `STYLE_GUIDE.md`?
3. **Docstrings & Comments:** Do new public functions and exported components include clear JSDoc comments?
4. **Error Handling:** Are Supabase and async calls wrapped in `try/catch` with user-friendly UI error messages?
5. **Security & Data Integrity:** Are there no hardcoded secrets or API keys, and are RBAC (`BR-001`) and soft-archiving rules (`is_archived = true`, `FR-002`) respected?
6. **Build & Verification:** Does the app build and run cleanly (`npm run dev` / Vercel preview) without console errors?
```[cite: 1, 2, 20, 22, 23]