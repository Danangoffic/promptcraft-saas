import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { getSession } from "@/lib/auth";
import SearchBar from "@/components/SearchBar";

export const metadata: Metadata = {
  title: "PromptCraft SaaS",
  description: "Prompt engineering subscription platform"
};

const midtransScriptUrl =
  process.env.MIDTRANS_IS_PRODUCTION === "true"
    ? "https://app.midtrans.com/snap/snap.js"
    : "https://app.sandbox.midtrans.com/snap/snap.js";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  return (
    <html lang="id">
      <body>
        <header className="border-b border-white/10 bg-slate-950">
          <nav className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4">
            <Link href="/" className="text-lg font-bold whitespace-nowrap">PromptCraft</Link>
            <div className="hidden md:block flex-1 max-w-md">
              <SearchBar />
            </div>
            <div className="flex gap-4 text-sm text-slate-300 whitespace-nowrap">
              <Link href="/pricing">Pricing</Link>
              {!session && <Link href="/register">Register</Link>}
              {!session && <Link href="/login">Login</Link>}
              {session && session.role === "admin" && <Link href="/dashboard">Dashboard</Link>}
              {session && session.role !== "admin" && <Link href="/account">Account</Link>}
            </div>
          </nav>
        </header>
        {children}
        <Script
          src={midtransScriptUrl}
          data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY}
          strategy="lazyOnload"
        />
      </body>
    </html>
  );
}
