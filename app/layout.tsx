import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "Expense Tracker",
  description: "Minimal full-stack expense tracker",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-black text-white">
        <main className="mx-auto max-w-3xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}

