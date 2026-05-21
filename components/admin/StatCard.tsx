interface StatCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  color?: "cyan" | "green" | "yellow" | "red" | "purple";
}

const colorMap = {
  cyan: "text-cyan-300",
  green: "text-green-300",
  yellow: "text-yellow-300",
  red: "text-red-300",
  purple: "text-purple-300",
};

export default function StatCard({ label, value, subtext, color = "cyan" }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
      <p className={`mt-2 text-3xl font-black ${colorMap[color]}`}>{value}</p>
      {subtext && <p className="mt-1 text-xs text-slate-500">{subtext}</p>}
    </div>
  );
}
