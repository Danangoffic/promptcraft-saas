"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface UserActionsProps {
  userId: string;
  currentRole: string;
  isSelf: boolean;
}

export default function UserActions({ userId, currentRole, isSelf }: UserActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleRoleChange(newRole: string) {
    setLoading("role");
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(`/api/dashboard/users/${userId}/role`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed");
      }
      setSuccess(`Role diubah ke ${newRole}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setLoading(null);
    }
  }

  async function handleBan(action: "ban" | "unban") {
    if (action === "ban" && !confirm("Yakin ingin ban user ini?")) return;

    setLoading(action);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch(`/api/dashboard/users/${userId}/ban`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed");
      }
      setSuccess(action === "ban" ? "User telah di-ban" : "User telah di-unban");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="mt-4 space-y-4">
      {/* Role change */}
      <div>
        <p className="text-sm text-slate-400">Change Role</p>
        <div className="mt-2 flex gap-2">
          <button
            onClick={() => handleRoleChange("user")}
            disabled={currentRole === "user" || isSelf || loading === "role"}
            className="rounded-full border border-white/20 px-4 py-2 text-sm font-bold text-slate-200 hover:bg-white/10 disabled:opacity-30"
          >
            Set as User
          </button>
          <button
            onClick={() => handleRoleChange("admin")}
            disabled={currentRole === "admin" || loading === "role"}
            className="rounded-full border border-purple-500/30 px-4 py-2 text-sm font-bold text-purple-300 hover:bg-purple-500/10 disabled:opacity-30"
          >
            Set as Admin
          </button>
        </div>
        {isSelf && currentRole === "admin" && (
          <p className="mt-2 text-xs text-yellow-300">Tidak bisa menghapus role admin sendiri</p>
        )}
      </div>

      {/* Ban/Unban */}
      {!isSelf && (
        <div>
          <p className="text-sm text-slate-400">Ban / Unban</p>
          <div className="mt-2 flex gap-2">
            <button
              onClick={() => handleBan("ban")}
              disabled={loading === "ban"}
              className="rounded-full border border-red-500/30 px-4 py-2 text-sm font-bold text-red-300 hover:bg-red-500/10 disabled:opacity-50"
            >
              {loading === "ban" ? "..." : "Ban User"}
            </button>
            <button
              onClick={() => handleBan("unban")}
              disabled={loading === "unban"}
              className="rounded-full border border-green-500/30 px-4 py-2 text-sm font-bold text-green-300 hover:bg-green-500/10 disabled:opacity-50"
            >
              {loading === "unban" ? "..." : "Unban User"}
            </button>
          </div>
        </div>
      )}

      {/* Feedback */}
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">{error}</div>
      )}
      {success && (
        <div className="rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-2 text-sm text-green-300">{success}</div>
      )}
    </div>
  );
}
