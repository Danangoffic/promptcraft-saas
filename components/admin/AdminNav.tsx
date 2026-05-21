import Link from "next/link";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/dashboard/prompts", label: "Prompts" },
  { href: "/dashboard/categories", label: "Categories" },
  { href: "/dashboard/schedules", label: "Schedules" },
  { href: "/dashboard/users", label: "Users" },
  { href: "/dashboard/usage", label: "AI Usage" },
  { href: "/dashboard/challenges", label: "Challenges" },
  { href: "/dashboard/review-queue", label: "Review Queue" },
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
