import Link from "next/link";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/prompts", label: "Prompts" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/schedules", label: "Schedules" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/usage", label: "AI Usage" },
  { href: "/admin/challenges", label: "Challenges" },
  { href: "/admin/review-queue", label: "Review Queue" },
];

export default function AdminNav() {
  return (
    <nav className="mb-8 flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-white/5 p-3">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="rounded-full px-4 py-2 text-sm font-bold text-slate-300 hover:bg-white/10 hover:text-white"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
