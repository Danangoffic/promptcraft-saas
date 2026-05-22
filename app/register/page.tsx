"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, fullName }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Registrasi gagal");
        return;
      }

      router.push("/account");
      router.refresh();
    } catch {
      setError("Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-[80vh] items-center justify-center px-6">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-8">
        <h1 className="text-3xl font-black">Register</h1>
        <p className="mt-2 text-sm text-slate-300">Buat akun PromptCraft baru</p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-200">Nama Lengkap</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-2 w-full rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-white outline-none focus:border-cyan-300"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-200">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-2 w-full rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-white outline-none focus:border-cyan-300"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-200">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="mt-2 w-full rounded-lg border border-white/20 bg-white/10 px-4 py-2 text-white outline-none focus:border-cyan-300"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-cyan-300 py-3 font-bold text-slate-950 disabled:opacity-50"
          >
            {loading ? "Memproses..." : "Register"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-400">
          Sudah punya akun?{" "}
          <Link href="/login" className="text-cyan-300 hover:underline">Login</Link>
        </p>
      </div>
    </main>
  );
}
