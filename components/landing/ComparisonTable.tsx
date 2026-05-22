export default function ComparisonTable() {
  const features = [
    { name: "Akses Prompt Library", free: true, premium: true, enthusiast: true },
    { name: "Prompt Breakdown & Awareness", free: true, premium: true, enthusiast: true },
    { name: "Max Bookmarks", free: "5", premium: "Unlimited", enthusiast: "Unlimited" },
    { name: "Prompt Challenges", free: "Basic", premium: "Advanced", enthusiast: "Advanced + Custom" },
    { name: "Prompt Requests (Submit)", free: false, premium: true, enthusiast: true },
    { name: "Admin Review Queue", free: false, premium: false, enthusiast: true },
    { name: "Grok-Powered Generation", free: false, premium: true, enthusiast: true },
    { name: "Priority Support", free: false, premium: false, enthusiast: true },
  ];

  const renderCell = (value: boolean | string) => {
    if (typeof value === "boolean") {
      return value ? (
        <span className="text-lg text-green-300">✓</span>
      ) : (
        <span className="text-lg text-slate-500">—</span>
      );
    }
    return <span className="text-sm text-slate-200">{value}</span>;
  };

  return (
    <section className="mt-20">
      <div className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Perbandingan</p>
        <h2 className="mt-3 text-3xl font-black">Pilih Plan yang Tepat</h2>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-white/10 bg-white/5">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/10">
              <th className="px-6 py-4 text-left text-sm font-bold text-slate-200">Fitur</th>
              <th className="px-6 py-4 text-center text-sm font-bold text-slate-200">Free</th>
              <th className="px-6 py-4 text-center text-sm font-bold text-cyan-300">Premium</th>
              <th className="px-6 py-4 text-center text-sm font-bold text-purple-300">Enthusiast</th>
            </tr>
          </thead>
          <tbody>
            {features.map((feature, idx) => (
              <tr key={feature.name} className={idx !== features.length - 1 ? "border-b border-white/5" : ""}>
                <td className="px-6 py-4 text-sm text-slate-300">{feature.name}</td>
                <td className="px-6 py-4 text-center">{renderCell(feature.free)}</td>
                <td className="px-6 py-4 text-center">{renderCell(feature.premium)}</td>
                <td className="px-6 py-4 text-center">{renderCell(feature.enthusiast)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
