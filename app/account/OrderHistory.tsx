interface Order {
  id: string;
  amount: number;
  status: string;
  paymentType: string | null;
  createdAt: string;
  plan: {
    name: string;
  } | null;
}

interface OrderHistoryProps {
  orders: Order[];
}

export default function OrderHistory({ orders }: OrderHistoryProps) {
  const statusConfig: Record<string, { label: string; color: string }> = {
    paid: { label: "Berhasil", color: "bg-green-500/20 text-green-300" },
    pending: { label: "Menunggu", color: "bg-yellow-500/20 text-yellow-300" },
    failed: { label: "Gagal", color: "bg-red-500/20 text-red-300" },
    expired: { label: "Kedaluwarsa", color: "bg-slate-500/20 text-slate-300" },
    cancelled: { label: "Dibatalkan", color: "bg-slate-500/20 text-slate-300" },
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatPaymentType = (type: string | null) => {
    if (!type) return "-";
    return type
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 p-8">
      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">
        Riwayat Pembayaran
      </p>

      {orders.length === 0 ? (
        <div className="mt-6 text-center">
          <p className="text-sm text-slate-400">Belum ada transaksi</p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="mt-6 hidden overflow-x-auto sm:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-xs uppercase text-slate-400">
                  <th className="pb-3 pr-4">Tanggal</th>
                  <th className="pb-3 pr-4">Plan</th>
                  <th className="pb-3 pr-4">Jumlah</th>
                  <th className="pb-3 pr-4">Metode</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {orders.map((order) => {
                  const status =
                    statusConfig[order.status] || statusConfig.pending;
                  return (
                    <tr key={order.id} className="text-slate-300">
                      <td className="py-3 pr-4 font-mono text-xs">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="py-3 pr-4 font-bold text-slate-100">
                        {order.plan?.name || "-"}
                      </td>
                      <td className="py-3 pr-4">
                        Rp{Number(order.amount).toLocaleString("id-ID")}
                      </td>
                      <td className="py-3 pr-4">
                        {formatPaymentType(order.paymentType)}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${status.color}`}
                        >
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="mt-6 space-y-3 sm:hidden">
            {orders.map((order) => {
              const status =
                statusConfig[order.status] || statusConfig.pending;
              return (
                <div
                  key={order.id}
                  className="rounded-xl border border-white/5 bg-white/5 px-4 py-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-100">
                      {order.plan?.name || "-"}
                    </span>
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${status.color}`}
                    >
                      {status.label}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                    <span>{formatDate(order.createdAt)}</span>
                    <span className="font-bold text-slate-200">
                      Rp{Number(order.amount).toLocaleString("id-ID")}
                    </span>
                  </div>
                  {order.paymentType && (
                    <p className="mt-1 text-xs text-slate-500">
                      {formatPaymentType(order.paymentType)}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
