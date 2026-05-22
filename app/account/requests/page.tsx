import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { promptRequestRepository } from "@/lib/db/prompt-requests";
import RequestForm from "./RequestForm";

export default async function RequestsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const requests = await promptRequestRepository.findByUserId(user.id);

  const statusBadgeColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-500/20 text-yellow-300";
      case "reviewed":
        return "bg-blue-500/20 text-blue-300";
      case "completed":
        return "bg-green-500/20 text-green-300";
      case "rejected":
        return "bg-red-500/20 text-red-300";
      default:
        return "bg-slate-500/20 text-slate-300";
    }
  };

  const statusLabel = (status: string) => {
    switch (status) {
      case "pending":
        return "Menunggu";
      case "reviewed":
        return "Ditinjau";
      case "completed":
        return "Selesai";
      case "rejected":
        return "Ditolak";
      default:
        return status;
    }
  };

  return (
    <main className="mx-auto max-w-3xl px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Account</p>
      <h1 className="mt-3 text-3xl font-black">Prompt Requests</h1>

      {/* Form */}
      <div className="mt-10">
        <RequestForm />
      </div>

      {/* History */}
      <div className="mt-10">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">
          Riwayat Request
        </p>

        {requests.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-white/10 bg-white/5 p-8 text-center">
            <p className="text-slate-300">Belum ada request. Ajukan request pertama Anda!</p>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            {requests.map((request) => (
              <div
                key={request.id}
                className="rounded-3xl border border-white/10 bg-white/5 p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-white">{request.title}</h3>
                    <p className="mt-2 text-sm text-slate-300">{request.description}</p>
                    {request.useCase && (
                      <p className="mt-2 text-xs text-slate-400">
                        <span className="font-semibold">Use Case:</span> {request.useCase}
                      </p>
                    )}
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${statusBadgeColor(
                      request.status
                    )}`}
                  >
                    {statusLabel(request.status)}
                  </span>
                </div>

                {request.adminNotes && (
                  <div className="mt-4 rounded-lg border border-white/10 bg-white/5 p-3">
                    <p className="text-xs font-semibold text-slate-400">Catatan Admin</p>
                    <p className="mt-1 text-sm text-slate-300">{request.adminNotes}</p>
                  </div>
                )}

                <p className="mt-4 text-xs text-slate-500">
                  {new Date(request.createdAt).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
