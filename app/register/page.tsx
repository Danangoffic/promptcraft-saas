import Link from "next/link";
import { signup } from "@/app/auth/actions";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams?: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="relative flex min-h-[calc(100vh-73px)] items-center justify-center px-6 py-16">
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-cyan-500/10 blur-[120px]" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Brand */}
        <div className="mb-8 text-center">
          <Link href="/" className="text-2xl font-black tracking-tight">
            Prompt<span className="text-cyan-300">Craft</span>
          </Link>
          <h1 className="mt-3 text-3xl font-black">Buat akun gratis</h1>
          <p className="mt-2 text-sm text-slate-400">
            Mulai akses prompt library dan tingkatkan skill kamu
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 shadow-2xl backdrop-blur-sm">
          {/* Plan badges */}
          <div className="mb-6 flex items-center justify-center gap-2">
            <span className="rounded-full border border-cyan-300/30 bg-cyan-300/10 px-3 py-1 text-xs font-semibold text-cyan-300">
              Free
            </span>
            <span className="text-xs text-slate-500">·</span>
            <span className="rounded-full border border-purple-300/30 bg-purple-300/10 px-3 py-1 text-xs font-semibold text-purple-300">
              Premium
            </span>
            <span className="text-xs text-slate-500">·</span>
            <span className="rounded-full border border-yellow-300/30 bg-yellow-300/10 px-3 py-1 text-xs font-semibold text-yellow-300">
              Enthusiast
            </span>
          </div>

          {/* Error alert */}
          {params?.error && (
            <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3">
              <span className="mt-0.5 text-red-400">✕</span>
              <p className="text-sm text-red-200">
                Registrasi gagal. Cek email dan password.
              </p>
            </div>
          )}

          {/* Google OAuth */}
          <Link
            href="/auth/google?next=/dashboard"
            className="flex w-full items-center justify-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" fill="#4285F4"/>
              <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" fill="#34A853"/>
              <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z" fill="#FBBC05"/>
              <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z" fill="#EA4335"/>
            </svg>
            Daftar dengan Google
          </Link>

          <div className="my-6 flex items-center gap-4">
            <span className="h-px flex-1 bg-white/10" />
            <span className="text-xs font-medium uppercase tracking-widest text-slate-500">atau</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          {/* Email form */}
          <form className="space-y-5" action={signup}>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="kamu@email.com"
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white placeholder-slate-600 outline-none transition focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/20"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300" htmlFor="password">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                minLength={6}
                required
                placeholder="Minimal 6 karakter"
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-sm text-white placeholder-slate-600 outline-none transition focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400/20"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-2xl bg-cyan-300 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-200 active:scale-[0.98]"
            >
              Buat Akun Gratis
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-500">
            Dengan mendaftar, kamu menyetujui syarat dan ketentuan PromptCraft.
          </p>
        </div>

        <p className="mt-6 text-center text-sm text-slate-400">
          Sudah punya akun?{" "}
          <Link href="/login" className="font-semibold text-cyan-300 hover:text-cyan-200">
            Masuk sekarang
          </Link>
        </p>
      </div>
    </main>
  );
}
