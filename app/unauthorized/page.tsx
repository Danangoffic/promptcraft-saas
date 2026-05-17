export default function UnauthorizedPage() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-2xl flex-col items-center justify-center px-6 text-center">
      <p className="text-sm uppercase tracking-[0.3em] text-amber-300">403</p>
      <h1 className="mt-4 text-4xl font-black">Unauthorized</h1>
      <p className="mt-4 text-slate-300">
        You do not have permission to access this page.
      </p>
      <a
        href="/dashboard"
        className="mt-8 rounded-full bg-cyan-300 px-5 py-3 font-semibold text-slate-950"
      >
        Back to dashboard
      </a>
    </main>
  );
}
