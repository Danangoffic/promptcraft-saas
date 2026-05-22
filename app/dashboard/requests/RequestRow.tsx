"use client";

import { useState, useTransition } from "react";
import { updateRequestStatus } from "./actions";
import type { PromptRequestStatus } from "@/generated/prisma/client/client";

interface RequestRowProps {
  id: string;
  title: string;
  description: string;
  status: PromptRequestStatus;
  adminNotes: string | null;
  createdAt: Date;
}

export default function RequestRow({
  id,
  title,
  description,
  status,
  adminNotes,
  createdAt,
}: RequestRowProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [newStatus, setNewStatus] = useState(status);
  const [notes, setNotes] = useState(adminNotes || "");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSave() {
    setError(null);
    startTransition(async () => {
      const result = await updateRequestStatus(id, newStatus, notes);
      if (result.error) {
        setError(result.error);
      } else {
        setIsEditing(false);
      }
    });
  }

  const statusBadgeColor = (s: string) => {
    switch (s) {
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

  const statusLabel = (s: string) => {
    switch (s) {
      case "pending":
        return "Menunggu";
      case "reviewed":
        return "Ditinjau";
      case "completed":
        return "Selesai";
      case "rejected":
        return "Ditolak";
      default:
        return s;
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <h3 className="font-bold text-white">{title}</h3>
          <p className="mt-1 text-sm text-slate-300">{description}</p>
          <p className="mt-2 text-xs text-slate-500">
            {new Date(createdAt).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </p>
        </div>
        <span
          className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold whitespace-nowrap ${statusBadgeColor(
            newStatus
          )}`}
        >
          {statusLabel(newStatus)}
        </span>
      </div>

      {isEditing ? (
        <div className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-400">Status</label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value as PromptRequestStatus)}
              className="mt-1 w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm text-white outline-none focus:border-cyan-300"
            >
              <option value="pending">Menunggu</option>
              <option value="reviewed">Ditinjau</option>
              <option value="completed">Selesai</option>
              <option value="rejected">Ditolak</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400">Catatan Admin</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="mt-1 w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm text-white outline-none focus:border-cyan-300"
              placeholder="Tambahkan catatan untuk user..."
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {error}
            </div>
          )}

          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={isPending}
              className="rounded-lg bg-cyan-300 px-3 py-2 text-xs font-bold text-slate-950 disabled:opacity-50"
            >
              {isPending ? "..." : "Simpan"}
            </button>
            <button
              onClick={() => {
                setIsEditing(false);
                setNewStatus(status);
                setNotes(adminNotes || "");
                setError(null);
              }}
              className="rounded-lg border border-white/20 px-3 py-2 text-xs font-bold text-slate-300 hover:bg-white/10"
            >
              Batal
            </button>
          </div>
        </div>
      ) : (
        <>
          {adminNotes && (
            <div className="mt-4 rounded-lg border border-white/10 bg-white/5 p-3">
              <p className="text-xs font-semibold text-slate-400">Catatan Admin</p>
              <p className="mt-1 text-sm text-slate-300">{adminNotes}</p>
            </div>
          )}
          <button
            onClick={() => setIsEditing(true)}
            className="mt-4 rounded-lg border border-white/20 px-3 py-2 text-xs font-bold text-slate-300 hover:bg-white/10"
          >
            Edit Status
          </button>
        </>
      )}
    </div>
  );
}
