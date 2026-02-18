import { NextRequest, NextResponse } from "next/server";
import { ensureSchema, type ExpenseRow } from "@/lib/db";
import { sql } from "@vercel/postgres";

type ExpensePayload = {
  amount: number;
  category: string;
  description: string;
  date: string;
  clientRequestId?: string;
};

export async function POST(req: NextRequest) {
  await ensureSchema();

  let body: ExpensePayload;
  try {
    body = (await req.json()) as ExpensePayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { amount, category, description, date, clientRequestId } = body;

  if (
    amount == null ||
    Number.isNaN(Number(amount)) ||
    Number(amount) < 0 ||
    !category ||
    !description ||
    !date
  ) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const amountCents = Math.round(Number(amount) * 100);

  if (clientRequestId) {
    const existing = await sql<ExpenseRow>`
      SELECT id, amount_cents, category, description, date, client_request_id
      FROM expenses
      WHERE client_request_id = ${clientRequestId}
    `;
    if (existing.rowCount && existing.rowCount > 0) {
      const row = existing.rows[0];
      return NextResponse.json(
        {
          id: row.id,
          amount: row.amount_cents / 100,
          category: row.category,
          description: row.description,
          date: row.date,
        },
        { status: 200 }
      );
    }
  }

  const inserted = await sql<ExpenseRow>`
    INSERT INTO expenses (amount_cents, category, description, date, client_request_id)
    VALUES (${amountCents}, ${category}, ${description}, ${date}, ${clientRequestId ?? null})
    RETURNING id, amount_cents, category, description, date, client_request_id
  `;

  const row = inserted.rows[0];

  return NextResponse.json(
    {
      id: row.id,
      amount: row.amount_cents / 100,
      category: row.category,
      description: row.description,
      date: row.date,
    },
    { status: 201 }
  );
}

export async function GET(req: NextRequest) {
  await ensureSchema();

  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const sort = searchParams.get("sort");

  const result =
    category != null && category !== ""
      ? await sql<ExpenseRow>`
          SELECT id, amount_cents, category, description, date, client_request_id
          FROM expenses
          WHERE category = ${category}
          ORDER BY date DESC, id DESC
        `
      : await sql<ExpenseRow>`
          SELECT id, amount_cents, category, description, date, client_request_id
          FROM expenses
          ORDER BY date DESC, id DESC
        `;

  const expenses = result.rows.map((row) => ({
    id: row.id,
    amount: row.amount_cents / 100,
    category: row.category,
    description: row.description,
    date: row.date,
  }));

  return NextResponse.json({ expenses });
}

export async function DELETE(req: NextRequest) {
  await ensureSchema();

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "Expense ID is required" }, { status: 400 });
  }

  try {
    const result = await sql<ExpenseRow>`
      DELETE FROM expenses
      WHERE id = ${id}
      RETURNING id
    `;

    if (result.rowCount === 0) {
      return NextResponse.json({ error: "Expense not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete expense" },
      { status: 500 }
    );
  }
}

