## Expense Tracker

Minimal full-stack personal expense tracker built with **Next.js (App Router)**, **Tailwind CSS**, and a **SQL database** (Vercel Postgres / Neon compatible).

---

### Features

* Create expenses: **amount, category, description, date**
* Filter by category
* Sort by date (newest first)
* View total of current results
* Idempotent POST requests (safe retries using UUID + `ON CONFLICT`)

---

### Tech Stack

* **Next.js 16** (App Router, TypeScript, serverless API routes)
* **Tailwind CSS v4**
* **@vercel/postgres** (SQL, Neon-compatible)

**Schema**

* `id UUID PRIMARY KEY`
* `amount NUMERIC(12,2) CHECK (amount > 0)`
* `category TEXT NOT NULL`
* `description TEXT`
* `date DATE NOT NULL`
* `created_at TIMESTAMPTZ DEFAULT NOW()`

Schema is created automatically on first use.

---

### API

**POST `/api/expenses`**

* Body: `id (UUID)`, `amount`, `category`, `description?`, `date (YYYY-MM-DD)`
* Server validation with `zod`
* Uses `INSERT ... ON CONFLICT (id) DO UPDATE` for idempotency

**GET `/api/expenses`**

* Query: `category?`, `sort=date_desc?`
* Returns `{ expenses: Expense[] }`

---

### Frontend

* Expense form with validation
* Live-updating list
* Category filter + date sort
* Client-side total calculation
* Handles loading and error states

---

### Run Locally

```bash
npm install
npm run dev
```

Open: `http://localhost:3000`

---

### Notes

* Lightweight SQL (no ORM)
* Single-user app (no auth)
* Minimal migrations/testing to keep scope focused
