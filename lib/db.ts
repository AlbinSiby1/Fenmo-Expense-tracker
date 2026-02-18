import { sql } from "@vercel/postgres";

export type ExpenseRow = {
  id: string;
  amount_cents: number;
  category: string;
  description: string;
  date: string;
  client_request_id: string | null;
};

export async function ensureSchema() {
  // Enable pgcrypto so gen_random_uuid() is available for UUID primary keys.
  // This is safe to run repeatedly thanks to IF NOT EXISTS.
  await sql`
    CREATE EXTENSION IF NOT EXISTS pgcrypto;
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS expenses (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      amount_cents INTEGER NOT NULL CHECK (amount_cents >= 0),
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      date DATE NOT NULL,
      client_request_id TEXT UNIQUE
    );
  `;
}

