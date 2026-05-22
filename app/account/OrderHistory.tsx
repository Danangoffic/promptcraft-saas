import { orderRepository } from "@/lib/db/orders";

interface OrderHistoryProps {
  userId: bigint;
}

export default async function OrderHistory({ userId }: OrderHistoryProps) {
  const orders = await orderRepository.findByUserId(userId, 20);

  const statusBadgeColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-500/20 text-green-300";
      case "pending":
        return "bg-yellow-500/20 text-yellow-300";
      case "failed":
      case "expired":
      case "cancelled":
        return "bg-red-500/20 text-red-300";
      default:
        return "bg-slate-500/20 text-slate-300";
    }
  };

  const statusLabel = (status: string) => {
    switch (status) {
      case "paid":
        return "Berhasil";
      case "pending":
        return "Menunggu";
      case "failed":
        return "Gagal";
      case "expired":
        return "Expired";
      case "cancelled":
        return "Dibatalkan";
      default:
        return status;
    }
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">Riwayat</p>
      <h3 className="mt-3 text-2xl font-black">Riwayat Pembayaran</h3>

      {orders.length === 0 ? (
        <div className="mt-6 text-center text-slate-400">
          <p>Belum ada riwayat pembayaran</p>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="px-4 py-3 text-left font-bold text-slate-300">Tanggal</th>
                <th className="px-4 py-3 text-left font-bold text-slate-300">Plan</th>
                <th className="px-4 py-3 text-right font-bold text-slate-300">Jumlah</th>
                <th className="px-4 py-3 text-center font-bold text-slate-300">Status</th>
                <th className="px-4 py-3 text-left font-bold text-slate-300">Metode</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-white/5 hover:bg-white/5">
                  <td className="px-4 py-3 text-slate-300">
                    {new Date(order.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-3 text-slate-200">{order.plan?.name || "—"}</td>
                  <td className="px-4 py-3 text-right text-slate-200">
                    Rp{Number(order.amount).toLocaleString("id-ID")}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold ${statusBadgeColor(order.status)}`}>
                      {statusLabel(order.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-400 text-xs">
                    {order.paymentType || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
