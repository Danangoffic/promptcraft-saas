"use client";

import { useState, useTransition, useRef } from "react";
import { updateProfile, uploadAvatar } from "./actions";

interface ProfileSectionProps {
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  role: string;
  createdAt: string;
}

export default function ProfileSection({
  email,
  fullName,
  avatarUrl,
  role,
  createdAt,
}: ProfileSectionProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(fullName || "");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [currentAvatar, setCurrentAvatar] = useState(avatarUrl);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initials = (fullName || email)
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const memberSince = new Date(createdAt).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  function handleSubmit(formData: FormData) {
    setError(null);
    setSuccess(false);

    startTransition(async () => {
      const result = await updateProfile(formData);
      if (result.error) {
        setError(result.error);
      } else {
        setSuccess(true);
        setIsEditing(false);
        setTimeout(() => setSuccess(false), 3000);
      }
    });
  }

  function handleAvatarClick() {
    fileInputRef.current?.click();
  }

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    startTransition(async () => {
      const formData = new FormData();
      formData.append("avatar", file);
      const result = await uploadAvatar(formData);
      if (result.error) {
        setError(result.error);
      } else {
        setCurrentAvatar(result.avatarUrl || currentAvatar);
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
    });
  }

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">
        Profil
      </p>

      <div className="mt-6 flex items-start gap-5">
        {/* Avatar */}
        <button
          type="button"
          onClick={handleAvatarClick}
          disabled={isPending}
          className="relative group"
        >
          {currentAvatar ? (
            <img
              src={currentAvatar}
              alt={fullName || "Avatar"}
              className="h-16 w-16 rounded-full object-cover ring-2 ring-white/20 group-hover:opacity-75 transition-opacity"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-cyan-300/20 text-xl font-bold text-cyan-300 ring-2 ring-white/20 group-hover:bg-cyan-300/30 transition-colors">
              {initials}
            </div>
          )}
          <div className="absolute inset-0 rounded-full flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="text-xs text-white font-bold">Edit</span>
          </div>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleAvatarChange}
          className="hidden"
          disabled={isPending}
        />

        <div className="flex-1">
          {/* Nama - editable */}
          {isEditing ? (
            <form action={handleSubmit} className="flex items-center gap-3">
              <input
                type="text"
                name="fullName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-lg font-bold text-white placeholder-slate-400 outline-none focus:border-cyan-300"
                placeholder="Nama lengkap"
                autoFocus
              />
              <button
                type="submit"
                disabled={isPending}
                className="rounded-full bg-cyan-300 px-4 py-2 text-sm font-bold text-slate-950 disabled:opacity-50"
              >
                {isPending ? "..." : "Simpan"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsEditing(false);
                  setName(fullName || "");
                  setError(null);
                }}
                className="rounded-full border border-white/20 px-4 py-2 text-sm font-bold text-slate-300 hover:bg-white/10"
              >
                Batal
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-black">
                {fullName || "Belum diatur"}
              </h2>
              <button
                onClick={() => setIsEditing(true)}
                className="rounded-full border border-white/20 px-3 py-1 text-xs font-bold text-slate-300 hover:bg-white/10"
              >
                Edit
              </button>
            </div>
          )}

          <p className="mt-1 text-sm text-slate-300">{email}</p>
        </div>
      </div>

      {/* Feedback messages */}
      {error && (
        <div className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm text-red-300">
          {error}
        </div>
      )}
      {success && (
        <div className="mt-4 rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-2 text-sm text-green-300">
          Profil berhasil diperbarui!
        </div>
      )}

      {/* Info grid */}
      <div className="mt-6 grid gap-3 text-sm text-slate-300 sm:grid-cols-2">
        <div className="rounded-xl border border-white/5 bg-white/5 px-4 py-3">
          <p className="text-xs uppercase text-slate-400">Role</p>
          <p className="mt-1 font-bold text-slate-100">
            <span className="inline-flex items-center rounded-full bg-cyan-300/20 px-2 py-0.5 text-xs font-semibold text-cyan-200">
              {role}
            </span>
          </p>
        </div>
        <div className="rounded-xl border border-white/5 bg-white/5 px-4 py-3">
          <p className="text-xs uppercase text-slate-400">Member sejak</p>
          <p className="mt-1 font-bold text-slate-100">{memberSince}</p>
        </div>
      </div>

      {/* Sign out */}
      <form action="/auth/signout" method="post" className="mt-8">
        <button className="rounded-full border border-white/20 bg-white/5 px-5 py-3 font-bold text-slate-200 hover:bg-white/10">
          Sign out
        </button>
      </form>
    </div>
  );
}
