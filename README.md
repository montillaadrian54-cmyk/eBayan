# eBayan

**Barangay Mahay Records and Services Portal**

eBayan is a web-based system for managing barangay records and services, with personnel sign-in, access controls, reports, and live data updates.

## Features

- Resident registry
- Collection and disbursement transaction records
- Certificates and clearances
- Complaints and blotter tracking
- Permit and application records
- Dashboard summaries
- Search, archive management, and real-time updates
- Printable reports and CSV exports
- Google sign-in and personnel access control

## Tech Stack

- React 18 and Vite
- Tailwind CSS
- Supabase Auth, PostgreSQL, and Realtime
- Google OAuth

## Getting Started

### Prerequisites

- Node.js and npm
- A Supabase project
- A Google OAuth client

### 1. Install dependencies

```bash
npm install
```

### 2. Set up the database

For a fresh Supabase project, open the SQL Editor and run:

```text
supabase/schema.sql
```

If you already have a database and need to add archive support, run:

```text
supabase/archive-migration.sql
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

Get these values from **Supabase Project Settings > API**. Do not put the Supabase service-role key in the frontend.

### 4. Configure Google sign-in

In Supabase:

1. Go to **Authentication > Providers** and enable Google.
2. Enter your Google OAuth client ID and secret.
3. Go to **Authentication > URL Configuration**.
4. Set the Site URL to your local app URL. Vite’s default is `http://localhost:5173`.
5. Add that URL with `/**` to Additional Redirect URLs (for example, `http://localhost:5173/**`).

In Google Cloud, add your Supabase callback URL as an authorized redirect URI:

```text
https://<your-project-ref>.supabase.co/auth/v1/callback
```

You can find the exact callback URL in the Supabase Google provider settings.

### 5. Run the app

```bash
npm run dev
```

Vite prints the local URL in the terminal. If it differs from the URL configured in Supabase, update the Site URL or allowed redirect URL accordingly.

## Personnel Access

The first Google account to sign in becomes the active **Barangay Secretary / System Administrator**.

Later accounts are created as Staff with a Suspended status. An active official can manage account status and assign Official, Staff, or Personnel roles in **Access Control**.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create the production build |
| `npm run preview` | Preview the production build locally |

## Deployment

The repository includes a `vercel.json` configured to serve the Vite build and route app URLs to `index.html`.

For your deployment:

1. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the hosting provider’s environment settings.
2. Set the Supabase Site URL to your deployed domain.
3. Add the deployed domain and its wildcard URL to Supabase Additional Redirect URLs.
4. Confirm the Supabase callback URL is authorized in your Google OAuth client.

## Security

Supabase Row-Level Security policies control access to records and personnel profiles. Keep the service-role key private; only use the anon/public key in this frontend app.