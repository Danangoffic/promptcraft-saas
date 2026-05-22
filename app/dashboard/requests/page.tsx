import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { promptRequestRepository } from "@/lib/db/prompt-requests";
import RequestRow from "./RequestRow";

export default async function AdminRequestsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profile?.role !== "admin") {
    redirect("/account");
  }

  const requests = await promptRequestRepository.findAll();

  const statusCounts = {
    pending: requests.filter((r) => r.status === "pending").length,
    reviewed: requests.filter((r) => r.status === "reviewed").length,
    completed: requests.filter((r) => r.status === "completed").length,
    rejected: requests.filter((r) => r.status === "rejected").length,
  };

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Dashboard</p>
      <h1 className="mt-3 text-3xl font-black">Prompt Requests</h1>

      {/* Stats */}
      <div className="mt-10 grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs font-semibold uppercase text-slate-400">Menunggu</p>
          <p className="mt-2 text-2xl font-black text-yellow-300">{statusCounts.pending}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs font-semibold uppercase text-slate-400">Ditinjau</p>
          <p className="mt-2 text-2xl font-black text-blue-300">{statusCounts.reviewed}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs font-semibold uppercase text-slate-400">Selesai</p>
          <p className="mt-2 text-2xl font-black text-green-300">{statusCounts.completed}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs font-semibold uppercase text-slate-400">Ditolak</p>
          <p className="mt-2 text-2xl font-black text-red-300">{statusCounts.rejected}</p>
        </div>
      </div>

      {/* Requests List */}
      <div className="mt-10">
        {requests.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-center">
            <p className="text-slate-300">Tidak ada request.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => (
              <RequestRow
                key={request.id}
                id={request.id}
                title={request.title}
                description={request.description}
                status={request.status}
                adminNotes={request.adminNotes}
                createdAt={request.createdAt}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
