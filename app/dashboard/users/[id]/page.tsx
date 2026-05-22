import { notFound } from "next/navigation";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import { adminUserRepository } from "@/lib/db/admin-users";
import AdminNav from "@/components/admin/AdminNav";
import UserActions from "./UserActions";

export default async function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  if (!admin) notFound();
  const { id } = await params;

  const data = await adminUserRepository.findById(BigInt(id));
  if (!data) notFound();

  const { user: targetUser, subscription, orderCount, bookmarkCount } = data;
  const isSelf = admin.user.id === targetUser.id;

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <AdminNav />
      <Link href="/dashboard/users" className="text-sm text-slate-400 hover:text-slate-200">
        ← Kembali ke Users
      </Link>

      {/* Profile header */}
      <div className="mt-6 flex items-start gap-5">
        {targetUser.avatarUrl ? (
          <img src={targetUser.avatarUrl} alt="" className="h-16 w-16 rounded-full object-cover ring-2 ring-white/20" />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-cyan-300/20 text-xl font-bold text-cyan-300 ring-2 ring-white/20">
            {(targetUser.fullName || "?")[0].toUpperCase()}
          </div>
        )}
        <div>
          <h1 className="text-3xl font-black">{targetUser.fullName || "No Name"}</h1>
          <p className="mt-1 font-mono text-sm text-slate-400">{targetUser.id}</p>
          <div className="mt-2 flex items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
              targetUser.role === "admin" ? "bg-purple-500/20 text-purple-300" : "bg-slate-500/20 text-slate-300"
            }`}>
              {targetUser.role}
            </span>
            <span className="text-xs text-slate-500">
              Joined {targetUser.createdAt.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
            </span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs uppercase text-slate-400">Subscription</p>
          <p className="mt-1 font-bold text-slate-100">
            {subscription?.plan?.name || "Free"}{" "}
            <span className={`text-xs ${subscription?.status === "active" ? "text-green-300" : "text-slate-500"}`}>
              ({subscription?.status || "none"})
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs uppercase text-slate-400">Orders</p>
          <p className="mt-1 font-bold text-slate-100">{orderCount}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs uppercase text-slate-400">Bookmarks</p>
          <p className="mt-1 font-bold text-slate-100">{bookmarkCount}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-lg font-bold">Actions</h2>
        <UserActions userId={id} currentRole={targetUser.role} isSelf={isSelf} />
      </div>
    </main>
  );
}
