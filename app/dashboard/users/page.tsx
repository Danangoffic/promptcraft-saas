import Link from "next/link";
import { requireAdmin } from "@/lib/auth/require-admin";
import { adminUserRepository } from "@/lib/db/admin-users";
import AdminNav from "@/components/admin/AdminNav";

interface Props {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminUsersPage({ searchParams }: Props) {
  await requireAdmin();

  const params = searchParams ? await searchParams : {};
  const search = typeof params.q === "string" ? params.q : undefined;
  const role = typeof params.role === "string" ? (params.role as "user" | "admin") : undefined;
  const page = Math.max(1, parseInt(typeof params.page === "string" ? params.page : "1", 10));

  const { users, total } = await adminUserRepository.findAll({ search, role, page });
  const totalPages = Math.ceil(total / 20);

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <AdminNav />

      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Admin</p>
        <h1 className="mt-3 text-3xl font-black">User Management</h1>
        <p className="mt-2 text-sm text-slate-400">{total} users total</p>
      </div>

      {/* Filters */}
      <form className="mt-6 flex flex-wrap gap-3">
        <input
          type="text"
          name="q"
          defaultValue={search}
          placeholder="Search by name..."
          className="rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm text-white placeholder-slate-400 outline-none focus:border-cyan-300"
        />
        <select
          name="role"
          defaultValue={role || ""}
          className="rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-sm text-white outline-none"
        >
          <option value="">All Roles</option>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
        <button className="rounded-full bg-cyan-300 px-5 py-2.5 text-sm font-bold text-slate-950">
          Filter
        </button>
        {(search || role) && (
          <Link href="/dashboard/users" className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-bold text-slate-300 hover:bg-white/10">
            Reset
          </Link>
        )}
      </form>

      {/* Table */}
      <div className="mt-6 overflow-hidden rounded-3xl border border-white/10 bg-white/5">
        <table className="min-w-full divide-y divide-white/10 text-sm">
          <thead>
            <tr className="text-left text-xs uppercase text-slate-400">
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">ID</th>
              <th className="px-6 py-4">Role</th>
              <th className="px-6 py-4">Joined</th>
              <th className="px-6 py-4">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    {u.avatarUrl ? (
                      <img src={u.avatarUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
                    ) : (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cyan-300/20 text-xs font-bold text-cyan-300">
                        {(u.fullName || "?")[0].toUpperCase()}
                      </div>
                    )}
                    <span className="font-bold">{u.fullName || "—"}</span>
                  </div>
                </td>
                <td className="px-6 py-4 font-mono text-xs text-slate-400">{u.id.toString()}</td>
                <td className="px-6 py-4">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    u.role === "admin" ? "bg-purple-500/20 text-purple-300" : "bg-slate-500/20 text-slate-300"
                  }`}>
                    {u.role}
                  </span>
                </td>
                <td className="px-6 py-4 text-slate-400">
                  {u.createdAt.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                </td>
                <td className="px-6 py-4">
                  <Link
                    href={`/dashboard/users/${u.id}`}
                    className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/20"
                  >
                    Detail
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {users.length === 0 && (
          <div className="px-6 py-16 text-center text-slate-400">No users found.</div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-6 flex items-center justify-between">
          <span className="text-sm text-slate-400">Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                href={`/dashboard/users?page=${page - 1}${search ? `&q=${search}` : ""}${role ? `&role=${role}` : ""}`}
                className="rounded-full border border-white/20 px-4 py-2 text-sm text-slate-200 hover:bg-white/10"
              >
                Prev
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={`/dashboard/users?page=${page + 1}${search ? `&q=${search}` : ""}${role ? `&role=${role}` : ""}`}
                className="rounded-full border border-white/20 px-4 py-2 text-sm text-slate-200 hover:bg-white/10"
              >
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
