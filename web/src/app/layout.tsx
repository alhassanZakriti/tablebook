import "@fontsource-variable/gabarito/index.css";
import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Book a table | tablebook", template: "%s | tablebook" },
  description: "Choose a date and time and book your table online.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-white text-ink antialiased">
        <header className="gingham flex h-28 items-end justify-center">
          {/* A place card standing on the tablecloth */}
          <Link href="/" className="rounded-t-lg bg-white px-8 pt-3 pb-1 text-2xl font-bold">
            tablebook
          </Link>
        </header>
        <main className="mx-auto max-w-xl px-5 py-10">{children}</main>
      </body>
    </html>
  );
}
